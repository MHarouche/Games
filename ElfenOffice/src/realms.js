import { pt } from './locales/pt-BR.js'
// Each realm keeps the same door, bridge and destination coordinates, so agents
// can share navigation while the landscape and the activities change.
export const worlds = {
  dardalo: {
    name: 'Dárdalo',
    title: [pt('Dárdalo Office'), 'Dárdalo Office'],
    biome: [pt('Forest biome'), 'Forest'],
    npc: 'Melina',
    tint: '#8bdb83',
    game: [pt('Grove guardians'), 'Grove guardians'],
    quest: [pt('Melina’s picnic'), 'Melina’s picnic'],
    tasks: ['harvest', 'fruit', 'picnic'],
  },
  shinoa: {
    name: 'Shinoa',
    title: [pt('Shinoa Snow Valley Office'), 'Shinoa Snow Valley Office'],
    biome: [pt('Snow valley'), 'Snow valley'],
    npc: 'Yuki',
    tint: '#73deff',
    game: [pt('Polar ascent'), 'Polar ascent'],
    quest: [pt('Lights under the ice'), 'Lights under the ice'],
    tasks: ['fish', 'magic', 'win'],
  },
  krypta: {
    name: 'Krypta',
    title: [pt('Krypta Infernal Office'), 'Krypta Infernal Office'],
    biome: [pt('Caldera'), 'Caldera'],
    npc: 'Brasa',
    tint: '#ff8965',
    game: [pt('Ruby bastion'), 'Ruby bastion'],
    quest: [pt('Ember forge'), 'Ember forge'],
    tasks: ['harvest', 'cast', 'wish'],
  },
  fairylimer: {
    name: 'Fairylimer',
    title: [pt('Fairylimer Office'), 'Fairylimer Office'],
    biome: ['São Paulo', 'São Paulo'],
    npc: 'Bia',
    tint: '#fca1cd',
    game: [pt('São Paulo shuffle'), 'São Paulo shuffle'],
    quest: [pt('First day on the job'), 'First day on the job'],
    tasks: ['work', 'woods', 'win'],
  },
}
export const realms = Object.keys(worlds)
export const civil = (id) => id === 'fairylimer'
export const allowed = (id, type) =>
  !civil(id) ||
  [
    'walk',
    'go',
    'idle',
    'work',
    'office',
    'woods',
    'wave',
    'talk',
    'sit',
    'life',
    'hug',
    'date',
    'argue',
  ].includes(type)
