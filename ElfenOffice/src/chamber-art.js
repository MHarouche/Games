import * as T from 'three'
import { glyph } from './magic.js'
import { collections, item } from './decorating.js'
const palettes = {
  dardalo: ['#142841', '#35646b', '#367668', '#7fb382', '#9cffe4', '#ffb1bd'],
  shinoa: ['#273370', '#566da5', '#75a6c7', '#9ecddf', '#98fbff', '#b0ffdb'],
  krypta: ['#38183c', '#643452', '#87475a', '#bd6570', '#ff9a36', '#ff5043'],
  fairylimer: ['#181744', '#464479', '#505990', '#7979b4', '#81e9fa', '#fc69c6'],
}
const tau = Math.PI * 2,
  gold = '#ffd48d',
  ivory = '#fff1de'
const shapes = {
  block: () => new T.BoxGeometry(1, 1, 1),
  ball: () => new T.SphereGeometry(0.5, 14, 10),
  pillar: () => new T.CylinderGeometry(0.5, 0.5, 1, 16),
  gem: () => new T.OctahedronGeometry(0.5),
  cone: () => new T.ConeGeometry(0.5, 1, 10),
  rim: () => new T.TorusGeometry(0.5, 0.019, 6, 48),
}
// Batch static details by shape so an entire room takes only a handful of draw calls.
function sculpt() {
  const root = new T.Group(),
    parts = {},
    tmp = new T.Object3D()
  function add(type, x, y, z, w, h, d, color, rz = 0, ry = 0, rx = 0, lit = false) {
    tmp.position.set(x, y, z)
    tmp.scale.set(w, h, d)
    tmp.rotation.set(rx, ry, rz, 'YXZ')
    tmp.updateMatrix()
    const name = type + (lit ? 'Glow' : '')
    ;(parts[name] ??= { type, lit, rows: [] }).rows.push([tmp.matrix.clone(), new T.Color(color)])
  }
  function finish() {
    for (const { type, lit, rows } of Object.values(parts)) {
      const inst = new T.InstancedMesh(
        shapes[type](),
        lit ? new T.MeshBasicMaterial() : new T.MeshStandardMaterial({ roughness: 0.78 }),
        rows.length,
      )
      rows.forEach(([matrix, color], i) => {
        inst.setMatrixAt(i, matrix)
        inst.setColorAt(i, color)
      })
      root.add(inst)
    }
    return root
  }
  return { add, finish }
}
export function environment(realm, home) {
  const { add: b, finish } = sculpt()
  const [sky, deep, tile, stone, glow, bud] = palettes[realm]
  const forest = realm === 'dardalo',
    ice = realm === 'shinoa',
    fire = realm === 'krypta',
    city = realm === 'fairylimer'
  const w = home ? 6.4 : 9,
    h = home ? 4.8 : 6,
    wall = home ? 4.6 : 6
  const floor = home
    ? { dardalo: '#b97451', shinoa: '#b6807b', krypta: '#995953', fairylimer: '#89615e' }[realm]
    : tile
  const wood = home ? '#713d4b' : deep
  b('block', 0, -0.48, 0, 2 * w + 0.45, 0.79, h * 2 + 0.48, wood)
  b('block', 0, -0.25, 0, 2 * w + 0.56, 0.053, h * 2 + 0.53, gold)
  const n = home ? 8 : 12,
    rows = home ? 12 : 8
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows; j++) {
      const x = ((i + 0.5) * 2 * w) / n - w,
        z = ((j + 0.5) * 2 * h) / rows - h
      const col = home
        ? new T.Color(floor).multiplyScalar(0.87 + 0.14 * Math.sin(i * 4 + j))
        : (i + j) % 2
          ? tile
          : new T.Color(tile).multiplyScalar(0.84)
      b('block', x, -0.063, z, (2 * w) / n - 0.019, 0.117, (2 * h) / rows - 0.019, col)
      if (!home) b('block', x, 0.001, z, 0.18, 0.012, 0.18, stone, 0, 0.785)
    }
  for (const s of [-1, 1]) {
    b('block', s * (w - 0.19), 0.01, 0, 0.064, 0.025, 2 * h, gold)
    b('block', 0, 0.01, s * (h - 0.19), 2 * w, 0.025, 0.064, gold)
    b('block', s * (w + 0.05), wall * 0.43, -h * 0.6, 0.29, wall * 0.87, 0.84 * h, wood)
    b('block', s * (w - 0.02), 0.31, 0, 0.25, 0.62, 2 * h, wood)
    b('block', s * (w - 0.02), 0.66, 0, 0.29, 0.062, 2 * h, gold)
  }
  b('block', 0, wall / 2, -h - 0.21, w * 2 + 0.4, wall, 0.4, home ? stone : deep)
  for (let j = 0; j < 3; j++)
    b(
      'block',
      0,
      [0.2, 1.05, wall - 0.26][j],
      -h + 0.05,
      w * 2,
      [0.4, 0.13, 0.22][j],
      0.23,
      j === 1 ? gold : wood,
    )
  for (let i = -2; i <= 2; i++) {
    const x = i * w * 0.401,
      y = home ? 2.7 : 3.24,
      width = w * 0.28
    b('block', x, y - 0.43, -h + 0.08, width, home ? 1.77 : 2.98, 0.2, sky)
    b('pillar', x, y + 0.44, -h + 0.08, width, 0.19, width, sky, 0, 0, Math.PI / 2)
    b('rim', x, y + 0.44, -h + 0.199, width, width, 1, gold)
    for (const s of [-1, 1]) {
      b('block', x + s * width * 0.476, y - 0.42, -h + 0.21, 0.085, 2.39, 0.1, gold)
      b('block', x + s * width * 0.24, y - 0.24, -h + 0.21, 0.045, 2.33, 0.08, stone)
      if (home) b('ball', x + s * width * 0.565, y, -h + 0.27, 0.46, 3.4, 0.39, bud, s * 0.08)
    }
    for (let j = 0; j < 14; j++)
      b(
        'gem',
        x + Math.sin(13 * j) * width * 0.41,
        y + 0.29 + Math.cos(j * 5) * 0.96,
        -h + 0.24,
        0.036 + (j % 3) * 0.03,
        0.16,
        0.055,
        j % 2 ? glow : gold,
        0,
        0,
        0,
        true,
      )
    b('rim', x, y + 0.42, -h + 0.29, width * 0.53, width * 0.53, 1, glow, 0, 0, 0, true)
    b('gem', x, y + 0.42, -h + 0.29, 0.34, 0.8, 0.19, glow, 0, 0, 0, true)
    if (!home) {
      b('block', x, 0.92, -h + 0.04, width * 0.85, 1.74, 0.13, wood)
      b('gem', x, 1.15, -h + 0.26, 0.34, 0.57, 0.18, gold)
    }
  }
  for (const s of [-1, 1]) {
    for (const v of [-1, -0.603, -0.201, 0.201, 0.603, 1]) {
      if (v * s < 0) continue
      const x = v * w
      b('pillar', x, wall * 0.5, -h + 0.23, 0.43, wall, 0.43, wood)
      for (const y of [0.19, 0.48, wall - 0.61, wall - 0.3])
        b('pillar', x, y, -h + 0.23, 0.63, 0.16, 0.63, gold)
      b('gem', x, wall * 0.47, -h + 0.48, 0.29, 0.78, 0.23, bud, 0, 0, 0, true)
    }
    for (let j = 0; j < (home ? 2 : 5); j++) {
      const z = -h + 1.52 + (j * (2 * h - 2.2)) / 4,
        x = s * (w - 0.31),
        y = home ? 1.43 : 1.1
      b('pillar', x, y / 2, z, 0.68, y, 0.68, wood)
      b('pillar', x, y, z, 0.86, 0.18, 0.86, gold)
      b('gem', x, y + 0.59, z, 0.52, 1.04, 0.52, glow, 0, 0, 0, true)
      b('rim', x, y + 0.57, z, 0.83, 1.23, 1, gold)
      for (let k = 0; k < 9; k++) {
        const a = k * 2.4,
          xx = x + s * (0.55 + 0.45 * Math.cos(a)),
          zz = z + 0.73 * Math.sin(a),
          size = 0.6 + (k % 4) * 0.59
        if (forest || home) {
          b('ball', xx, 0.52, zz, 0.5, 1.3, 0.57, k % 2 ? '#448462' : '#72ab74', Math.sin(a))
          b('ball', xx, 1.06, zz, 0.34, 0.32, 0.34, k % 3 ? bud : ivory)
        } else if (city) {
          b('block', xx + s, 0.45, zz, 0.84, size * 1.47, 0.86, deep)
          for (let u = 0; u < 3; u++)
            b(
              'block',
              xx + s,
              u * 0.35 + 0.19,
              zz + 0.45,
              0.39,
              0.11,
              0.04,
              u % 2 ? glow : bud,
              0,
              0,
              0,
              true,
            )
        } else b('gem', xx, 0.18, zz, 0.62, size * 1.79, 0.73, k % 3 ? stone : bud, 0.42 * Math.sin(a))
      }
    }
  }
  for (let j = 0; j < 78; j++) {
    const x = -w + (2 * w * j) / 77,
      y = wall - 0.11 - 0.65 * Math.abs(Math.cos(j * 0.195))
    b('ball', x, y, -h + 0.57, 0.31, 0.31, 0.29, j % 5 ? wood : gold)
    if (j % 5 === 0) {
      b('block', x, y - 0.26, -h + 0.57, 0.022, 0.52, 0.034, gold)
      b('gem', x, y - 0.55, -h + 0.57, 0.22, 0.49, 0.22, j % 2 ? glow : bud, 0, 0, 0, true)
    }
    if (forest) b('ball', x, y + 0.38, -h + 0.54, 0.92, 1.29, 0.79, j % 2 ? '#377467' : '#5c9954')
  }
  if (!home) {
    // The back wall and the combat floor belong to the same local landmark.
    for (const s of [-1, 1]) {
      if (city) {
        for (let j = 0; j < 9; j++) {
          const x = s * (1.1 + 0.89 * j)
          b('block', x, 0.034, 0, 0.57, 0.012, 0.12, glow, 0, 0, 0, true)
          b('block', x, 2.69, -h + 0.38, 0.65, 1.22, 0.11, j % 3 ? tile : bud)
          b('block', x, 2.75, -h + 0.46, 0.42, 0.81, 0.06, sky)
          b('block', x, 3.67, -h + 0.37, 0.89, 0.092, 0.11, glow, 0, 0, 0, true)
        }
        for (let j = 0; j < 22; j++)
          b('block', s * 6.39, 0.039, -5.37 + j * 0.5, 0.88, 0.012, 0.16, gold)
      } else if (fire) {
        for (let j = 0; j < 22; j++) {
          const z = -5.68 + j * 0.53,
            x = s * (6.61 + 0.26 * Math.sin(j * 1.67))
          b(
            'block',
            x,
            0.029,
            z,
            0.13,
            0.023,
            0.78,
            j % 2 ? bud : glow,
            0,
            0.79 * Math.cos(j * 1.67),
            0,
            true,
          )
          b(
            'cone',
            s * (1.13 + 0.32 * j),
            -0.29,
            -h + 0.95,
            0.79,
            1.8 + 1.86 * Math.cos(j * 1.9),
            0.94,
            j % 2 ? bud : glow,
            0,
            0,
            0,
            true,
          )
        }
      } else if (ice) {
        for (let j = 0; j < 24; j++) {
          const l = 1.5 + Math.sin(j * 2.7)
          b(
            'cone',
            s * (0.19 + 0.36 * j),
            wall - l * 0.44,
            -h + 0.95,
            0.49,
            l,
            0.52,
            j % 3 ? stone : glow,
            Math.PI,
          )
          if (j % 3 === 0)
            b('gem', s * (0.19 + 0.36 * j), 0.73, -h + 0.89, 0.72, l * 1.49, 0.68, bud, 0.31 * s)
        }
        for (let j = 0; j < 6; j++)
          b('block', 0, 0.034, 0, 0.055, 0.02, 9.76, glow, 0, (j * tau) / 12, 0, true)
      } else {
        for (let j = 0; j < 66; j++) {
          const x = s * (1.55 + 0.103 * j),
            y = 2.9 + 1.36 * Math.sin(j * 0.133)
          b('ball', x, y, -h + 0.86, 0.41, 0.56, 0.32, j % 2 ? '#357351' : '#77944e', j)
          if (j % 4 === 0) b('ball', x, y, -h + 1.08, 0.34, 0.31, 0.29, j % 8 ? ivory : bud)
          b(
            'ball',
            s * (2 + 6 * Math.abs(Math.cos(j * 2.41))),
            0.027,
            5.6 * Math.sin(j * 4.78),
            0.11,
            0.027,
            0.26,
            j % 2 ? ivory : bud,
            0,
            j,
          )
        }
      }
    }
    for (let j = 0; j < 3; j++)
      b(
        'rim',
        0,
        0.024,
        0,
        8.5 + j * 0.36,
        8.5 + j * 0.36,
        1,
        j === 1 ? gold : glow,
        0,
        0,
        Math.PI / 2,
        true,
      )
    for (let j = 0; j < 16; j++) {
      const a = (tau * j) / 16
      b('gem', 4.43 * Math.sin(a), 0.036, 4.43 * Math.cos(a), 0.27, 0.04, 0.79, gold, 0, a)
      b('gem', 3.89 * Math.sin(a), 0.036, 3.89 * Math.cos(a), 0.19, 0.038, 0.24, bud, 0, a)
    }
    for (let j = 0; j < 96; j++) {
      const x = 27 * Math.sin(j * 2.4),
        z = -10 - 4 * Math.cos(j * 0.74)
      b(
        city ? 'block' : ice ? 'gem' : 'cone',
        x,
        -3,
        z,
        2 + (j % 4),
        12 + (j % 7),
        3,
        j % 2 ? deep : tile,
      )
      if (fire) b('gem', x, j % 6, z + 3, 0.31, 0.73, 0.27, glow, 0, 0, 0, true)
    }
  }
  const group = finish()
  if (!home) {
    const circle = glyph(glow, true)
    circle.scale.setScalar(8.22)
    circle.position.y = 0.029
    circle.material.opacity = 0.4
    group.add(circle)
  }
  return { group, sky, glow, bud }
}
export function monster(realm, boss, ranged) {
  const { add: b, finish } = sculpt(),
    [dark, deep, , stone, glow, bud] = palettes[realm]
  const skin = ranged ? bud : stone,
    corona = boss ? gold : glow
  b('ball', 0, 0.58, 0, 1.13, 1, 0.95, skin)
  b('ball', 0, 0.51, 0.34, 0.87, 0.69, 0.39, ivory)
  b('gem', 0, 1.03, 0.26, 0.25, 0.39, 0.23, corona, 0, 0, 0, true)
  for (const s of [-1, 1]) {
    b('ball', s * 0.179, 0.65, 0.518, 0.113, 0.211, 0.083, dark)
    b('ball', s * 0.161, 0.705, 0.559, 0.037, 0.061, 0.034, ivory)
    b('ball', s * 0.31, 0.532, 0.498, 0.135, 0.068, 0.06, '#f58b93')
    b('ball', s * 0.27, 0.15, 0.08, 0.35, 0.28, 0.42, deep)
    b('ball', s * 0.51, 0.43, 0.03, 0.31, 0.36, 0.34, skin)
    if (realm === 'dardalo') {
      for (let i = 0; i < 3; i++)
        b(
          'ball',
          s * (0.14 + i * 0.16),
          1.16 - i * 0.12,
          0,
          0.29,
          0.62,
          0.35,
          i === 1 ? '#a4d45a' : '#56a747',
          -s * (0.41 + i * 0.39),
        )
      b('ball', s * 0.365, 0.97, 0.22, 0.23, 0.23, 0.23, bud)
    } else if (realm === 'shinoa') {
      b('cone', s * 0.32, 1.13, -0.01, 0.46, 0.71, 0.43, skin, -s * 0.33)
      b('cone', s * 0.33, 1.15, 0.099, 0.27, 0.49, 0.22, '#ef98b9', -s * 0.33)
      b('ball', s * 0.55, 0.52, -0.42, 0.55, 0.93, 0.42, ivory, -s * 0.73)
    } else if (realm === 'krypta') {
      b('cone', s * 0.35, 1, -0.03, 0.36, 0.78, 0.37, gold, -s * 0.37)
      b('gem', s * 0.74, 0.79, -0.15, 0.56, 1.04, 0.24, dark, -s * 0.7)
      b('block', s * 0.18, 0.78, 0.526, 0.28, 0.06, 0.051, deep, s * 0.36)
    } else {
      b('block', s * 0.53, 0.69, 0, 0.26, 0.43, 0.39, deep)
      b('gem', s * 0.67, 0.72, 0, 0.22, 0.51, 0.28, glow)
      b('block', s * 0.16, 1.06, 0, 0.052, 0.39, 0.05, gold, -s * 0.59)
      b('ball', s * 0.28, 1.23, 0, 0.18, 0.18, 0.18, bud)
    }
    if (boss) {
      for (let i = 0; i < 4; i++)
        b(
          'gem',
          s * (0.67 + 0.1 * i),
          0.89 - i * 0.105,
          -0.26,
          0.33,
          1.24,
          0.21,
          i % 2 ? gold : bud,
          -s * (0.31 + i * 0.24),
        )
      b('cone', s * 0.24, 1.43, 0, 0.23, 0.57, 0.24, gold, -s * 0.31)
    }
  }
  if (boss) {
    b('pillar', 0, 1.26, 0, 0.77, 0.15, 0.77, gold)
    b('gem', 0, 1.57, 0, 0.29, 0.55, 0.26, glow)
    b('rim', 0, 1.03, -0.5, 2.09, 2.09, 1, gold)
  }
  const root = finish()
  root.scale.setScalar(boss ? 1.6 : 1.1)
  return root
}
export function furniture(id) {
  const { add: b, finish } = sculpt(),
    { key, set, w, h } = item(id)
  const [, , wood, cloth, trim, accent] = collections[set]
  const width = w * 1.43
  const box = (x, y, z, sx, sy, sz, c) => b('block', x, y, z, sx, sy, sz, c)
  const orb = (x, y, z, size, c) => b('ball', x, y, z, size, size, size, c)
  const legs = () => {
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        b('pillar', s * width * 0.4, 0.29, t * 0.46, 0.14, 0.57, 0.14, wood)
        orb(s * width * 0.4, 0.075, t * 0.46, 0.19, trim)
      }
  }
  const bloom = (x, y, z, r) => {
    for (let i = 0; i < 5; i++)
      orb(x + Math.sin((i * tau) / 5) * r, y + Math.cos((i * tau) / 5) * r, z, r * 1.46, accent)
    orb(x, y, z + 0.039, r * 1.36, trim)
  }
  if (key === 'bed') {
    box(0, 0.26, 0, width, 0.33, 2.98, wood)
    box(0, 0.48, 0, width, 0.29, 2.94, ivory)
    box(0, 0.646, 0.44, width + 0.022, 0.18, 2.02, cloth)
    box(0, 0.72, -0.48, width + 0.03, 0.11, 0.18, trim)
    for (const s of [-1, 1]) {
      b('ball', s * 0.59, 0.72, -0.99, 1.12, 0.41, 0.78, trim)
      for (const t of [-1, 1]) {
        b('pillar', s * 1.32, 1.38, t * 1.38, 0.12, 2.75, 0.12, wood)
        b('gem', s * 1.32, 2.89, t * 1.38, 0.24, 0.44, 0.24, trim)
        b('ball', s * 1.27, 2.38, t * 1.38, 0.39, 0.91, 0.32, cloth)
      }
      box(s * 1.32, 2.7, 0, 0.12, 0.12, 2.86, trim)
      box(0, 2.7, s * 1.38, 2.8, 0.12, 0.12, trim)
    }
    for (let i = -4; i <= 4; i++) b('ball', i * 0.296, 2.65, 1.375, 0.46, 0.43, 0.19, cloth)
    bloom(0, 2.53, 1.51, 0.137)
  } else if (key === 'couch' || key === 'chair') {
    legs()
    box(0, 0.38, 0, width, 0.24, 1.21, wood)
    box(0, 0.542, 0, width, 0.196, 1.16, cloth)
    box(0, 0.85, -0.51, width, 1.16, 0.29, cloth)
    for (let i = 0; i < w * 3; i++) {
      const x = ((i + 0.5) * width) / (w * 3) - width / 2
      b('ball', x, 1.41, -0.51, 0.57, 0.44, 0.33, cloth)
      orb(x, 1.14, -0.347, 0.094, trim)
    }
    for (const s of [-1, 1]) {
      box(s * width * 0.45, 0.74, 0, 0.215, 0.46, 1.2, cloth)
      b('pillar', s * width * 0.45, 0.96, 0, 0.27, 1.26, 0.27, trim, 0, 0, Math.PI / 2)
      if (w === 2) b('block', s * 0.88, 0.91, -0.086, 0.55, 0.55, 0.24, accent, s * 0.21)
    }
  } else if (key === 'lamp') {
    b('pillar', 0, 0.13, 0, 0.67, 0.22, 0.67, wood)
    b('pillar', 0, 0.94, 0, 0.113, 1.75, 0.113, trim)
    b('cone', 0, 2.09, 0, 1.21, 1.19, 1.21, cloth)
    b('pillar', 0, 1.53, 0, 1.21, 0.07, 1.21, trim)
    b('gem', 0, 2.61, 0, 0.31, 0.56, 0.31, accent)
    for (let j = 0; j < 7; j++)
      b('gem', Math.cos(j) * 0.5, 1.416, Math.sin(j) * 0.5, 0.12, 0.27, 0.125, trim, 0, 0, 0, true)
  } else if (key === 'library') {
    box(0, 1.22, -0.47, width, 2.46, 0.14, wood)
    for (const s of [-1, 1]) box(s * 1.36, 1.22, -0.09, 0.14, 2.46, 0.96, wood)
    for (let i = 0; i < 4; i++) {
      box(0, 0.09 + i * 0.75, -0.05, width, 0.135, 0.97, i === 3 ? trim : wood)
      if (i < 3)
        for (let j = 0; j < 11; j++) {
          const y = 0.16 + i * 0.75,
            size = 0.34 + ((i * 7 + j) % 4) * 0.067
          box(
            -1.12 + j * 0.212,
            y + size / 2,
            0.116,
            0.19,
            size,
            0.42,
            [cloth, accent, trim, '#bb5559'][(i + j) % 4],
          )
          box(-1.12 + j * 0.212, y + 0.126, 0.331, 0.17, 0.036, 0.028, gold)
        }
    }
    bloom(0, 2.4, 0.26, 0.16)
  } else if (key === 'plant') {
    b('pillar', 0, 0.26, 0, 0.68, 0.53, 0.68, cloth)
    b('pillar', 0, 0.56, 0, 0.78, 0.112, 0.78, trim)
    for (let i = 0; i < 7; i++) {
      const x = 0.35 * Math.cos(i * 2.4),
        z = 0.33 * Math.sin(i * 2.4)
      b('ball', x, 0.88, z, 0.29, 1.06, 0.32, '#63a866', -x * 1.4)
      b('pillar', x, 1.1, z, 0.036, 0.97, 0.036, wood)
      bloom(x, 1.38 + i * 0.054, z, 0.102)
    }
  } else if (key === 'table' || key === 'vanity') {
    legs()
    box(0, 0.56, 0, width, 0.21, 1.29, wood)
    box(0, 0.71, 0, width + 0.071, 0.096, 1.35, trim)
    if (key === 'vanity') {
      b('pillar', 0, 1.58, -0.52, 1.57, 0.14, 1.57, '#b5e8f8', 0, 0, Math.PI / 2)
      b('rim', 0, 1.58, -0.44, 1.61, 1.61, 2, cloth)
      bloom(0, 2.37, -0.345, 0.14)
    } else {
      box(0, 0.767, 0, 1.14, 0.033, 1.38, cloth)
      orb(0, 1.025, 0, 0.54, accent)
      b('pillar', 0, 1.29, 0, 0.26, 0.073, 0.26, trim)
    }
    for (const s of [-1, 1]) {
      b('pillar', s * 0.93, 0.822, 0, 0.53, 0.052, 0.53, cloth)
      b('pillar', s * 0.93, 0.937, 0, 0.295, 0.21, 0.295, accent)
    }
  } else if (key === 'screen') {
    for (let i = -1; i <= 1; i++) {
      box(i * 0.94, 1.12, 0, 0.926, 2.2, 0.14, wood)
      box(i * 0.94, 1.12, 0, 0.82, 2.01, 0.155, cloth)
      b('rim', i * 0.94, 1.24, 0.103, 0.68, 1.1, 0.97, trim)
      bloom(i * 0.94, 1.24, 0.145, 0.131)
    }
  } else {
    box(0, 0.028, 0, 3, 0.05, 3, cloth)
    box(0, 0.059, 0, 2.84, 0.018, 2.84, trim)
    box(0, 0.076, 0, 2.66, 0.016, 2.66, cloth)
    b('rim', 0, 0.099, 0, 2.53, 2.53, 0.44, trim, 0, 0, Math.PI / 2)
    for (let j = 0; j < 10; j++)
      b(
        'gem',
        0.76 * Math.sin((j * tau) / 10),
        0.1,
        0.76 * Math.cos((j * tau) / 10),
        0.38,
        0.014,
        0.85,
        accent,
        0,
        (j * tau) / 10,
      )
  }
  return finish()
}
