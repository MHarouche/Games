import { pt } from './locales/pt-BR.js'
// One independent, deterministic time step for each arcade round. The world
// remains paused during play. Closing an unfinished game never awards coins.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const track = [
  [-20, 93],
  [204, 93],
  [204, 256],
  [441, 256],
  [441, 104],
  [760, 104],
]
const pads = [
  [111, 163],
  [271, 181],
  [371, 185],
  [528, 175],
  [351, 320],
  [605, 52],
]
const roadWidth = 740
const path = (d) => {
  for (let i = 1; i < track.length; i++) {
    const [x, y] = track[i - 1],
      [u, v] = track[i],
      len = Math.hypot(u - x, v - y)
    if (d < len) return [x + ((u - x) * d) / len, y + ((v - y) * d) / len]
    d -= len
  }
  return [760, 104]
}
export function round(realm, level, rand = Math.random) {
  const a = { realm, level, won: null, t: 0, hp: 3, hit: 0, score: 0, started: false }
  const rng = (n) => Math.floor(rand() * n)
  if (realm === 'dardalo') {
    Object.assign(a, {
      hp: 65,
      enemy: 24 + level * 6,
      total: 3 + level,
      roll: 0,
      charge: 2,
      turn: 0,
      threat: 5,
    })
    a.move = (k) => {
      if (!['1', '2', '3'].includes(k) || (k === '3' && !a.charge)) return
      a.turn++
      a.lastMove = k
      a.blocked = k === '2' ? Math.min(a.threat - 2, 15) : 0
      a.roll = 1 + rng(20)
      a.started = true
      let damage = 0
      if (k === '1') {
        damage = 6 + Math.floor(a.roll * 0.62) + (a.roll === 20 ? 9 : 0)
        a.charge = Math.min(3, a.charge + 1)
      }
      if (k === '2') {
        damage = a.threat >= 13 ? 3 + Math.floor(a.roll * 0.23) : 0
        a.charge = Math.min(3, a.charge + 1)
      }
      if (k === '3') {
        a.charge--
        damage = 14 + Math.floor(a.roll * 0.55)
        a.hp = Math.min(65, a.hp + 5)
      }
      a.enemy -= damage
      a.damage = damage
      a.streak = k === '2' && a.threat >= 13 ? (a.streak || 0) + 1 : 0
      if (a.streak) a.hp = Math.min(65, a.hp + 1)
      a.hit = 0.34
      if (a.enemy <= 0) {
        a.score++
        if (a.score === a.total) {
          a.won = true
          return
        }
        a.enemy = 24 + level * 6 + a.score * 2
        a.hp = Math.min(65, a.hp + 4)
      } else a.hp -= k === '2' ? Math.max(2, a.threat - 15) : a.threat
      a.threat = 4 + rng(4) + level + (a.turn % 3 === 2 ? 9 : 0)
    }
  } else if (realm === 'shinoa') {
    Object.assign(a, {
      x: 1,
      jump: 0,
      cool: 0,
      total: 13 + level * 4,
      rocks: [],
      shards: 0,
      shield: false,
      speed: 137 + level * 43,
    })
    for (let i = 0; i < a.total; i++) {
      const lane = rng(3)
      a.rocks.push({ i, lane, y: 12 - i * 171, second: level && i % 3 === 1 ? (lane + 1) % 3 : -1 })
    }
    a.move = (k) => {
      if (k === 'left' || k === 'right') a.x = clamp(a.x + (k === 'left' ? -1 : 1), 0, 2)
      if (k === 'up' && a.cool <= 0) {
        a.jump = 0.576
        a.cool = 1.48
      }
    }
    a.step = (dt) => {
      a.jump -= dt
      a.cool -= dt
      for (const o of a.rocks) {
        o.y += a.speed * dt
        if (!o.passed && o.y > 291) {
          if (a.x === (o.lane + 2) % 3 && a.jump <= 0) {
            a.shards++
            if (a.shards === 3) {
              a.shield = true
              a.shards = 0
            }
          }
          o.passed = true
          a.score++
          if (a.jump <= 0 && [o.lane, o.second].includes(a.x)) {
            if (a.shield) {
              a.shield = false
              a.shards = 0
            } else {
              a.hp--
              a.hit = 0.38
            }
          }
        }
      }
      if (a.score === a.total && a.hp > 0) a.won = true
    }
  } else if (realm === 'krypta') {
    Object.assign(a, {
      gems: 6,
      units: [],
      towers: pads.map(([x, y]) => ({ x, y, level: 0, cd: 0 })),
      total: 12 + level * 5,
      sent: 0,
      next: 1,
    })
    a.move = (k) => {
      const tower = a.towers[Number(k) - 1]
      if (!tower || tower.level === 3 || a.gems < 3) return
      a.gems -= 3
      tower.level++
      tower.flash = 0.65
    }
    a.step = (dt) => {
      a.next -= dt
      if (a.next <= 0 && a.sent < a.total) {
        const n = a.sent++,
          boss = (n + 1) % 6 === 0 || n === a.total - 1
        const health = (12 + level * 6 + Math.floor(n / 4) * 3) * (boss ? 2 : 1)
        a.units.push({ pos: 0, hp: health, max: health, boss })
        a.next = boss ? 1.93 : 1.25 - level * 0.18
      }
      for (const m of a.units) {
        m.pos += dt * (80 + level * 14) * (m.boss ? 0.8 : 1)
        ;[m.x, m.y] = path(m.pos)
        if (m.x > 703) {
          m.hp = 0
          a.hp--
          a.hit = 0.4
        }
      }
      for (const tower of a.towers) {
        tower.flash = Math.max(0, (tower.flash || 0) - dt)
        tower.cd -= dt
        if (!tower.level || tower.cd > 0) continue
        const m = a.units.find(
          (m) => m.hp > 0 && Math.hypot(m.x - tower.x, m.y - tower.y) <= 121 + tower.level * 9,
        )
        if (!m) continue
        tower.cd = 0.49 - 0.046 * tower.level
        tower.aim = [m.x, m.y]
        m.hp -= 3 + tower.level
        if (tower.level >= 2) m.pos = Math.max(0, m.pos - 3)
        if (tower.level === 3)
          a.units
            .filter((o) => o !== m && o.hp > 1 && Math.abs(o.pos - m.pos) < 63)
            .forEach((o) => (o.hp = Math.max(1, o.hp - 2)))
        if (m.hp <= 0) {
          a.gems += m.boss ? 3 : 1
          a.score++
        }
      }
      a.units = a.units.filter((m) => m.hp > 0)
      if (a.hp > 0 && !a.units.length && a.sent === a.total) a.won = true
    }
  } else {
    Object.assign(a, { x: 7, y: 7, limit: 36 - level * 5, cars: [], stamps: [], hop: 0 })
    for (let y = 1; y < 7; y++) {
      const count = level === 2 || y % 2 === 0 ? 3 : 2
      const offset = rng(860)
      for (let i = 0; i < count; i++)
        a.cars.push({
          y,
          x: offset + (860 * i) / count - 60,
          dir: y % 2 ? 1 : -1,
          speed: 73 + level * 31 + y * 9,
          color: (y + i) % 4,
        })
    }
    a.move = (k) => {
      a.hop = 0.18
      if (k === 'up') a.y--
      if (k === 'down') a.y = Math.min(7, a.y + 1)
      if (k === 'right') a.x = Math.min(14, a.x + 1)
      if (k === 'left') a.x = Math.max(0, a.x - 1)
      if (a.y > 0 && a.y < 7 && a.x === (a.y * 5 + level * 3) % 15 && !a.stamps.includes(a.y)) {
        a.stamps.push(a.y)
        a.limit += 2
        if (a.stamps.length % 2 === 0) a.hp = Math.min(3, a.hp + 1)
      }
      if (!a.y) a.won = true
    }
    a.step = (dt) => {
      a.hop = Math.max(0, a.hop - dt)
      if (a.t >= a.limit) {
        a.won = false
        return
      }
      for (const car of a.cars) {
        car.x = ((car.x + 60 + car.dir * car.speed * dt + 860) % 860) - 60
        if (car.y === a.y && Math.abs(car.x - ((a.x + 0.5) * roadWidth) / 15) < 55) {
          a.hp--
          a.hit = 0.42
          a.y = 7
        }
      }
    }
  }
  return {
    a,
    move(key) {
      if (a.won !== null) return
      a.started = true
      a.move(key)
      if (a.hp <= 0) a.won = false
    },
    step(seconds) {
      if (!a.started) return
      for (let left = seconds; a.won === null && left > 0; left -= 1 / 60) {
        const dt = Math.min(left, 1 / 60)
        a.t += dt
        a.hit = Math.max(0, a.hit - dt)
        a.step?.(dt)
        if (a.hp <= 0) a.won = false
      }
    },
  }
}
export const rules = {
  dardalo: [
    pt(
      'Defeat monsters with a d20. Guard against large incoming hits. Casting costs one star and heals 5 HP.',
    ),
    'Defeat monsters with a d20. Guard against large incoming hits. Casting costs one star and heals 5 HP.',
  ],
  shinoa: [
    pt('Climb the mountain. Change lanes or jump over rocks. Three crashes end the climb.'),
    'Climb the mountain. Change lanes or jump over rocks. Three crashes end the climb.',
  ],
  krypta: [
    pt(
      'Click pads to build and upgrade towers. Each tier costs 3 rubies. Stop three invaders from reaching the core.',
    ),
    'Click pads to build and upgrade towers. Each tier costs 3 rubies. Stop three invaders from reaching the core.',
  ],
  fairylimer: [
    pt('Cross the avenue before time runs out. Wait for a gap in traffic.'),
    'Cross the avenue before time runs out. Wait for a gap in traffic.',
  ],
}
export function drawArcade(c, a, L, portrait) {
  const { realm, t } = a
  const rect = (x, y, w, h, r, color) => {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  const oval = (x, y, w, h, color) => {
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
    c.fillStyle = color
    c.fill()
  }
  const line = (pts, w, color) => {
    c.beginPath()
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
    c.lineWidth = w
    c.strokeStyle = color
    c.lineJoin = 'round'
    c.stroke()
  }
  const ink = '#352544',
    white = '#fff8df',
    yellow = '#ffe483'
  const text = (s, x, y, size = 19, col = white) => {
    c.font = '950 ' + size + 'px Alegreya, serif'
    c.textAlign = 'center'
    c.fillStyle = col
    c.fillText(s, x, y)
  }
  const badge = (s, x, y, w = 160) => {
    rect(x - w / 2, y - 22, w, 33, 14, ink)
    text(s, x, y, 17)
  }
  const hero = (x, y, r) => {
    oval(x, y + r * 0.86, r * 0.55, r * 0.129, '#160d4455')
    if (!portrait.naturalWidth) return
    c.save()
    c.shadowColor = '#42275966'
    c.shadowBlur = 9
    c.drawImage(portrait, x - r, y - r, r * 2, r * 2)
    c.restore()
  }
  const poly = (points, col) => {
    c.beginPath()
    for (const [x, y] of points) c.lineTo(x, y)
    c.closePath()
    c.fillStyle = col
    c.fill()
  }
  const crystal = (x, y, r, tint) => {
    poly(
      [
        [x, y - r],
        [x + 0.6 * r, y],
        [x, y + r],
        [x - 0.6 * r, y],
      ],
      tint,
    )
    poly(
      [
        [x, y - r],
        [x + 0.13 * r, y - 0.25 * r],
        [x, y + r],
        [x - 0.6 * r, y],
      ],
      '#ffffff88',
    )
    oval(x - 0.12 * r, y - 0.35 * r, 0.12 * r, 0.15 * r, white)
  }
  const meter = (x, y, w, h, f, color) => {
    rect(x - 2, y - 2, w + 4, h + 4, h / 2, ink)
    rect(x, y, Math.max(0, w * clamp(f, 0, 1)), h, h / 2, color)
  }
  const burst = (x, y, r, col) => {
    for (let j = 0; j < 13; j++) {
      const u = j * 2.4
      line(
        [
          [x + Math.sin(u) * r * 0.5, y + Math.cos(u) * r * 0.5],
          [x + Math.sin(u) * r, y + Math.cos(u) * r],
        ],
        2.4,
        col,
      )
    }
  }
  const imp = (x, y, r, col) => {
    oval(x, y + r * 0.66, r * 0.97, r * 0.23, '#160d443f')
    for (const s of [-1, 1]) {
      oval(x + s * r * 0.54, y - r * 0.48, r * 0.22, r * 0.51, yellow)
      oval(x + s * r * 0.43, y + r * 0.49, r * 0.29, r * 0.18, ink)
    }
    oval(x, y, r, r * 0.76, ink)
    oval(x, y, r * 0.94, r * 0.695, col)
    oval(x - r * 0.33, y - r * 0.43, r * 0.21, r * 0.084, '#fff6dc99')
    for (const s of [-1, 1]) {
      oval(x + s * r * 0.33, y, r * 0.092, r * 0.147, ink)
      oval(x + s * r * 0.57, y + 0.18 * r, 0.138 * r, 0.058 * r, '#ef6179')
    }
    line(
      [
        [x - 0.16 * r, y + 0.16 * r],
        [x, y + 0.24 * r],
        [x + 0.17 * r, y + 0.16 * r],
      ],
      r * 0.048,
      ink,
    )
  }
  c.save()
  c.setTransform(2, 0, 0, 2, 0, 0)
  const bg = c.createLinearGradient(0, 0, 0, 360)
  const [top, base] = {
    dardalo: ['#214558', '#5fc59a'],
    shinoa: ['#546baf', '#a7e6ff'],
    krypta: ['#371f42', '#8c3949'],
    fairylimer: ['#8c6c93', '#d5a5aa'],
  }[realm]
  bg.addColorStop(0, top)
  bg.addColorStop(1, base)
  rect(0, 0, 740, 360, 0, bg)
  for (let i = 0; i < 85; i++) oval((i * 169) % 740, (i * 87 + t * 17) % 360, 1.8, 1.8, '#ffffbc88')
  if (realm === 'dardalo') {
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 9; i++) {
        const x = i * 94 + j * 27,
          y = 65 + Math.sin(i * 9 + j) * 43 + j * 48
        rect(x - 6, y, 12, 245, 4, '#26394866')
        oval(x, y, 80, 67, j ? '#28615c' : '#204951')
      }
    oval(370, 295, 440, 102, '#5d996d')
    oval(370, 292, 348, 60, '#95cc82')
    for (let i = 0; i < 42; i++) text('✧', (i * 83) % 735, 274 + ((i * 17) % 83), 14 + (i % 8))
    // Hanging blossoms and a stone stage frame the encounter.
    for (let j = 0; j < 16; j++) {
      const x = j * 49,
        y = 13 + Math.cos(j * 2) * 14
      oval(x, y, 48, 24, '#19645c')
      for (let k = 0; k < 6; k++)
        oval(
          x + Math.sin(j + k) * 21,
          y + k * 5,
          6 - k * 0.52,
          5,
          ['#f99db6', '#ffdbbb', '#db88bb'][j % 3],
        )
    }
    for (let j = 0; j < 55; j++) {
      const x = (j * 311) % 740,
        y = 267 + Math.cos(j * 1.13) * 37
      oval(x, y, 6, 3, '#286352')
      oval(x + 2, y - 5, 3, 3, j % 2 ? '#ffc749' : '#ff89b5')
    }
    for (const x of [166, 536]) {
      oval(x, 266, 112, 24, '#346867')
      oval(x, 258, 108, 22, '#b6cf8d')
      oval(x, 256, 87, 17, '#ebde98')
    }
    const impact = a.hit / 0.34
    hero(164 + impact * 44, 168 - Math.abs(Math.sin(t * 2)) * 4, 103)
    if (impact > 0 && a.lastMove === '2') {
      oval(231, 177, 17, 58, '#94fcfebb')
      text('+' + a.blocked, 245, 119, 21)
    }
    if (impact > 0 && a.lastMove === '3')
      for (let k = 0; k < 9; k++)
        crystal(431 + Math.sin(k * 1.5) * 106 * impact, 80 + (1 - impact) * 134 + k * 4, 13, '#ef94da')
    imp(
      536 + a.hit * 52,
      191 + Math.sin(t * 4) * 4,
      91,
      ['#b3db67', '#ff879e', '#86eaff', '#dda2ff', '#ff9154'][a.score % 5],
    )
    if (a.score === a.total - 1) {
      text('♛', 537, 121, 49, yellow)
    }
    if (impact > 0.05) burst(499, 191, 79 * (1 - impact) + 15, yellow)
    meter(87, 277, 158, 6, a.hp / 65, '#81f8bf')
    meter(457, 277, 158, 6, a.enemy / (24 + 6 * a.level + 2 * a.score), '#ff92af')
    badge('♥ ' + a.hp + '    ' + '✦'.repeat(a.charge), 166, 309)
    badge('♥ ' + a.enemy, 536, 309)
    badge(L(pt('Hit'), 'Hit') + ' · ' + a.threat, 537, 57)
    badge(a.score + ' / ' + a.total, 166, 57)
    const ring = Array.from({ length: 6 }, (_, k) => [
      355 + Math.sin(k * 1.047 + impact) * 53,
      176 + Math.cos(k * 1.047 + impact) * 53,
    ])
    poly(ring, '#654897')
    line([...ring, ring[0]], 3, yellow)
    for (let k = 0; k < 6; k++) line([ring[k], ring[(k + 2) % 6]], 1.6, '#edbbff78')
    if (a.threat >= 13) text('!', 635, 58, 30, '#ffbf57')
    if (a.lastMove === '1' || a.lastMove === '3') {
      line(
        [
          [294, 151],
          [330, 176],
          [301, 211],
        ],
        2,
        '#fff5cb',
      )
      line(
        [
          [411, 142],
          [444, 176],
          [413, 211],
        ],
        2,
        '#fff5cb',
      )
    }
    text(a.roll || 'd20', 355, 189, 33)
    if (a.damage) text('−' + a.damage, 356, 264, 30, yellow)
  } else if (realm === 'shinoa') {
    for (let i = 0; i < 10; i++) {
      const x = 84 * i,
        h = 9 + 47 * Math.sin(i * 4) ** 2
      line(
        [
          [x - 78, 151],
          [x, h],
          [x + 82, 151],
        ],
        45,
        '#93b7dc',
      )
      line(
        [
          [x - 23, h + 39],
          [x, h],
          [x + 23, h + 39],
        ],
        31,
        white,
      )
    }
    const lane = (i, y) => 370 + (i - 1) * (70 + y * 0.35)
    for (let j = 0; j < 3; j++)
      line(
        [
          [lane(j, 0), 0],
          [lane(j, 360), 360],
        ],
        52,
        '#d0f5ff80',
      )
    for (let j = 0; j < 18; j++) {
      const y = (j * 52 + a.speed * t) % 369,
        x = lane(j % 2 ? -0.72 : 2.72, y)
      oval(x, y, 21, 16, '#76a1d9')
      oval(x, y - 8, 20, 12, '#ddfbff')
    }
    for (const o of a.rocks)
      if (o.y >= -20 && o.y <= 385)
        for (const i of [o.lane, o.second])
          if (i >= 0) {
            const x = lane(i, o.y),
              r = 12 + o.y * 0.061
            oval(x, o.y, r, r * 0.73, '#495983')
            oval(x, o.y - 0.29 * r, r * 0.89, r * 0.57, '#8e9fbc')
            oval(x, o.y - 0.68 * r, r * 0.66, r * 0.27, white)
          }
    for (const o of a.rocks)
      if (!o.passed && o.y > 0) crystal(lane((o.lane + 2) % 3, o.y), o.y, 10 + o.y * 0.034, '#158fd5')
    for (const s of [-1, 1])
      for (let j = 0; j < 7; j++) {
        const y = (j * 62 + t * a.speed) % 410,
          x = 370 + s * (131 + y * 0.68),
          w = 12 + y * 0.09
        for (let k = 0; k < 3; k++)
          poly(
            [
              [x, y - w * (2 + k * 0.65)],
              [x - w + k * 3, y - w * k * 0.49],
              [x + w - k * 3, y - w * k * 0.49],
            ],
            k === 2 ? '#ebfcff' : k ? '#19738e' : '#24527a',
          )
      }
    for (let i = 0; i < 82; i++)
      oval((i * 283 + t * 68) % 740, (i * 121 + t * 95) % 360, 1.75, 1.75, '#fffefaac')
    meter(239, 22, 265, 8, a.score / a.total, '#71efdc')
    badge(a.shield ? L(pt('Shield'), 'Shield') : '◆ ' + a.shards + ' / 3', 371, 61, 112)
    const x = lane(a.x, 291)
    if (a.shield) oval(x, 285, 49, 51, '#279dde6b')
    oval(x, 319, 33, 8, '#42669788')
    hero(x, 291 - (a.jump > 0 ? Math.sin((a.jump / 0.576) * Math.PI) * 81 : 0), 43)
    badge('♥ ' + a.hp + '   ·   ' + a.score + ' / ' + a.total, 97, 33)
    badge(a.cool > 0 ? a.cool.toFixed(1) + ' s' : L(pt('Jump ↑'), 'Jump ↑'), 652, 33, 128)
  } else if (realm === 'krypta') {
    for (let i = 0; i < 85; i++) {
      const x = (i * 269) % 745,
        y = (i * 191) % 371,
        r = 12 + (i % 5) * 6
      const polyPoints = Array.from({ length: 6 }, (_, j) => [
        x + r * Math.cos(j * 1.047),
        y + 0.73 * r * Math.sin(j * 1.047),
      ])
      poly(polyPoints, i % 2 ? '#642947' : '#532641')
      if (i % 3 === 0) crystal(x, y, 12, i % 2 ? '#d85c68' : '#a44984')
    }
    line(track, 59, ink)
    line(track, 48, '#da5632')
    line(track, 24, '#ff9451')
    line(track, 5, yellow)
    for (const [i, o] of a.towers.entries()) {
      if ((a.pointer && Math.hypot(o.x - a.pointer[0], o.y - a.pointer[1]) < 36) || o.flash > 0) {
        oval(o.x, o.y, 121 + 9 * o.level, 121 + 9 * o.level, '#a4faff24')
        c.strokeStyle = '#c2fffe9d'
        c.lineWidth = 1.5
        c.stroke()
      }
      if (o.level) {
        rect(o.x - 17, o.y - 28, 34, 31, 7, '#30556c')
        for (const s of [-1, 1]) rect(o.x + 13 * s - 4, o.y - 35, 8, 27, 3, '#80cfd4')
        crystal(
          o.x,
          o.y - 29 + Math.sin(t * 4 + i) * 2,
          12 + o.level * 3,
          ['', '#57fff2', '#ffc455', '#f08afe'][o.level],
        )
      }
      if (o.cd > 0.237 && o.aim) line([[o.x, o.y], o.aim], 5, '#7effdf')
      oval(o.x, o.y, 30, 26, ink)
      oval(o.x, o.y - 4, 26, 23, o.level ? '#168f95' : '#9a5b72')
      text(i + 1, o.x, o.y + 3, 21)
      text('✦'.repeat(o.level), o.x, o.y - 31, 17, yellow)
    }
    for (const m of a.units) {
      imp(m.x, m.y, m.boss ? 26 : 17, m.boss ? '#ec73ce' : '#ffa872')
      rect(m.x - 19, m.y - 31, (38 * m.hp) / m.max, 5, 2, '#9bffb8')
    }
    crystal(709, 106, 31 + 3 * Math.sin(t * 5), '#71ffef')
    badge('♥ ' + a.hp + '   ◆ ' + a.gems + '    ' + a.sent + ' / ' + a.total, 123, 33, 214)
  } else {
    for (let i = 0; i < 8; i++) {
      rect(
        0,
        i * 45,
        740,
        44,
        0,
        i === 0 ? '#4a9572' : i === 7 ? '#ab7788' : i % 2 ? '#3d455f' : '#434c69',
      )
      if (i > 0 && i < 7) for (let j = 0; j < 19; j++) rect(j * 41, i * 45, 21, 2, 1, '#f6daad')
    }
    for (let j = 0; j < 18; j++) {
      const x = j * 44
      oval(x, 6, 20, 13, j % 3 ? '#287f6e' : '#ec89b3')
      rect(x, 350, 41, 7, 2, j % 2 ? '#ffcdb8' : '#fff5c8')
      if (j % 4 === 0) for (let i = 0; i < 5; i++) rect(x, 56 + i * 45, 27, 7, 2, '#fffded33')
    }
    for (let j = 1; j < 7; j++)
      if (!a.stamps.includes(j)) {
        const x = ((((j * 5 + a.level * 3) % 15) + 0.5) * 740) / 15
        rect(x - 11, j * 45 + 14, 22, 15, 4, yellow)
        line(
          [
            [x - 10, j * 45 + 15],
            [x, j * 45 + 23],
            [x + 10, j * 45 + 15],
          ],
          2,
          '#e58f48',
        )
      }
    for (const o of a.cars) {
      const y = o.y * 45 + 22,
        x = o.x
      poly(
        [
          [x + o.dir * 39, y - 12],
          [x + o.dir * 77, y - 18],
          [x + o.dir * 77, y + 18],
          [x + o.dir * 39, y + 12],
        ],
        '#fdf8b838',
      )
      for (const s of [-1, 1])
        for (const k of [-1, 1]) rect(x + s * 23 - 7, y + k * 16 - 3, 14, 6, 3, '#231e42')
      rect(x - 42, y - 17, 84, 34, 10, ['#f86985', '#68dcca', '#ffbd69', '#b49afc'][o.color])
      rect(x - 27, y - 15, 49, 30, 9, ink)
      rect(x - 16, y - 15, 29, 30, 5, '#cee5f7')
      if (o.color === 2) rect(x - 9, y - 6, 18, 12, 3, '#ffb528')
      for (const s of [-1, 1]) oval(x - o.dir * 39, y + s * 9, 3, 5, '#ff3944')
      for (const s of [-1, 1]) oval(x + o.dir * 37, y + s * 9, 4, 5, yellow)
    }
    text('SÃO PAULO  ✦  FAIRYLIMER', 370, 29)
    badge('✉ ' + a.stamps.length + ' / 6', 659, 30, 108)
    hero(((a.x + 0.5) * 740) / 15, a.y * 45 + 21 - Math.sin((a.hop / 0.18) * Math.PI) * 8, 29)
    badge('♥ ' + a.hp + '    ' + Math.max(0, Math.ceil(a.limit - t)) + ' s', 92, 28)
  }
  if (!a.started && ['shinoa', 'fairylimer'].includes(realm))
    badge(L(pt('Tap to start'), 'Tap to start'), 370, 194, 234)
  if (a.hit > 0 && realm !== 'dardalo') {
    c.globalAlpha = Math.min(1, a.hit * 4)
    burst(370, 160, 60 * (1 - a.hit), yellow)
  }
  if (a.hit > 0) {
    c.strokeStyle = realm === 'dardalo' ? '#ffcd69' : '#ff5379'
    c.lineWidth = 13
    c.strokeRect(0, 0, 740, 360)
  }
  c.restore()
}