export const terminals = [
  [-1.29, -3.97],
  [1.29, -3.97],
  [-3.89, -3.97],
  [3.89, -3.97],
  [-6.27, -3.97],
  [6.27, -3.97],
]
export function desks(count) {
  return count > 4
    ? terminals.slice(0, count)
    : [
        [-1.75, -3.97],
        [1.75, -3.97],
        [-5.15, -3.97],
        [5.15, -3.97],
      ]
}
export const booths = [
  [-8.1, 12.85, true],
  [14.16, 13.14, false],
]
export const approach = ([x, z, shop]) => (shop ? { x, z: z + 1.68 } : { x: x - 1.96, z: z + 0.55 })
export const gates = [
  [-9.04, 6.76],
  [14.21, 16.03],
  [-9.06, 28.29],
]
export const rewards = [15, 35, 100]
export function winReward(state, realm, level, win) {
  if (!worlds[realm] || !Number.isInteger(level) || level < 0 || level > 2) return 0
  const amount = win ? rewards[level] : 2
  state.coins += amount
  if (win) state.wins[realm] = (state.wins[realm] || 0) + 1
  return amount
}
// power, spell, agility. Skill fields are names, SP, casting time, damage and effect.
export const classes = {
  fairy: {
    atk: 5,
    mag: 14,
    dex: 3,
    color: '#ff76ce',
    skills: [
      [pt('Petal light'), 'Petal light', 16, 0.68, 15, 'bolt'],
      [pt('Lily veil'), 'Lily veil', 26, 1.2, 18, 'heal'],
      [pt('Star shower'), 'Star shower', 42, 2.16, 32, 'nova'],
    ],
  },
  elf: {
    atk: 10,
    mag: 14,
    dex: 2,
    color: '#36ffd1',
    skills: [
      [pt('Moon arrow'), 'Moon arrow', 14, 0.83, 18, 'bolt'],
      [pt('Jade roots'), 'Jade roots', 23, 1.32, 13, 'root'],
      [pt('Wild eclipse'), 'Wild eclipse', 41, 2.42, 38, 'nova'],
    ],
  },
  sprite: {
    atk: 16,
    mag: 10,
    dex: 2,
    color: '#ffae38',
    skills: [
      [pt('Seismic blow'), 'Seismic blow', 12, 0.54, 21, 'smash'],
      [pt('Amber rune'), 'Amber rune', 23, 1.1, 23, 'heal'],
      [pt('Golden meteor'), 'Golden meteor', 37, 1.89, 31, 'nova'],
    ],
  },
  vampire: {
    atk: 5,
    mag: 14,
    dex: 3,
    color: '#ff376d',
    skills: [
      [pt('Ruby kiss'), 'Ruby kiss', 18, 0.78, 12, 'drain'],
      [pt('Briar night'), 'Briar night', 24, 1.12, 12, 'root'],
      [pt('Blood moon'), 'Blood moon', 44, 2.26, 34, 'nova'],
    ],
  },
}
export const stock = [
  ['crown', pt('Astral crown'), 'Astral crown', 35, 'look'],
  ['halo', pt('Pearl halo'), 'Pearl halo', 45, 'look'],
  ['fairy', pt('Zenith wand'), 'Zenith wand', 60, 'gear'],
  ['elf', pt('Tide bow'), 'Tide bow', 60, 'gear'],
  ['sprite', pt('Quartz mallet'), 'Quartz mallet', 60, 'gear'],
  ['vampire', pt('Eclipse scythe'), 'Eclipse scythe', 60, 'gear'],
  ['haste', pt('Haste potion'), 'Haste potion', 12, 'buff'],
  ['might', pt('Power potion'), 'Power potion', 12, 'buff'],
  ['squirrel', pt('Squirrel'), 'Squirrel', 25, 'pet'],
  ['ferret', pt('Ferret'), 'Ferret', 35, 'pet'],
  ['penguin', pt('Penguin'), 'Penguin', 45, 'pet'],
  ['macaw', pt('Hyacinth macaw'), 'Hyacinth macaw', 65, 'pet'],
  ['samara', 'Samara', 'Samara', 95, 'pet'],
]
export function purchase(state, profile, actor, id) {
  const row = stock.find((r) => r[0] === id)
  if (!row || !actor || !profile || actor.fighting) return false
  const [, , , price, slot] = row
  if ((slot === 'gear' && profile.species !== id) || (slot === 'buff' && civil(actor.realm)))
    return false
  if (slot === 'buff' || !state.owned.includes(id)) {
    if (state.coins < price) return false
    state.coins -= price
    if (slot === 'buff') {
      actor.buff = id
      actor.duration = 180
      return true
    }
    state.owned.push(id)
  }
  profile[slot] = profile[slot] === id ? '' : id
  return true
}
export const skillOf = (profile, i) => classes[profile.species].skills[i]
export const combatStats = (profile) => classes[profile.species] || classes.fairy
export const boost = (p) => (p.duration > 0 && p.buff === 'haste' ? 1.32 : 1)
export const powerScale = (p, profile) =>
  (p.duration > 0 && p.buff === 'might' ? 1.3 : 1) * (profile.gear === profile.species ? 1.15 : 1)
