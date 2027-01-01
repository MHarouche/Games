import {
  boost,
  cadence,
  casting,
  classes,
  combatStats,
  conjure,
  levelOf,
  powerScale,
  spellPower,
  xpGoal,
} from './realms.js'

export const dungeons = {
  dardalo: [
    'Hollowroot Abbey',
    'Abadia da Raiz Oca',
    'Moss puff',
    'Brotinho',
    'Thorn prince',
    'Príncipe dos espinhos',
  ],
  shinoa: [
    'Prism Glacier',
    'Geleira de Prisma',
    'Snow fox',
    'Raposinha polar',
    'Frost oracle',
    'Oráculo da geada',
  ],
  krypta: [
    'Ember Crucible',
    'Caldeira das Brasas',
    'Cinder imp',
    'Diabrete',
    'Obsidian tyrant',
    'Tirano de obsidiana',
  ],
  fairylimer: [
    'Midnight Line',
    'Linha da Meia-Noite',
    'Clockwork drone',
    'Drone mecânico',
    'The Auditor',
    'O Auditor',
  ],
}
export const floors = [1, 4, 8]
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const clamp = (x, r) => Math.max(-r, Math.min(r, x))
function move(p, dx, dz, step) {
  const k = step / (Math.hypot(dx, dz) || 1)
  p.x = clamp(p.x + dx * k, 7.6)
  p.z = clamp(p.z + dz * k, 4.8)
}
export function experience(profile, xp) {
  const initial = levelOf(profile)
  profile.xp = (profile.xp || 0) + xp
  while (profile.xp >= xpGoal(profile)) {
    profile.xp -= xpGoal(profile)
    profile.level = levelOf(profile) + 1
  }
  return levelOf(profile) - initial
}

