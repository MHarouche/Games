// Garden coordinates share the lawn origin with the office and the orchard bridge.
import * as T from 'three'

const TAU = Math.PI * 2
const { sin, cos, hypot, abs, PI } = Math
const CYL = [
  [0, 0, 0.62],
  [1, 0, 0.72],
  [1, 1, 1],
  [0, 1, 1.08],
]
const VASE = [
  [0, 0, 0.67],
  [0.8, 0, 0.77],
  [1, 0.42, 1],
  [0.74, 0.86, 1],
  [0.83, 1, 1.12],
  [0, 1, 1.05],
]
const JEWEL = [
  [0, 0, 0.61],
  [0.84, 0.14, 0.82],
  [1, 0.72, 1.25],
  [0, 1, 1.7],
]
const IVORY = 0xfff0c8,
  ROSE = 0xf84a80,
  PINK = 0xff8fb2,
  MINT = 0x80d78b,
  GOLD = 0xffb845

export function createGarden({
  forest,
  shape,
  twig,
  leaf,
  bush,
  mushroom,
  plant,
  blossom,
  tree,
  spot,
  riverX,
  halfWidth,
  pathX,
  small,
  blades,
  makeCherry,
  GROUND: g,
  PUFF,
  PEBBLE,
  BUD,
  CAP,
  rand,
  range,
  pick,
  ctx,
}) {
  const oval = (x, y, z, w, h, d, c, tilt = 0, yaw = 0, n = 8) =>
    shape(x, g + y, z, w, h, d, c, PUFF, n, yaw, tilt)
  const disk = (x, y, z, r, h, c, n = 16) => shape(x, g + y, z, r, h, r, c, CYL, n)
  const pole = (x, y, z, u, v, w, r, c, j = r, n = 6) =>
    twig(x, g + y, z, u - x, v - y, w - z, r, j, c, n)
  const shadow = (x, z, w, d) => spot(x, z, w, d, '#24544592')
  const cube = new T.BoxGeometry(1, 1, 1),
    rot = new T.Euler(),
    tmp = new T.Vector3(),
    tint = new T.Color()
  function box(x, y, z, w, h, d, c, rz = 0, ry = 0, rx = 0) {
    const mesh = small.tile(x, z),
      base = mesh.coords.length / 3
    const attr = cube.attributes.position
    tint.set(c)
    rot.set(rx, ry, rz, 'YXZ')
    for (let i = 0; i < attr.count; i++) {
      tmp.fromBufferAttribute(attr, i)
      const s = 1 + 0.31 * tmp.y
      tmp.set(tmp.x * w, tmp.y * h, tmp.z * d).applyEuler(rot)
      mesh.vertex(x + tmp.x, g + y + tmp.y, z + tmp.z, tint, s)
    }
    for (const i of cube.index.array) mesh.indices.push(base + i)
  }
  function flag(points, c) {
    const mesh = blades.tile(points[0][0], points[0][2]),
      base = mesh.coords.length / 3
    tint.set(c)
    for (const [x, y, z] of points) mesh.vertex(x, g + y, z, tint)
    for (let i = 2; i < points.length; i++) mesh.indices.push(base, base + i - 1, base + i)
  }
  function heart(x, y, z, r, c, yaw = 0) {
    const dx = cos(yaw) * r,
      dz = -sin(yaw) * r
    for (const side of [-1, 1]) {
      oval(
        x + side * dx * 0.32,
        y + r * 0.07,
        z + side * dz * 0.32,
        0.56 * r,
        0.92 * r,
        0.35 * r,
        c,
        side * 0.64,
        yaw,
      )
    }
    oval(
      x - 0.46 * dx,
      y + 0.51 * r,
      z - 0.46 * dz + 0.26 * r,
      0.18 * r,
      0.11 * r,
      0.07 * r,
      0xfff2e6,
      0.6,
      yaw,
    )
  }
  function bow(x, y, z, s, col = ROSE, yaw = 0) {
    const dx = s * cos(yaw),
      dz = -s * sin(yaw)
    for (const a of [-1, 1]) {
      oval(
        x + a * dx * 0.54,
        y + 0.1 * s,
        z + a * dz * 0.54,
        0.62 * s,
        0.48 * s,
        0.22 * s,
        col,
        -a * 0.29,
        yaw,
      )
      oval(
        x + a * dx * 0.54,
        y + 0.1 * s,
        z + a * dz * 0.54 + 0.18 * s,
        0.35 * s,
        0.17 * s,
        0.09 * s,
        0xce4c77,
        -a * 0.29,
        yaw,
      )
      box(
        x + a * dx * 0.41,
        y - 0.58 * s,
        z + a * dz * 0.41,
        0.38 * s,
        1.04 * s,
        0.09 * s,
        col,
        a * 0.5,
        yaw,
      )
    }
    oval(x, y, z, 0.32 * s, 0.32 * s, 0.29 * s, GOLD)
  }
  function lamp(x, y, z, r) {
    disk(x, y, z, r, 0.084, 0x904953, 8)
    shape(x, g + y + 0.07, z, 0.92 * r, 1.53 * r, 0.92 * r, 0xffefa1, CYL, 8)
    shape(x, g + y + 1.49 * r + 0.05, z, 1.27 * r, 1.12 * r, 1.27 * r, 0xef7960, CAP, 8)
    for (const a of [-1, 1])
      pole(x + a * r * 0.89, y, z, x + a * r * 0.89, y + 1.53 * r + 0.06, z, 0.022, 0x773d3e)
    oval(x, y + 2.7 * r, z, 0.26 * r, 0.42 * r, 0.26 * r, GOLD)
  }
  function accentFlower(x, y, z, r, c = IVORY, yaw = 0) {
    for (let j = 0; j < 5; j++) {
      const a = (j * TAU) / 5,
        dx = r * 0.59 * sin(a)
      shape(
        x + dx * cos(yaw),
        g + y + 0.59 * r * cos(a),
        z - dx * sin(yaw),
        r * 0.4,
        r * 0.57,
        r * 0.245,
        c,
        BUD,
        6,
        yaw,
        a,
      )
    }
    shape(
      x + 0.16 * r * sin(yaw),
      g + y,
      z + 0.21 * r * cos(yaw),
      0.39 * r,
      0.39 * r,
      0.28 * r,
      GOLD,
      BUD,
      6,
      yaw,
    )
  }
  function spray(x, z, r, color) {
    for (let k = 0; k < 3; k++) {
      const a = (TAU * k) / 3 + x
      blossom(
        x + cos(a) * r * 0.17,
        z + sin(a) * r * 0.18,
        r * range(0.14, 0.38),
        r * range(0.089, 0.155),
        color,
      )
    }
    plant(x, g, z, r * 0.32, 6)
  }

  for (let k = 0; k < 1400; k++) {
    const x = range(-22, 26),
      z = range(7, 33),
      r = range(0.26, 1.69)
    spot(x, z, r, r * 0.63, pick(['#ffea9144', '#1f7c5927', '#ffff9535', '#69964d2e']), -0.46)
  }
  for (let k = 0; k < 3700; k++) {
    const x = range(-17, 21),
      z = range(8, 28),
      r = range(0.023, 0.164)
    ctx.fillStyle = pick(['#2967552e', '#ecffb761', '#fffacb71', '#529d724d'])
    ctx.beginPath()
    ctx.ellipse(x, z, r, r * 0.64, range(-0.8, 0.5), 0, TAU)
    ctx.fill()
  }
  const sites = [
    [-6, 9, 1.69],
    [-5, 16, 1.85],
    [2.5, 17.5, 1.8],
    [13, 10, 1.36],
  ]
  const nearSite = (x, z) => sites.some(([a, b, r]) => hypot(x - a, z - b) < r)
  for (const [x, z] of sites) {
    spot(x, z, 3.4, 3.6, '#fff49877')
    shadow(x, z, 2, 1.54)
  }

  for (const [z, to, drift] of [
    [8.2, -3.95, 0.8],
    [14.35, -3.07, 0.9],
    [11.4, 6.27, 0.52],
    [16.68, 0.97, 0.3],
    [12, 12.89, 0.21],
  ]) {
    const start = to > 10 ? 11 : pathX(z),
      n = Math.ceil(abs(to - start) / 0.71)
    for (let i = 1; i <= n; i++) {
      const f = i / n,
        x = start + (to - start) * f,
        v = z + drift * (f + 0.17 * sin(f * TAU)) + 0.11 * sin(i * 4)
      if (nearSite(x, v) || abs(x - pathX(v)) < 0.85) continue
      const w = range(0.34, 0.49)
      shape(
        x,
        g,
        v,
        w * 0.84,
        0.074,
        w * 1.18,
        pick([0xe8cdaa, 0xf3ddbb, 0xffeac9]),
        PEBBLE,
        9,
        range(-0.4, 0.42),
        0,
        0.12,
      )
      shadow(x, v, w * 1.26, 0.76)
    }
  }
  for (let k = 0; k < 1140; k++) {
    const x = range(-16, 20),
      z = range(9.4, 27)
    if (abs(x - riverX(z)) < halfWidth(z) + 0.1 || nearSite(x, z) || abs(x - pathX(z)) < 0.87) continue
    if (abs(z - 12) < 1.56 && x > 6 && x < 11.5) continue
    if (z > 20 && z < 22.55) continue
    const border = x < -10.4 || x > 15.5 || z > 29.7 || (x > 10.2 && z > 17.6)
    const size = border ? range(0.22, 0.67) : range(0.067, 0.23)
    plant(x, g, z, size, border ? 6 : 4)
    if (k % 11 === 0)
      spray(x, z, border ? 1.1 : 0.75, pick([0xffe66a, 0xfff8ed, 0xffbdd0, 0xff92ab, 0xb99ffc]))
  }
  for (let z = 5.2; z < 32; z += 1.42) {
    bush(range(-12.1, -11.65), z, range(0.71, 1.01))
    bush(range(16.97, 17.6), z, range(0.84, 1.16))
    if (z > 18) bush(range(11.28, 15.7), z + 0.31, range(0.62, 0.86))
  }
  for (let x = -15; x < 19; x += 1.54) {
    if (abs(x - 8.7) > 2.17) bush(x, range(30.8, 31.78), range(0.59, 0.83))
  }

  for (let i = 0; i < 490; i++) {
    const x = range(-30, 33),
      z = range(-13, 36)
    if ((x > -16 && x < 19 && z < 31.2) || abs(x - riverX(z)) < 2.24) continue
    const fade = Math.max((z - 21) / 6, (-x - 15) / 5, (x - 18) / 5)
    const r = range(0.87, 2.4) * T.MathUtils.clamp(fade, 0.34, 1)
    shape(
      x,
      g + 0.25 * r,
      z,
      r,
      0.89 * r,
      r,
      pick([0x32886e, 0x309c81, 0x49a666, 0x78b963, 0x80be74]),
      PUFF,
      7,
      z,
      0,
      0.14,
    )
    shadow(x, z, r * 1.68, r * 1.63)
  }
  for (let k = 0; k < 37; k++) {
    const z = range(5.93, 25),
      x = riverX(z) + (k % 2 ? 1 : -1) * halfWidth(z) * 1.11
    if (abs(z - 12) > 1.61) spray(x, z, 1.1, pick([0xfff3bc, 0xfea9e4, 0xf193b5]))
  }
  for (let k = 0; k < 41; k++) {
    const x = range(-10.1, 6.1),
      z = k % 2 ? range(19.6, 20.9) : range(5.46, 6.11)
    if (abs(x - pathX(z)) > 1.24) spray(x, z, 0.88, pick([0xff95bb, 0xfcb562, 0xe3c7ff, 0xffefbd]))
  }

  for (const [x, z, count, angle] of [
    [-10.68, 10.55, 4, -PI / 2],
    [-10.68, 17.97, 2, -PI / 2],
    [-8.96, 20.62, 4, 0],
    [0.4, 20.62, 4, 0],
    [11.55, 17.64, 3, 0],
    [15.7, 12.46, 3, -PI / 2],
  ]) {
    const u = cos(angle),
      v = -sin(angle)
    for (let i = 0; i <= count; i++) {
      const xx = x + i * u * 1.21,
        zz = z + i * v * 1.21
      disk(xx, 0.007, zz, 0.103, 0.575, 0xb0775e, 7)
      oval(xx, 0.56, zz, 0.119, 0.082, 0.113, 0xe49c72)
      if (i === 0 || i === count) lamp(xx, 0.612, zz, 0.159)
      if (i < count)
        for (const y of [0.211, 0.44]) {
          box(xx + u * 0.605, y, zz + v * 0.605, 1.24, 0.13, 0.072, 0xe79d6e, 0, angle)
        }
      spray(xx + 0.23, zz - 0.06, 0.97, i % 2 ? IVORY : PINK)
    }
  }

  const bridgeY = (x) => 0.52 * sin((PI * (x - 6.6)) / 4.4)
  const plank = 4.4 / 16
  for (let i = 0; i < 16; i++) {
    const x = 6.6 + (i + 0.5) * plank
    box(
      x,
      bridgeY(x) - 0.068,
      12,
      plank + 0.009,
      0.138,
      2.61 + range(-0.05, 0.05),
      [0xde9262, 0xf1ae74, 0xe59e6b][i % 3],
      0.356 * cos((PI * (x - 6.6)) / 4.4),
    )
    for (const side of [-1, 1]) {
      disk(x, bridgeY(x) + 0.009, 12 + side * 1.03, 0.031, 0.012, 0x8c5345, 6)
    }
  }
  for (const side of [-1, 1]) {
    const z = 12 + 1.21 * side
    for (let i = 0; i < 5; i++) {
      const x = 6.6 + i * 1.1,
        y = bridgeY(x),
        h = i === 0 || i === 4 ? 0.99 : 0.78
      disk(x, -0.056, z, 0.11, y + h + 0.06, 0x98534a, 8)
      disk(x, y + h - 0.077, z, 0.137, 0.081, GOLD, 8)
      if (i === 0 || i === 4) {
        lamp(x, y + h, z, 0.19)
        bow(x, y + 0.72, z + 0.115, 0.23, 0xff789a)
        shadow(x, z, 0.34, 0.39)
        plant(x, g, z + side * 0.17, 0.45)
      } else oval(x, y + h + 0.03, z, 0.125, 0.164, 0.125, 0xd88f5a)
      if (i === 4) continue
      const next = bridgeY(x + 1.1) + (i === 3 ? 0.99 : 0.78)
      let prev = y + h
      for (let j = 1; j <= 6; j++) {
        const f = j / 6,
          xx = x + 1.1 * f,
          yy = (1 - f) * (y + h) + f * next - 0.13 * sin(PI * f)
        pole(xx - 1.1 / 6, prev - 0.12, z, xx, yy - 0.12, z, 0.036, 0xffd184)
        if (j % 2) leaf(xx, g + yy - 0.136, z, -PI / 2 + j, 0.16, -0.16, 0.082, MINT)
        prev = yy
      }
    }
  }

  for (let i = 0; i < 70; i++) {
    const x = -16 + i * 0.354,
      z = 21.27 + 0.064 * sin(x * 1.5)
    for (const [dz, w, c] of [
      [0, 2.26, 0x72dac9],
      [0, 1.78, 0x4ecad1],
      [0.01, 1.26, 0x33b9ce],
    ]) {
      box(x, 0.012 + (2.4 - w) * 0.008, z + dz, 0.364, 0.023, w, c)
    }
    if (abs(x + 2.48) < 1.43) continue
    for (const sign of [-1, 1]) {
      const r = range(0.081, 0.218)
      oval(x, 0.037, z + 1.15 * sign, r, 0.152, r * 0.92, pick([0x82aa94, 0x8ac577, 0xb2b498, 0xcdccb5]))
      if (i % 4 === 2) plant(x, g, z + 1.199 * sign, 0.356)
    }
    if (i % 3 === 2) oval(x, 0.041, z + sin(x * 2) * 0.586, 0.22, 0.011, 0.028, 0xd3ffff)
  }
  for (let j = 0; j < 10; j++)
    box(-2.48, 0.029, 19.963 + 0.291 * j, 2.68, 0.087, 0.275, j % 2 ? 0xe9985b : 0xf8c079)
  for (let s of [-1, 1]) {
    for (let z of [19.954, 22.63]) {
      disk(-2.48 + 1.261 * s, 0.012, z, 0.123, 0.62, 0x9f5847, 8)
      lamp(-2.48 + 1.261 * s, 0.607, z, 0.164)
    }
    for (let j = 0; j < 9; j++) {
      const cord = (i) => [-2.48 + 1.25 * s, 0.583 - 0.212 * sin((PI * i) / 9), 19.954 + i * 0.297]
      pole(...cord(j), ...cord(j + 1), 0.036, 0xffbf68)
    }
  }
  for (let i = 0; i < 100; i++) {
    const x = range(-10, 6.5),
      z = range(22.75, 29.91)
    if (hypot(x - 1.48, z - 25.58) > 3.49)
      spray(x, z, range(0.42, 0.91), pick([0xff83aa, 0xffce5e, 0xefbbff, 0xfff8d6]))
  }

  spot(1.48, 25.58, 4.51, 4.18, '#e7f88bc9')
  for (let i = 0; i < 52; i++) {
    const a = (TAU * i) / 52,
      x = 1.48 + 3.55 * sin(a),
      z = 25.58 + 3.51 * cos(a)
    oval(x, 0.025, z, 0.215, 0.058, 0.125, i % 3 ? 0xe8d9b6 : 0xa3d398, 0, a)
    if (i % 13 === 6 || i % 13 === 7) {
      shape(x, g + 0.035, z, 0.168, 0.561, 0.17, i % 2 ? 0x9be8ff : 0xeaadfd, JEWEL, 6)
      spray(x, z, 0.85, IVORY)
    }
  }
  function orchard(x, z) {
    const bark = 0x945340
    spot(x, z, 4.24, 3.21, '#143530ac')
    shape(
      x,
      g,
      z,
      1.05,
      5.4,
      0.943,
      bark,
      [
        [1.43, 0, 0.64],
        [0.92, 0.19, 0.85],
        [0.74, 0.43, 0.91],
        [0.96, 0.68, 1.1],
        [0.4, 1, 1],
      ],
      14,
      0,
      0.07,
      0.097,
    )
    for (let i = 0; i < 12; i++) {
      const a = (TAU * i) / 12,
        dx = sin(a),
        dz = cos(a)
      const u = x + dx * 2.51,
        v = z + dz * 2.03,
        h = 4.3 + sin(i * 4) * 0.53
      pole(x + 0.42 * dx, 1.62, z + 0.42 * dz, x + 1.64 * dx, 0.03, z + 1.59 * dz, 0.49, bark, 0.152)
      pole(x, 1.91, z, x + 1.51 * dx, 3.09, z + 1.21 * dz, 0.41, bark, 0.284)
      pole(x + 1.51 * dx, 3.09, z + 1.21 * dz, u, h, v, 0.292, 0xba7246, 0.176)
      for (let k = 0; k < 5; k++) {
        const b = (TAU * k) / 5,
          cx = u + cos(b) * 0.9,
          cz = v + sin(b) * 0.74
        const c = pick([0x6bc685, 0x89d066, 0x51b18a, 0xacd962, 0x4caa72])
        shape(cx, g + h + 0.21 * sin(4 * k), cz, 0.971, 0.894, 0.94, c, PUFF, 9, k, 0, 0.12)
        if (k % 2) accentFlower(cx, h + 0.19, cz + 0.781, 0.176, IVORY)
      }
      shape(
        x + 1.41 * dx,
        g + 5.34 + sin(i * 2) * 0.25,
        z + dz * 1.03,
        1.74,
        1.37,
        1.57,
        i % 2 ? 0x99d963 : 0x82cf80,
        PUFF,
        11,
        a,
        0,
        0.12,
      )
      if (i % 2 === 0) spray(x + dx * 1.3, z + dz * 1.23, 1.45, PINK)
      for (let j = 0; j < 3; j++) {
        const n = (i + j) % 3,
          px = u + 0.51 * (j - 1),
          pz = v + dz * 0.89 + 0.28 * sin(j * 4),
          py = h - 1.19 + sin(a * 3 + j) * 0.43
        pole(px, h - 0.02, pz, px, py, pz, 0.023, 0xc69842)
        oval(px, py, pz, 0.239, 0.267, 0.237, [0xff365c, 0x9ad942, 0xa95dff][n])
        if (n === 1) oval(px, py + 0.166, pz, 0.15, 0.194, 0.162, 0xc4ea4d)
        oval(px - 0.081, py + 0.088, pz + 0.207, 0.053, 0.073, 0.033, IVORY)
        leaf(px, g + py + 0.241, pz, 0.574, 0.333, 0.126, 0.109, 0x2e996e)
      }
    }
    shape(x, g + 6, z, 2.251, 1.524, 2.17, 0xb7df57, PUFF, 13, 0, 0, 0.119)
    for (let n = 0; n < 26; n++) {
      const a = n * 0.325
      oval(
        x + 0.97 * cos(a),
        0.459 + n * 0.106,
        z + sin(a) * 0.91,
        0.126,
        0.08,
        0.13,
        n % 3 ? 0x55b14e : 0xffd25b,
      )
    }
    heart(x, 1.995, z + 0.902, 0.402, GOLD)
    heart(x, 2.021, z + 1.062, 0.276, ROSE)
    for (let i of [-1, 1]) lamp(x + i * 1.071, 0.27, z + 0.881, 0.273)
  }
  makeCherry(() => orchard(-5.8, 24.25))

  function toad(x, z, r, col) {
    mushroom(x, z, r, col)
    for (const j of [-1, 1]) {
      oval(x + 0.253 * r * j, 1.413 * r, z + 0.768 * r, 0.064 * r, 0.099 * r, 0.05 * r, 0x622b4c)
      oval(
        x + 0.253 * r * j - 0.016 * r,
        1.445 * r,
        z + 0.813 * r,
        0.021 * r,
        0.023 * r,
        0.018 * r,
        IVORY,
      )
      oval(
        x + 0.384 * r * j,
        1.332 * r,
        z + 0.744 * r,
        0.097 * r,
        0.049 * r,
        0.051 * r,
        0xffb59b,
        0,
        j * 0.33,
      )
      pole(x + j * 0.088 * r, 1.362 * r, z + 0.866 * r, x, 1.304 * r, z + 0.897 * r, 0.023 * r, 0x872f51)
    }
  }
  for (let j = 0; j < 14; j++) {
    const a = (j * TAU) / 14
    spray(
      -6 + cos(a) * 1.31,
      9 + sin(a) * 1.18,
      j > 6 ? 1.84 : 0.93,
      pick([0xffee91, 0xffd9eb, 0xdcb8fa]),
    )
  }
  toad(-6.24, 8.73, 1.06, 0xf74969)
  toad(-5.25, 9.16, 0.69, 0xa579f6)
  toad(-6.91, 9.48, 0.51, 0xff9277)
  bow(-5.57, 1.58, 9.17, 0.32, 0xffae40, 0.43)
  for (let i = 0; i < 6; i++) {
    const a = i * 0.91 + 0.35
    mushroom(-6 + cos(a) * 1.22, 9 + sin(a) * 0.94, range(0.147, 0.27), i % 2 ? 0xde75d5 : 0xfd5365)
  }

  function picnic(x, z) {
    const colors = [0xfffaf0, 0xffb8b1, 0xf16782]
    for (let i = -5; i <= 5; i++)
      for (let j = -4; j <= 4; j++) {
        if (abs(i) === 5 && abs(j) === 4) continue
        box(x + i * 0.282, 0.024, z + j * 0.282, 0.282, 0.03, 0.282, colors[abs(i % 2) + abs(j % 2)])
        if (abs(i) === 5 || abs(j) === 4)
          oval(x + i * 0.29, 0.021, z + j * 0.295, 0.194, 0.019, 0.194, IVORY, 0, 0, 7)
      }
    for (const a of [-1, 1]) {
      const u = x + a * 1.29
      pole(u, 0, z - 1, u, 1.49, z - 1, 0.047, 0xa2654c)
      bow(u, 1.43, z - 0.943, 0.212, 0xf67a9a)
      heart(u, 1.69, z - 1, 0.147, ROSE)
      spray(u, z - 1, 1.31, IVORY)
    }
    for (let j = 0; j < 8; j++) {
      const u = x - 1.29 + j * 0.3225,
        v = u + 0.3225
      const a = 1.43 - 0.31 * sin((PI * j) / 8),
        b = 1.43 - 0.31 * sin((PI * (j + 1)) / 8)
      pole(u, a, z - 1, v, b, z - 1, 0.017, 0xb8785c)
      flag(
        [
          [u + 0.02, a, z - 1],
          [v - 0.02, b, z - 1],
          [(u + v) / 2, (a + b) / 2 - 0.31, z - 0.974],
        ],
        [0xef789c, 0xffc561, 0x5cccbd, 0xb883ed][j % 4],
      )
    }
    const bx = x - 0.69,
      bz = z - 0.33
    shape(
      bx,
      g + 0.055,
      bz,
      0.47,
      0.485,
      0.39,
      0xc3794b,
      [
        [0.72, 0, 0.74],
        [1, 0.94, 1],
        [0.89, 1, 0.95],
        [0, 1, 0.65],
      ],
      12,
    )
    for (let j = 0; j < 4; j++) {
      const s = 0.811 + j * 0.067
      shape(bx, g + 0.134 + j * 0.127, bz, 0.484 * s, 0.046, 0.405 * s, 0xebae57, CYL, 12)
    }
    for (let j = 0; j < 10; j++) {
      const a = (j * PI) / 10,
        b = a + PI / 10
      pole(
        bx + 0.432 * cos(a),
        0.542 + 0.62 * sin(a),
        bz,
        bx + 0.432 * cos(b),
        0.542 + 0.62 * sin(b),
        bz,
        0.047,
        0xc38146,
      )
    }
    for (let j = 0; j < 7; j++) {
      const a = (TAU * j) / 6,
        r = j < 6 ? 0.254 : 0,
        u = bx + r * cos(a),
        v = bz + r * sin(a),
        y = j < 6 ? 0.579 : 0.69
      oval(u, y, v, 0.155, 0.147, 0.15, [0xf73e53, 0xffac34, 0xb1dc53][j % 3])
      leaf(u, g + y + 0.131, v, a, 0.12, 0.104, 0.064, 0x53a765)
    }
    bow(bx, 0.48, bz + 0.405, 0.188, ROSE)
    const cx = x + 0.27,
      cz = z + 0.325
    disk(cx, 0.052, cz, 0.41, 0.064, IVORY)
    disk(cx, 0.1, cz, 0.31, 0.24, 0xffb875)
    disk(cx, 0.193, cz, 0.311, 0.05, 0xec607e)
    disk(cx, 0.334, cz, 0.327, 0.071, 0xfff9e4)
    for (let j = 0; j < 6; j++) {
      const a = (j * TAU) / 6,
        u = cx + cos(a) * 0.224,
        v = cz + sin(a) * 0.224
      oval(u, 0.436, v, 0.077, 0.08, 0.078, 0xfff6f4)
    }
    oval(cx, 0.47, cz, 0.11, 0.13, 0.11, 0xf1425e)
    leaf(cx, g + 0.581, cz, 0.63, 0.13, 0.083, 0.056, 0x79c549)
    for (const a of [-1, 1]) {
      const u = x + 0.04 + a * 0.76,
        v = z + 0.528
      disk(u, 0.052, v, 0.23, 0.044, 0x79c5a6)
      disk(u, 0.1, v, 0.135, 0.19, IVORY)
      disk(u, 0.296, v, 0.111, 0.012, 0xbf7253)
      oval(u + 0.142, 0.197, v, 0.075, 0.078, 0.045, IVORY)
    }
    const u = x + 0.84,
      v = z - 0.49
    shape(u, g + 0.052, v, 0.244, 0.42, 0.244, 0x6dbabe, VASE, 10)
    for (let j = -2; j <= 2; j++) {
      const h = 0.94 - abs(j) * 0.123
      pole(u, 0.43, v, u + j * 0.139, h, v, 0.014, 0x429570)
      accentFlower(u + j * 0.139, h, v, 0.134, [PINK, IVORY, GOLD][abs(j)])
    }
    for (const a of [-1, 1]) {
      oval(x + a * 1.181, 0.136, z + 0.17, 0.363, 0.119, 0.356, a > 0 ? 0xffad59 : 0xee6b93)
      accentFlower(x + a * 1.181, 0.141, z + 0.368, 0.141)
    }
  }
  picnic(-5, 16)

  const droplets = []
  function fountain(x, z) {
    disk(x, 0.02, z, 1.47, 0.23, 0xc196b3, 28)
    disk(x, 0.19, z, 1.39, 0.32, 0xeacbcd, 28)
    disk(x, 0.24, z, 1.397, 0.06, 0xffbf59, 28)
    disk(x, 0.44, z, 1.45, 0.112, IVORY, 30)
    disk(x, 0.55, z, 1.285, 0.028, 0x48d3e2, 32)
    disk(x, 0.58, z, 0.481, 0.143, 0xfdf1d2)
    shape(x, g + 0.67, z, 0.324, 0.65, 0.324, 0xdd9bbd, VASE, 12)
    disk(x, 1.28, z, 0.659, 0.145, 0xffd6c9)
    disk(x, 1.347, z, 0.68, 0.087, GOLD)
    disk(x, 1.438, z, 0.614, 0.03, 0x79eee5)
    for (let i = 0; i < 12; i++) {
      const a = (TAU * i) / 12,
        u = sin(a),
        v = cos(a)
      oval(x + u * 1.37, 0.498, z + v * 1.37, 0.164, 0.116, 0.118, i % 2 ? 0xffcda9 : 0xffabd2, 0, a)
      if (i % 2) continue
      const at = (q) => [
        x + u * (0.53 + 0.56 * q),
        1.46 + 0.78 * q - 1.676 * q * q,
        z + v * (0.53 + 0.56 * q),
      ]
      for (let j = 0; j < 9; j++) {
        pole(...at(j / 9), ...at((j + 1) / 9), 0.034, 0x83e1ff, 0.038, 5)
      }
      droplets.push(at)
      for (let j = -1; j <= 1; j++) {
        const [xx, yy, zz] = at(0.99)
        oval(xx + 0.11 * j, 0.607, zz, 0.088, 0.063, 0.066, 0xc7faff, 0, a)
      }
    }
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6
      shape(
        x + 0.246 * sin(a),
        g + 1.49,
        z + 0.25 * cos(a),
        0.141,
        0.476,
        0.15,
        i % 2 ? 0xba98fc : 0x55dcf1,
        JEWEL,
        6,
        a - PI / 2,
        0.53,
      )
    }
    shape(x, g + 1.48, z, 0.326, 1.06, 0.326, 0xd58af6, JEWEL, 6)
    for (const j of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        oval(
          x + j * (0.438 + 0.049 * k),
          2.45 - k * 0.176,
          z,
          0.166,
          0.482 - k * 0.037,
          0.087,
          0xfff3e6,
          j * (0.83 + k * 0.21),
        )
      }
    }
    heart(x, 2.64, z, 0.445, 0xea569b)
    heart(x, 2.66, z + 0.157, 0.27, 0xffabc7)
    for (let i = 0; i < 10; i++) {
      const a = (TAU * i) / 10
      if (i % 3) spray(x + 1.43 * cos(a), z + 1.43 * sin(a), 1.14, i % 2 ? PINK : IVORY)
    }
  }
  fountain(2.5, 17.5)

  function cherry(x, z) {
    const bark = 0x9c5d59
    shadow(x, z, 3.35, 2.97)
    shape(
      x,
      g,
      z,
      0.824,
      4.81,
      0.791,
      bark,
      [
        [1.5, 0, 0.71],
        [1.04, 0.13, 0.82],
        [0.789, 0.42, 0.84],
        [0.94, 0.72, 1],
        [0.48, 1, 0.98],
      ],
      11,
      0.12,
      0.023,
      0.07,
    )
    const colors = [0xeb76a4, 0xff9fbe, 0xf78aac, 0xffc3cf, 0xffabcf]
    for (let j = 0; j < 9; j++) {
      const a = (TAU * j) / 9,
        u = sin(a),
        v = cos(a)
      const h = range(3.81, 4.95),
        dx = u * range(1.62, 2.37),
        dz = v * range(1.26, 1.83)
      pole(x + 0.36 * u, 1.22, z + 0.36 * v, x + 1.15 * u, 0.037, z + 1.15 * v, 0.364, bark, 0.187)
      pole(x, 1.98, z, x + dx * 0.76, h * 0.69, z + dz * 0.76, 0.342, bark, 0.215)
      pole(x + dx * 0.75, h * 0.69 - 0.086, z + dz * 0.75, x + dx, h, z + dz, 0.244, bark, 0.122)
      const bx = x + dx,
        bz = z + dz,
        r = range(1.16, 1.5)
      shape(bx, g + h, bz, r, r * 0.81, r, pick(colors), PUFF, 9, j, 0, 0.108)
      for (let k = 0; k < 6; k++) {
        const b = (k * TAU) / 6,
          cx = bx + cos(b) * r * 0.88,
          cz = bz + sin(b) * r * 0.85
        const s = r * range(0.33, 0.58),
          y = h + range(-0.46, 0.48)
        shape(cx, g + y, cz, s, s * 0.96, s, pick(colors), PUFF, 8, b, 0, 0.136)
        if (k < 3)
          accentFlower(cx, y - 0.21, cz + 0.77 * s, 0.211, k === 0 ? 0xfff0dd : 0xffbdd7, b - 0.6)
      }
      const sx = x + dx * 1.06,
        sz = z + dz * 1.18,
        low = h - range(1.82, 2.57)
      pole(sx, h, sz, sx, low, sz, 0.026, 0xffd875)
      heart(sx, low, sz, 0.23, j % 2 ? 0xfa4e86 : 0xffb25b, j * 0.26 - 0.3)
      bow(sx, low + 0.253, sz, 0.152, j % 2 ? 0xff98b9 : 0xfff0cc)
      for (let k = 0; k < 2; k++) oval(sx, low + 0.62 + k * 0.373, sz, 0.077, 0.112, 0.077, IVORY)
      if (j) spray(x + u * 1.09, z + v * 1.05, 1.47, j % 2 ? PINK : IVORY)
    }
    for (let j = 0; j < 7; j++) {
      const a = (TAU * j) / 7
      shape(
        x + cos(a) * 1.12,
        g + 5.27 + sin(a) * 0.21,
        z + sin(a) * 1.03,
        1.59,
        1.31,
        1.48,
        j % 2 ? 0xffced5 : 0xffabc6,
        PUFF,
        9,
        a,
        0,
        0.14,
      )
    }
    shape(x, g + 5.92, z, 1.68, 1.32, 1.59, 0xffc0d7, PUFF, 11, 0, 0, 0.119)

    for (const sign of [-1, 1]) {
      const at = (f) => [
        x + sign * 2.32 * f,
        3.27 + 0.43 * f - 0.55 * sin(f * PI),
        z + 2.44 - 0.85 * f * f,
      ]
      for (let j = 0; j < 12; j++) {
        const p = at(j / 12),
          q = at((j + 1) / 12)
        pole(...p, ...q, 0.022, 0xffdb8d)
        if (j % 3 === 1) accentFlower(...p, 0.146, j % 2 ? IVORY : PINK, sign * j * 0.054)
        else oval(...p, 0.058, 0.073, 0.059, 0xfffca3)
      }
      const [u, h, v] = at(0.86)
      bow(u, h, v, 0.31, 0xfc5988, sign * 0.47)
      for (let j = 0; j < 11; j++) {
        const f = j * 0.1,
          b = sign * (0.18 + sin(f * TAU) * 0.072)
        const a = sign * (0.18 + sin((f + 0.1) * TAU) * 0.072)
        flag(
          [
            [u + b - 0.061, h - f, v],
            [u + b + 0.061, h - f, v],
            [u + a + 0.061, h - f - 0.1, v + 0.018],
            [u + a - 0.061, h - f - 0.1, v + 0.018],
          ],
          0xfc6791,
        )
      }
    }
    bow(x, 3.28, z + 2.47, 0.337, 0xffb34e)
    const dz = z + 0.89
    oval(x, 0.84, dz, 0.581, 0.598, 0.122, 0x693d4f)
    box(x, 0.404, dz, 1.16, 0.852, 0.21, 0x693d4f)
    for (let j = -3; j <= 3; j++) {
      const h = 0.792 + Math.sqrt(0.243 - (j * 0.124) ** 2)
      box(x + j * 0.128, h * 0.5, dz + 0.122, 0.121, h, 0.068, j % 2 ? 0xd28b68 : 0xef9f6a)
    }
    for (let j = 0; j <= 10; j++) {
      const a = (j * PI) / 10
      oval(
        x + 0.531 * cos(a),
        0.818 + 0.531 * sin(a),
        dz + 0.124,
        0.12,
        0.118,
        0.114,
        j % 2 ? 0xffcdc4 : IVORY,
      )
    }
    heart(x, 0.896, dz + 0.187, 0.223, ROSE)
    oval(x + 0.321, 0.476, dz + 0.193, 0.078, 0.078, 0.074, GOLD)
    lamp(x - 0.79, 0.45, z + 0.65, 0.202)
    lamp(x + 0.79, 0.45, z + 0.65, 0.202)
    for (const a of [-1, 1]) disk(x + a * 0.79, 0, z + 0.65, 0.166, 0.452, 0x814551, 8)
    for (let j = 0; j < 151; j++) {
      const a = range(0, TAU),
        r = range(1, 3.83)
      const xx = x + r * cos(a),
        zz = z + r * 0.83 * sin(a)
      if (xx < 10.46) continue
      ctx.fillStyle = pick(['#ffd1dc', '#e7899f', '#ffebd9'])
      ctx.beginPath()
      ctx.ellipse(xx, zz, 0.089, 0.054, a, 0, TAU)
      ctx.fill()
    }
  }
  makeCherry(() => cherry(13, 10))
  cube.dispose()

  for (const [x, z, h, r, pink] of [
    [-13.45, 10.46, 5.9, 1.13, true],
    [-12.84, 15.85, 5.73, 0.91],
    [-13.89, 20.3, 5.35, 0.82, true],
    [18.68, 11.91, 5.68, 1.02],
    [18.95, 17.91, 5.62, 0.88, true],
    [12.21, 4.6, 5.24, 0.81, true],
  ]) {
    tree(x, z, h, r, true, pink)
  }
  for (let i = 0; i < 8; i++) {
    tree(-18.8 + range(-1, 1), 3.83 * i, range(4.7, 7.46), range(0.78, 1.13), true)
    tree(23.9 + range(-1, 1), 3.83 * i, range(4.7, 7.46), range(0.78, 1.13), true)
  }
  for (let i = 0; i < 11; i++)
    tree(
      -19.84 + i * 3.96,
      range(33.8, 36.7),
      range(4.5, 6.25),
      range(0.61, 1.16),
      true,
      i === 3 || i === 8,
    )

  const dummy = new T.Object3D()
  const obj = (geo, color, n) => {
    const m = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color }), n)
    m.frustumCulled = false
    forest.add(m)
    return m
  }
  const splashes = obj(new T.SphereGeometry(0.058, 6, 4), 0xebffff, droplets.length * 3)
  const petals = obj(new T.SphereGeometry(0.069, 5, 3), 0xffc8d9, 42)
  const petalLoc = Array.from({ length: petals.count }, () => [
    range(10.8, 15.71),
    range(8.5, 12.7),
    rand(),
    range(0.108, 0.235),
  ])

  const school = [
    [14.57, 0],
    [14.67, 0.48],
    [15.42, 0.76],
    [9.82, 0.11],
    [9.14, 0.42],
    [4.67, 0.21],
    [3.94, 0.55],
    [18.91, 0.73],
  ]
  const koi = obj(new T.SphereGeometry(1, 8, 5), 0xffffff, school.length * 7)
  school.forEach((_, i) => {
    const color = [0xffac36, 0xf57053, 0xffdf67][i % 3]
    for (const [j, c] of [color, 0xffebc4, 0xffb96f, 0xffb96f, 0x653742, 0x653742, color].entries()) {
      koi.setColorAt(7 * i + j, tint.set(c))
    }
  })
  function swim(t, [z0, phase], i) {
    const a = t * (0.62 + 0.11 * (i % 3)) + TAU * phase
    const z = z0 + 0.53 * sin(a),
      x = riverX(z) + 0.58 * cos(a)
    const yaw = Math.atan2(-0.58 * sin(a), 0.53 * cos(a)),
      u = cos(yaw),
      v = sin(yaw)
    const piece = (n, dx, dz, w, d, y, theta = 0) => {
      dummy.position.set(x + u * dx + v * dz, g + y, z + u * dz - v * dx)
      dummy.rotation.set(0, yaw + theta, 0)
      dummy.scale.set(w, 0.036, d)
      dummy.updateMatrix()
      koi.setMatrixAt(i * 7 + n, dummy.matrix)
    }
    const flick = sin(9 * t + phase) * 0.41
    piece(0, 0, 0, 0.097, 0.219, 0.062)
    piece(1, 0, 0.032, 0.092, 0.059, 0.074)
    piece(2, -0.036 - 0.06 * flick, -0.225, 0.042, 0.088, 0.061, 0.59 + flick)
    piece(3, 0.036 - 0.06 * flick, -0.225, 0.042, 0.088, 0.061, -0.59 + flick)
    piece(4, -0.055, 0.131, 0.017, 0.017, 0.079)
    piece(5, 0.055, 0.131, 0.017, 0.017, 0.079)
    piece(6, 0, -0.133, 0.121, 0.027, 0.054, 0.08)
  }
  const sparkPos = []
  for (const [x, z, h] of [
    [-6, 9, 2.42],
    [2.5, 17.5, 3.27],
    [13, 10, 3.86],
  ]) {
    for (let i = 0; i < 12; i++)
      sparkPos.push([x + range(-1.56, 1.56), z + range(-1.04, 1.24), range(1.07, h), rand() * TAU])
  }
  const stars = obj(new T.OctahedronGeometry(1), 0xfffbac, sparkPos.length * 2)
  function update(t) {
    school.forEach((fish, i) => swim(t, fish, i))
    koi.instanceMatrix.needsUpdate = true
    sparkPos.forEach(([x, z, y, p], i) => {
      const s = Math.max(0, sin(p + t * 1.81))
      dummy.position.set(x + 0.12 * cos(p + t), g + y + sin(t + p) * 0.157, z)
      for (let j = 0; j < 2; j++) {
        dummy.rotation.set(0, 0, j * PI * 0.5)
        dummy.scale.set(0.03 * s, (j ? 0.076 : 0.144) * s, 0.033 * s)
        dummy.updateMatrix()
        stars.setMatrixAt(i * 2 + j, dummy.matrix)
      }
    })
    stars.instanceMatrix.needsUpdate = true
    droplets.forEach((at, k) => {
      for (let i = 0; i < 3; i++) {
        const [x, y, z] = at((t * 0.85 + i / 3 + k * 0.072) % 1)
        dummy.position.set(x, g + y, z)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.setScalar(1)
        dummy.updateMatrix()
        splashes.setMatrixAt(k * 3 + i, dummy.matrix)
      }
    })
    splashes.instanceMatrix.needsUpdate = true
    petalLoc.forEach(([x, z, p, s], i) => {
      const f = (p + t * s) % 1,
        a = t + i * 17
      dummy.position.set(x + 0.443 * sin(a), g + 3.96 * (1 - f), z + 0.31 * sin(a * 1.3))
      dummy.rotation.set(a, cos(a), a * 0.48)
      dummy.scale.set(1, 0.35, 1.53).multiplyScalar(Math.min(1, 8 * (1 - f), 10 * f))
      dummy.updateMatrix()
      petals.setMatrixAt(i, dummy.matrix)
    })
    petals.instanceMatrix.needsUpdate = true
  }
  return { update }
}