export function conjure(p, profile, i) {
  const skill = skillOf(profile, i)
  if (!skill || civil(p.realm) || p.cast || p.sp < skill[2]) return false
  p.sp -= skill[2]
  p.lastCast = i
  p.cast = { i, elapsed: 0, time: skill[3] / boost(p), effect: skill[5], phase: 0 }
  return true
}
export function casting(p, dt) {
  const c = p.cast
  if (!c) return null
  c.elapsed += dt
  c.phase = Math.min(1, c.elapsed / c.time)
  if (c.phase >= 1) {
    p.cast = null
    p.burst = 1.15
    return c
  }
  return null
}
export function steer(f, dx, dz, dt) {
  const d = Math.hypot(dx, dz),
    p = f.p
  if (d === 0 || f.root > 0) return
  const speed = ((p.cast ? 1.23 : 3.8) * boost(p) * Math.min(dt, 0.12)) / d
  const x = p.x + dx * speed - 1.48,
    z = p.z + dz * speed - 25.58
  const edge = Math.max(1, Math.hypot(x / 3.53, z / 2.64))
  p.x = 1.48 + x / edge
  p.z = 25.58 + z / edge
  f.stride = 0.14
}
export function duelStep(d, dt, onWin) {
  if (d.done) return
  d.time += dt
  for (const [i, f] of d.fighters.entries()) {
    const q = d.fighters[1 - i],
      p = f.p,
      enemy = q.p,
      stats = combatStats(f.spec)
    const dx = enemy.x - p.x,
      dz = enemy.z - p.z,
      r = Math.hypot(dx, dz)
    const melee = stats.atk > stats.mag,
      reach = melee ? 1.85 : 5.45
    if (i === 1 && d.visitor) {
      p.burst = Math.max(0, (p.burst || 0) - dt)
      p.heal = Math.max(0, (p.heal || 0) - dt)
    }
    f.flash = Math.max(0, f.flash - dt)
    f.root = Math.max(0, f.root - dt)
    f.stride = Math.max(0, f.stride - dt)
    f.next -= dt
    f.delay -= dt
    p.angle = Math.atan2(dx, dz)
    p.sp = Math.min(100, p.sp + dt * 2.7)
    // Only the rival and idle player auto-position. Manual kiting overrides pursuit.
    if (i || d.time - f.control > 1.4) {
      const chase = r > reach - 0.34 ? 1 : r < (melee ? 1.23 : 2.68) ? -1 : 0
      const side = i ? 0.68 * Math.sin(d.time * 2.83) : 0.22 * Math.cos(d.time * 2)
      if (chase || Math.abs(side) > 0.37)
        steer(f, chase * dx - side * dz, chase * dz + side * dx, dt * (chase ? 0.76 : 0.41))
    }
    if (f.attack) {
      const a = f.attack
      a.phase += dt / a.length
      a.distance = r
      if (!a.hit && a.phase >= 0.71) {
        a.hit = true
        const miss =
          r > a.range + 0.51 ||
          (a.skill && a.skill[5] === 'nova' && Math.hypot(enemy.x - a.x, enemy.z - a.z) > 1.74)
        const effect = a.skill?.[5],
          base = a.skill?.[4] ?? (melee ? stats.atk : stats.mag)
        const double = !a.skill && stats.dex === 3 && Math.random() < 0.23
        const damage = miss
          ? 0
          : Math.round(base * (a.skill ? 1 : 0.68) * (double ? 2 : 1) * powerScale(p, f.spec))
        q.flash = 0.42
        q.damage = damage
        q.double = double
        enemy.hp = Math.max(1, enemy.hp - damage)
        if (effect === 'root' && !miss) q.root = 1.62
        if ((effect === 'drain' && !miss) || effect === 'heal') {
          p.hp = Math.min(100, p.hp + (effect === 'heal' ? base : Math.round(damage * 0.76)))
          p.heal = 1.25
        }
        if (enemy.hp <= 1) {
          d.done = true
          d.winner = f.spec.name
          onWin(f.spec.name)
          for (const m of d.fighters) {
            m.p.cast = m.attack = null
            m.flash = 0
          }
          return
        }
      }
      if (a.phase >= 1) f.attack = null
    } else if (p.cast) {
      const c = casting(p, dt)
      if (c) {
        const skill = skillOf(f.spec, c.i)
        f.attack = {
          phase: 0,
          skill,
          special: true,
          length: 0.72,
          distance: r,
          range: skill[5] === 'smash' ? 2.9 : 7,
          x: c.x,
          z: c.z,
        }
        f.delay = 2
        f.next = 0.82
      }
    } else if (f.queued != null || (i && f.delay <= 0 && p.sp >= 20)) {
      const idx = i ? [0, 1, 2][f.rotation++ % 3] : f.queued
      f.queued = null
      if (conjure(p, f.spec, idx)) Object.assign(p.cast, { x: enemy.x, z: enemy.z })
      else f.delay = 2
    } else if (f.next <= 0 && r <= reach) {
      const fast = stats.dex === 3
      f.attack = {
        phase: 0,
        special: false,
        length: fast ? 0.62 : 0.81,
        physical: melee,
        distance: r,
        range: reach,
      }
      f.next = (fast ? 1.93 : 2.35) / boost(p)
    }
  }
}