// Only the expedition is transient. The party keeps every drop, even after a retreat.
export function expedition(state, profile, actor, floor, save = () => {}) {
  const realm = actor.realm
  if (!dungeons[realm] || !Number.isInteger(floor) || floors[floor] == null || actor.hp <= 1) return null
  const p = {
    x: 0,
    z: 3,
    angle: Math.PI,
    realm: 'dungeon',
    hp: actor.hp,
    sp: actor.sp,
    action: 'duel',
    burst: 0,
    heal: 0,
    buff: actor.buff,
    duration: actor.duration || 0,
  }
  const fighter = { p, spec: profile, stride: 0, flash: 0, attack: null }
  let serial = 0,
    next = 0,
    between = 0,
    shot = null
  const run = {
    p,
    fighter,
    realm,
    floor,
    enemies: [],
    wave: 0,
    xp: 0,
    coins: 0,
    kills: 0,
    time: 0,
    notices: [],
    status: 'active',
    guard: 0,
    target: null,
    destination: null,
  }
  function notice(at, text, color = '#ffefbd') {
    run.notices.push({ x: at.x, z: at.z, text, color, ttl: 1.2 })
  }
  function wave() {
    run.wave++
    const final = run.wave === 3
    const count = (final ? 1 : 2) + floor + (run.wave === 2 ? 1 : 0)
    for (let i = 0; i < count; i++) {
      const boss = final && i === 0
      const max = Math.round((boss ? 90 : 25) * [1, 1.75, 2.8][floor])
      run.enemies.push({
        id: ++serial,
        boss,
        max,
        hp: max,
        x: boss ? 0 : (i - (count - 1) / 2) * 2.7,
        z: -3.7 + (i % 2) * 1.4,
        ranged: !boss && i % 2 === 1,
        wait: 0.85 + i * 0.35,
        root: 0,
        bleed: 0,
        flash: 0,
        cycle: 0,
      })
    }
  }
  wave()
  function sync() {
    Object.assign(actor, { hp: p.hp, sp: p.sp, duration: p.duration })
  }
  function hit(m, damage) {
    if (m.hp <= 0) return
    const n = Math.min(m.hp, Math.round(damage))
    m.hp -= n
    m.flash = 0.24
    notice(m, '−' + n, '#fff1d3')
    if (m.hp > 0) return
    const xp = (m.boss ? 32 : 10) * (floor + 1)
    const coins = (m.boss ? 16 : 4) * (floor + 1)
    run.xp += xp
    run.coins += coins
    run.kills++
    state.coins += coins
    notice({ ...m, x: m.x + 0.8 }, '+' + xp + ' XP', '#83ffda')
    if (experience(profile, xp)) {
      p.hp = Math.min(100, p.hp + 25)
      p.sp = 100
      notice(p, '✦ Lv. ' + profile.level, '#ffe76d')
    }
    sync()
    save()
  }
  function target() {
    return (
      run.enemies.find((m) => m.id === run.target && m.hp > 0) ||
      run.enemies.filter((m) => m.hp > 0).sort((a, b) => distance(p, a) - distance(p, b))[0]
    )
  }
  function spell(i) {
    if (run.status !== 'active' || !target() || !conjure(p, profile, i)) return false
    fighter.attack = shot = null
    const m = target()
    Object.assign(p.cast, { x: m.x, z: m.z, enemy: m.id })
    return true
  }
  function release(c) {
    const race = profile.species,
      i = c.i
    const n = spellPower(profile, i) * powerScale(p, profile)
    const enemies = run.enemies.filter((m) => m.hp > 0)
    const m = enemies.find((m) => m.id === c.enemy) || target()
    const heal = (v) => {
      p.hp = Math.min(100, p.hp + Math.round(v))
      p.heal = 1.25
      notice(p, '+' + Math.round(v), '#98ffbc')
    }
    if (i === 1 && (race === 'fairy' || race === 'sprite')) {
      heal(n)
      run.guard = race === 'fairy' ? 3 : 5
      return
    }
    if (!m) return
    const dx = m.x - p.x,
      dz = m.z - p.z,
      d = distance(p, m) || 1
    const area = (at, r) => enemies.filter((q) => distance(at, q) <= r)
    if (race === 'fairy') {
      if (i === 0) {
        const group = [m, ...enemies.filter((q) => q !== m)]
        for (let j = 0; j < 3; j++) hit(group[j % group.length], n * 0.54)
      } else area(c, 3.65).forEach((q) => hit(q, n))
    } else if (race === 'elf') {
      if (i === 0)
        enemies
          .filter(
            (q) =>
              (q.x - p.x) * dx + (q.z - p.z) * dz >= 0 &&
              Math.abs((q.x - p.x) * dz - (q.z - p.z) * dx) < d * 0.96,
          )
          .forEach((q) => hit(q, n))
      if (i === 1)
        area(m, 2.8).forEach((q) => {
          q.root = 3
          q.warning = null
          hit(q, n)
        })
      if (i === 2)
        enemies
          .filter((q) => (q.x - p.x) * dx + (q.z - p.z) * dz >= d * distance(q, p) * 0.37)
          .forEach((q) => hit(q, n))
    } else if (race === 'sprite') {
      if (i === 0)
        area(p, 3.5).forEach((q) => {
          move(q, q.x - p.x, q.z - p.z, 1.6)
          q.warning = null
          hit(q, n)
        })
      else
        area(c, 3.2).forEach((q) => {
          q.root = 1.5
          q.warning = null
          hit(q, n * 1.35)
        })
    } else {
      if (i === 0) {
        heal(Math.min(m.hp, n) * 0.85)
        hit(m, n)
      }
      if (i === 1)
        area(m, 2.6).forEach((q) => {
          q.bleed = 3
          q.root = 1.6
          hit(q, n)
        })
      if (i === 2)
        area(p, 6).forEach((q) => {
          heal(Math.min(q.hp, n) * 0.4)
          hit(q, n)
        })
    }
  }
  function enemy(m, dt) {
    m.flash = Math.max(0, m.flash - dt)
    if (m.bleed > 0) {
      const before = Math.floor(m.bleed)
      m.bleed -= dt
      if (Math.floor(m.bleed) < before) hit(m, 4 + levelOf(profile))
    }
    if (m.hp <= 0) return
    if (m.root > 0) {
      m.root -= dt
      return
    }
    const d = distance(m, p)
    m.wait -= dt
    if (m.warning) {
      const w = m.warning
      w.remaining -= dt
      if (w.remaining <= 0) {
        if (distance(w, p) < w.radius) {
          const damage = Math.ceil((m.boss ? 14 : 6) * (1 + 0.46 * floor) * (run.guard > 0 ? 0.45 : 1))
          p.hp = Math.max(1, p.hp - damage)
          fighter.flash = 0.25
          notice(p, '−' + damage, '#ffacb3')
          if (run.guard > 0 && profile.species === 'sprite') hit(m, damage * 2)
        }
        m.warning = null
        m.wait = m.boss ? 0.94 : 1.22
      }
    } else if (d > (m.ranged ? 5 : m.boss ? 3.5 : 1.52)) {
      move(m, p.x - m.x, p.z - m.z, dt * (1.58 + 0.23 * floor + (m.boss ? 0.45 : 0)))
    } else if (m.wait <= 0) {
      const total = m.boss ? 1.06 : 0.83
      m.warning = {
        x: p.x,
        z: p.z,
        radius: m.boss ? 2.36 : m.ranged ? 1.36 : 1.04,
        remaining: total,
        total,
      }
      if (m.boss && ++m.cycle % 2 === 0) {
        if (realm === 'shinoa') move(m, p.x - m.x, p.z - m.z, d)
        if (realm === 'dardalo') m.hp = Math.min(m.max, m.hp + 6)
        if (realm === 'krypta') m.warning.radius = 3.35
        if (realm === 'fairylimer') m.warning.remaining = 0.56
      }
    }
  }
  function update(dt, x = 0, z = 0) {
    if (run.status !== 'active') return
    run.time += dt
    run.notices = run.notices.filter((n) => (n.ttl -= dt) > 0)
    const stats = combatStats(profile)
    const melee = stats.atk > stats.mag
    const m = target()
    p.duration = Math.max(0, p.duration - dt)
    p.burst = Math.max(0, p.burst - dt)
    p.heal = Math.max(0, p.heal - dt)
    run.guard = Math.max(0, run.guard - dt)
    fighter.flash = Math.max(0, fighter.flash - dt)
    p.sp = Math.min(100, p.sp + dt * 4.2)
    next -= dt
    if (x || z) run.destination = null
    else if (run.destination) {
      if (distance(run.destination, p) < 0.23) run.destination = null
      else {
        x = run.destination.x - p.x
        z = run.destination.z - p.z
      }
    } else if (m && run.target === m.id && distance(p, m) > (melee ? 1.55 : 5.6)) {
      x = m.x - p.x
      z = m.z - p.z
    }
    fighter.stride = x || z ? 1 : 0
    if (fighter.stride) move(p, x, z, dt * (p.cast ? 2.45 : 5.25) * boost(p))
    if (m) p.angle = Math.atan2(m.x - p.x, m.z - p.z)
    const c = casting(p, dt)
    if (c) {
      release(c)
      next = 0.25
    } else if (shot) {
      shot.phase += dt / 0.49
      if (shot.phase >= 0.71 && !shot.hit) {
        shot.hit = true
        if (distance(p, shot.enemy) < shot.range + 0.8) hit(shot.enemy, shot.damage)
      }
      if (shot.phase >= 1) fighter.attack = shot = null
    } else if (!p.cast && m && next <= 0 && distance(p, m) < (melee ? 2.3 : 6.6)) {
      const double = stats.dex >= 3 && Math.random() < 0.23
      shot = fighter.attack = {
        phase: 0,
        physical: melee,
        enemy: m,
        distance: distance(p, m),
        range: melee ? 2.3 : 6.6,
        damage: (melee ? stats.atk : stats.mag) * powerScale(p, profile) * (double ? 1.55 : 0.88),
      }
      next = (classes[profile.species].dex === 3 ? 0.93 : 1.12) / (boost(p) * cadence(profile))
    }
    for (const e of run.enemies) {
      enemy(e, dt)
      if (p.hp <= 1) break
    }
    run.enemies = run.enemies.filter((e) => e.hp > 0)
    if (p.hp <= 1) run.status = 'retreat'
    else if (!run.enemies.length) {
      if (run.wave === 3) run.status = 'clear'
      else if ((between += dt) > 1.4) {
        between = 0
        wave()
      }
    }
    sync()
    if (run.status !== 'active') save()
  }
  return Object.assign(run, { update, spell, targetEnemy: target })
}
