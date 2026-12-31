import { pt } from './locales/pt-BR.js'
// The renderer culls groups of trees and fades canopies that cover the active path.
import * as THREE from 'three'
import { createGarden } from './garden.js'

const TAU = 2 * Math.PI
const GROUND = -0.42
const PEBBLE = [
  [0, -1, 0.54],
  [0.8, -0.65, 0.76],
  [1, 0.14, 0.96],
  [0.83, 0.69, 1],
  [0.52, 0.96, 1.08],
  [0, 1, 1.09],
]
const PUFF = [
  [0, -1, 0.51],
  [0.74, -0.7, 0.63],
  [1, 0, 0.89],
  [0.81, 0.62, 1.03],
  [0.47, 0.91, 1.12],
  [0, 1, 1.16],
]
const BUD = [
  [0, -1, 0.67],
  [0.88, -0.36, 0.86],
  [0.92, 0.42, 1],
  [0, 1, 1.2],
]
const PETAL = [
  [1, 0, 0.95],
  [0, 1, 1.16],
]
const CAP = [
  [0, 0, 0.52],
  [0.87, 0, 0.62],
  [1, 0.15, 0.92],
  [0.9, 0.41, 0.95],
  [0.65, 0.75, 1],
  [0.31, 0.95, 1.12],
  [0, 1, 1.21],
]
const BARK = [
  [1.5, 0, 0.69],
  [1.06, 0.16, 0.74],
  [0.88, 0.48, 0.85],
  [0.77, 0.76, 0.96],
  [0.48, 1, 0.92],
]

class Layer {
  constructor(tiled = false) {
    if (tiled) this.tiles = new Map()
    this.coords = []
    this.colors = []
    this.indices = []
  }
  tile(x, z) {
    if (this.isolated) return this.isolated
    if (!this.tiles) return this
    const key = Math.floor(x / 8) * 128 + Math.floor(z / 8)
    let batch = this.tiles.get(key)
    if (!batch) {
      batch = new Layer()
      this.tiles.set(key, batch)
    }
    return batch
  }
  vertex(x, y, z, color, k = 1) {
    this.colors.push(color.r * k, color.g * k, color.b * k)
    return this.coords.push(x, y, z) / 3 - 1
  }
  quad(a, b, c, d) {
    this.indices.push(a, b, c, a, c, d)
  }
  mesh(material) {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.coords, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3))
    geo.setIndex(this.indices)
    geo.computeVertexNormals()
    return new THREE.Mesh(geo, material)
  }
}

export function createForest(scene) {
  const forest = new THREE.Group()
  forest.name = pt('Forest')
  scene.add(forest)
  let seed = 418795
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const range = (a, b) => a + rand() * (b - a)
  const pick = (a) => a[Math.floor(rand() * a.length)]
  const { sin, cos, min, max, abs, hypot } = Math
  const tint = new THREE.Color()
  const foliage = new Layer(true),
    water = new Layer(),
    small = foliage,
    blades = new Layer(true)
  const leafMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })
  const solidMat = new THREE.MeshLambertMaterial({ vertexColors: true })
  const sideTrees = []
  let layer = foliage

  function shape(x, y, z, w, h, d, color, profile = PUFF, n = 8, yaw = 0, tilt = 0, uneven = 0) {
    const batch = layer.tile(x, z)
    const c = tint.set(color),
      ca = cos(yaw),
      sa = sin(yaw),
      ct = cos(tilt),
      st = sin(tilt)
    let prev, prevRadius
    for (const [radius, height, brightness] of profile) {
      const base = batch.coords.length / 3
      for (let i = 0; i < (radius ? n : 1); ++i) {
        const angle = (TAU * i) / n
        const k = radius * (1 + uneven * sin(3 * angle + x * 4 + z))
        const u = w * k * sin(angle),
          v = h * height,
          localZ = d * k * cos(angle)
        const localX = u * ct + v * st
        batch.vertex(
          x + ca * localX + sa * localZ,
          y + v * ct - u * st,
          z + ca * localZ - sa * localX,
          c,
          brightness,
        )
      }
      if (prev !== undefined) {
        for (let i = 0; i < n; i++) {
          const next = (i + 1) % n
          if (!prevRadius) batch.indices.push(prev, base + next, base + i)
          else if (!radius) batch.indices.push(prev + i, prev + next, base)
          else batch.quad(prev + i, prev + next, base + next, base + i)
        }
      }
      prev = base
      prevRadius = radius
    }
  }
  function twig(x, y, z, dx, dy, dz, r1, r2, color, n = 6) {
    shape(
      x,
      y,
      z,
      r1,
      hypot(dx, dy, dz),
      r1,
      color,
      [
        [1, 0, 0.78],
        [r2 / r1, 1, 1],
      ],
      n,
      Math.atan2(-dz, dx),
      Math.atan2(hypot(dx, dz), dy),
    )
  }
  function leaf(x, y, z, angle, length, height, width, color, mesh = blades) {
    mesh = mesh.tile(x, z)
    const a = cos(angle),
      b = sin(angle),
      u = length * a,
      v = length * b
    const c = tint.set(color)
    const base = mesh.vertex(x, y, z, c, 0.56)
    mesh.vertex(x + 0.42 * u + width * b, y + 0.6 * height, z + 0.42 * v - width * a, c, 0.84)
    mesh.vertex(x + 0.52 * u, y + 0.77 * height, z + 0.52 * v, c, 1.12)
    mesh.vertex(x + 0.43 * u - width * b, y + 0.62 * height, z + 0.43 * v + width * a, c, 0.94)
    mesh.vertex(x + u, y + height, z + v, c, 1.17)
    mesh.indices.push(
      base,
      base + 2,
      base + 1,
      base,
      base + 3,
      base + 2,
      base + 1,
      base + 2,
      base + 4,
      base + 2,
      base + 3,
      base + 4,
    )
  }

  const size = 80
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 2048
  const ctx = canvas.getContext('2d'),
    scale = canvas.width / size
  ctx.translate(canvas.width / 2, canvas.height / 2)
  ctx.scale(scale, scale)
  const gradient = ctx.createRadialGradient(0, 1, 4, 0, 0, 19)
  gradient.addColorStop(0, '#bbdc7a')
  gradient.addColorStop(0.32, '#88c574')
  gradient.addColorStop(0.68, '#5aab78')
  gradient.addColorStop(1, '#468f76')
  ctx.fillStyle = gradient
  ctx.fillRect(-size / 2, -size / 2, size, size)
  function spot(x, z, w, d, color, angle = 0) {
    ctx.save()
    ctx.translate(x, z)
    ctx.rotate(angle)
    ctx.scale(w, d)
    const shadow = ctx.createRadialGradient(0, 0, 0.32, 0, 0, 1)
    shadow.addColorStop(0, color)
    shadow.addColorStop(1, 'transparent')
    ctx.fillStyle = shadow
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  spot(-2, 14, 16, 13, '#bbe67bf5')
  spot(1, 14, 10, 9, '#ffed996f')
  spot(13, 12, 7, 9, '#c5ea8ee8')
  spot(13, 10, 4.4, 4.9, '#f3b9c784')
  for (let i = 0; i < 900; i++) {
    const r = range(0.16, 1.55)
    spot(
      range(-19, 19),
      range(-17, 17),
      r,
      r * 0.63,
      pick(['#ffe99947', '#205f5d35', '#eaff9429', '#438b6852']),
      -0.5,
    )
  }
  for (let i = 0; i < 2700; i++) {
    const r = range(0.03, 0.19)
    ctx.fillStyle = pick(['#23565121', '#e5fa9f50', '#fcffba4d', '#529d7244'])
    ctx.beginPath()
    ctx.ellipse(range(-14, 14), range(-13, 14), r, r * 0.62, range(-0.66, 0.7), 0, TAU)
    ctx.fill()
  }
  for (let j = 0; j < 3; j++) {
    ctx.fillStyle = '#2f46574d'
    ctx.beginPath()
    ctx.roundRect(-8.12 - 0.14 * j, -8.15 - 0.13 * j, 16.42 + 0.24 * j, 12.37 + 0.24 * j, 0.95)
    ctx.fill()
  }
  const riverX = (z) => 8.73 + 0.49 * sin(z * 0.46) + 0.26 * cos(z * 0.77)
  const halfWidth = (z) => 1.13 + 0.13 * cos(z * 0.91)
  const pathX = (z) => 0.95 * sin((z - 5) * 0.72)

  let last
  for (let iz = 0; iz <= 360; iz++) {
    const z = iz * 0.3 - 54,
      x = riverX(z),
      w = halfWidth(z)
    const first = water.coords.length / 3
    for (const [r, color] of [
      [-1.12, 0x4c9581],
      [-0.99, 0x6dd4bf],
      [-0.84, 0x99ebcb],
      [-0.6, 0x5ad6cf],
      [0.18, 0x37aebd],
      [0.69, 0x55d5ce],
      [0.85, 0x90ecda],
      [0.99, 0x69ceb7],
      [1.12, 0x3c9478],
    ]) {
      water.vertex(x + w * r, GROUND + 0.018, z, tint.set(color), 0.95 + 0.05 * sin(z * 1.5))
    }
    if (iz) for (let k = 0; k < 8; k++) water.quad(last + k, first + k, first + k + 1, last + k + 1)
    last = first
  }
  forest.add(water.mesh(new THREE.MeshBasicMaterial({ vertexColors: true })))
  layer = small
  for (let i = 0; i < 264; i++) {
    const z = i < 166 ? range(-14, 16) : range(16, 34),
      side = i % 2 ? 1 : -1
    const x = riverX(z) + side * range(0.88, 1.16) * halfWidth(z)
    const r = range(0.065, 0.32),
      green = rand() < 0.37
    shape(
      x,
      GROUND + 0.025,
      z,
      r,
      r * range(0.55, 0.93),
      r * 1.19,
      pick(green ? [0x93bc59, 0x86c765, 0x61ba73] : [0xa4b8a4, 0x91b7a9, 0xc0cdb4, 0x80a6a4]),
      PEBBLE,
      7,
      rand() * TAU,
      0,
      0.12,
    )
    spot(x, z, r * 1.56, r * 1.5, '#1c54497d')
  }
  for (const z of [
    -8, -5.1, -3.85, -0.55, 2.2, 5.1, 8.6, 9, 14.7, 17.6, 18, 21.6, 22.2, 24.8, 26, 28.7, 31,
  ]) {
    const x = riverX(z) + range(-0.55, 0.56)
    for (let j = 0; j < 3; j++) {
      const size = j === 0 ? 0.27 : 0.16
      const sx = x + sin((j * TAU) / 3) * 0.24,
        sz = z + cos((j * TAU) / 3) * 0.24
      shape(sx, GROUND + 0.04, sz, size, 0.024, size * 0.92, j === 0 ? 0x8ad854 : 0x5dc064, BUD, 10, j)
      if (!j) {
        for (let k = 0; k < 7; k++)
          shape(
            sx,
            GROUND + 0.134,
            sz,
            0.052,
            0.136,
            0.054,
            k % 2 ? 0xff98c2 : 0xffd3e2,
            BUD,
            6,
            (k * TAU) / 7,
            0.91,
          )
        shape(sx, GROUND + 0.18, sz, 0.087, 0.064, 0.088, 0xffc653, BUD, 6)
      }
    }
  }

  for (let i = 0; i < 22; i++) {
    const z = 5.39 + 0.7 * i,
      x = pathX(z) + 0.14 * (i % 2 === 0 ? 1 : -1),
      w = range(0.58, 0.81)
    const angle = range(-0.22, 0.22) + 0.36 * cos((z - 5) * 0.72)
    shape(
      x,
      GROUND,
      z,
      w,
      0.081,
      0.395,
      pick([0xe6c8a4, 0xeed8ae, 0xf2deb7, 0xffedc9]),
      PEBBLE,
      10,
      angle,
      0,
      0.09,
    )
    spot(x + 0.04, z, w * 1.52, 0.58, '#3a7357ae', -angle)
    const side = i % 2 === 0 ? -1 : 1
    shape(x + side * w * 1.2, GROUND + 0.025, z + 0.024, 0.19, 0.076, 0.132, 0xe2c59e, PEBBLE, 6, i)
  }

  function plant(x, y, z, r, count = 7) {
    if (abs(x) < 8.25 && z >= -8.25 && z <= 4.06) return
    const palette = pick([
      [0x72b657, 0x9fc84c, 0xbcdf60],
      [0x61be84, 0x3dae7d, 0x8cda76],
      [0x88d97a, 0xc6e966, 0x9fda4f],
    ])
    for (let k = 0; k < count; k++) {
      leaf(
        x,
        y,
        z,
        (TAU * k) / count + rand() * 0.34,
        r * range(0.4, 1.1),
        r * range(0.28, 1.35),
        r * range(0.105, 0.245),
        pick(palette),
      )
    }
    spot(x, z, r * 1.34, r, '#134d4274')
  }
  function mushroom(x, z, r, cap = 0xf35446) {
    if (abs(x) < 8.25 && z >= -8.25 && z <= 4.06) return
    const y = GROUND - 0.015
    shape(
      x,
      y,
      z,
      0.41 * r,
      0.93 * r,
      0.41 * r,
      0xffe5be,
      [
        [1, 0, 0.7],
        [0.96, 0.24, 1],
        [0.72, 0.69, 1],
        [0.74, 1, 0.72],
      ],
      8,
    )
    shape(x, y + 0.8 * r, z, r, 0.96 * r, r, cap, CAP, 11, 0, 0, 0.025)
    for (let i = -1; i < 8; i++) {
      const a = (i * TAU) / 8,
        radius = i < 0 ? 0 : i % 2 ? 0.51 : 0.83
      const dot = i < 0 ? 0.189 : i % 2 ? 0.157 : 0.103
      const height = i < 0 ? 1.749 : i % 2 ? 1.608 : 1.271
      shape(
        x + cos(a) * radius * r,
        y + height * r,
        z - sin(a) * radius * r,
        dot * r,
        0.035 * r,
        dot * r,
        0xfff5c8,
        BUD,
        7,
        a,
        radius,
      )
    }
    spot(x, z, r * 1.24, r * 1.08, '#1f433ca6')
  }
  function toadstools(x, z, r) {
    if (abs(x) < 8.25 && z >= -8.25 && z <= 4.06) return
    mushroom(x, z, r)
    mushroom(x + r * 1.17, z + r * 0.78, r * 0.57, 0xff723b)
    mushroom(x - r * 0.86, z + r * 0.94, r * 0.37, 0xf54a49)
  }
  for (const [x, z, r] of [
    [-6.94, 1.76, 0.64],
    [-5.31, 5.07, 0.49],
    [4.96, 4.91, 0.47],
    [6.67, -3.64, 0.46],
    [-7.13, -4.66, 0.54],
    [-2.77, -5.52, 0.47],
    [-10.7, 9.12, 0.56],
    [11.33, -0.6, 0.71],
    [11.04, 4.3, 0.47],
    [2.74, 8.19, 0.18],
  ]) {
    toadstools(x, z, r)
  }

  const shrubColors = [
    [0x43a67d, 0x62ba71, 0x9aca5d],
    [0x27927a, 0x46b98a, 0x7bc975],
    [0x549a61, 0x8dc95e, 0xb1d857],
  ]
  function bush(x, z, r) {
    if (abs(x) < 8.25 && z >= -8.25 && z <= 4.06) return
    const palette = pick(shrubColors)
    const y = GROUND
    shape(x, y + 0.28 * r, z, r, r * 0.95, 0.94 * r, palette[1], PUFF, 8, rand() * TAU, 0, 0.06)
    for (let j = 0; j < 5; j++) {
      const angle = (j * TAU) / 5
      const w = r * range(0.39, 0.72)
      const sx = x + 0.84 * r * cos(angle),
        sz = z + 0.84 * r * sin(angle)
      shape(sx, y + 0.17 * r, sz, w, w * range(0.84, 1.22), w, pick(palette), PUFF, 7, j, 0, 0.07)
      for (let k = 0; k < 4; k++) {
        leaf(
          sx,
          y + w * 0.87,
          sz,
          j * 2.4 + k * 1.65,
          w * 0.52,
          w * range(0.32, 0.69),
          w * 0.17,
          pick(palette),
        )
      }
    }
    spot(x, z, r * 1.94, r * 1.74, '#194b45b3')
  }
  layer = foliage
  for (let i = 0; i < 93; i++) {
    let x = range(-17, 16),
      z = range(-12, 12),
      r = range(0.6, 1.63)
    if ((abs(x) < 8.65 && z > -6.95 && z < 9.25) || (x > -11.1 && x < 16.1 && z > 4.7)) continue
    if (abs(x - riverX(z)) < 1.13 + r) continue
    if (z > 3) r *= 0.77
    bush(x, z, r)
  }
  for (let i = 0; i < 15; i++) bush(-13.2 + 1.43 * i, range(-6.45, -5.92), range(0.87, 1.39))
  for (let i = 0; i < 9; i++) bush(range(-8.24, -7.49), -4.7 + 1.18 * i, range(0.61, 1.02))
  for (const [x, z, r] of [
    [-6.55, 4.54, 0.74],
    [-5.97, 4.61, 0.69],
    [-5.29, 4.52, 0.62],
    [-3.11, 8.49, 0.17],
    [2.71, 9.4, 0.16],
    [4.55, 7.89, 0.18],
    [5.32, 7.21, 0.19],
    [6.35, 4.68, 0.79],
    [6.84, 3.46, 0.62],
    [6.89, -1.78, 0.57],
    [6.39, -4.63, 0.8],
    [4.4, -5.15, 0.77],
  ]) {
    bush(x, z, r)
  }

  function tree(x, z, h, r, tall = false, pink = false) {
    if (z < -4.8 && abs(x) < 9) z -= 4.78
    else if (z < 4 && abs(x) < 10.67) x = Math.sign(x) * 10.93
    const y = GROUND,
      side = z > -5.5,
      local = side ? new Layer() : foliage
    layer = local
    const bark = pick([0xa06954, 0x925d4b, 0x785348, 0x83524b])
    const trunkYaw = rand() * TAU
    shape(x, y, z, r, h, r, bark, BARK, 11, trunkYaw, 0, 0.082)
    const colors = pink
      ? [0xf389a3, 0xffa9be, 0xffcada]
      : pick([
          [0x2f886c, 0x4dab73, 0x77c25d],
          [0x277e72, 0x36a580, 0x6ac683],
          [0x397d6a, 0x64aa62, 0x98ce60],
        ])
    for (let j = 0; j < 6; j++) {
      const a = (j * TAU) / 6 + z,
        u = cos(a),
        v = sin(a)
      twig(
        x + u * r * 0.72,
        y + r * 0.84,
        z + v * r * 0.72,
        u * r * 1.55,
        -r * 0.96,
        v * r * 1.55,
        0.46 * r,
        0.17 * r,
        bark,
      )
      shape(
        x + u * r * 1.34,
        y + 0.14 * r,
        z + v * r * 1.34,
        0.71 * r,
        0.54 * r,
        0.68 * r,
        colors[1],
        BUD,
        6,
      )
    }
    const radius = (tall ? 1.8 : 1.39) + 0.96 * r
    for (let j = 0; j < 5; j++) {
      const theta = (j * TAU) / 5 + x,
        dx = radius * 0.84 * cos(theta),
        dz = radius * 0.84 * sin(theta)
      const branchY = h * range(0.51, 0.68)
      const height = h * range(0.84, 1.04)
      twig(x, y + branchY, z, dx * 0.66, (height - branchY) * 0.48, dz * 0.66, 0.39 * r, 0.28 * r, bark)
      twig(
        x + dx * 0.63,
        y + branchY + (height - branchY) * 0.42,
        z + dz * 0.63,
        dx * 0.37,
        (height - branchY) * 0.58,
        dz * 0.37,
        0.31 * r,
        0.13 * r,
        bark,
      )
      const w = range(0.63, 0.89) * radius
      const sx = x + dx,
        sy = y + height,
        sz = z + dz
      shape(sx, sy, sz, w, 0.82 * w, w, pick(colors), PUFF, 9, theta, 0, 0.12)
      shape(
        sx + dx * 0.62,
        sy - 0.15 * w,
        sz + dz * 0.62,
        w * 0.57,
        w * 0.53,
        w * 0.51,
        colors[j % 3],
        PUFF,
        8,
        theta,
        0,
        0.09,
      )
    }
    shape(x, y + h + radius * 0.53, z, radius, radius, radius, colors[2], PUFF, 9, z, 0, 0.08)
    spot(x, z, r * 3.25, r * 2.85, '#163f439a')
    if (!tall && (abs(x) < 12.5 || (x > 14 && z > 0 && z < 3))) {
      for (let strand = 0; strand < 2; strand++) {
        let px, py, pz
        for (let i = 0; i < 18; i++) {
          const a = i * 0.36 + strand * 3 + z
          const sy = 0.28 + i * 0.2
          const f = sy / h
          const radius =
            f < 0.16 ? 1.5 - 2.75 * f : f < 0.48 ? 1.06 - 0.5625 * (f - 0.16) : 0.88 - 0.393 * (f - 0.48)
          const theta = Math.PI * 0.5 - a - trunkYaw
          const w = radius * r * (0.993 + 0.072 * sin(3 * theta + x * 4 + z)) + 0.047
          const sx = x + w * cos(a),
            sz = z + w * sin(a)
          if (i) twig(px, py, pz, sx - px, 0.2, sz - pz, 0.038, 0.035, 0x488454, 4)
          const s = range(0.109, 0.162)
          shape(
            sx,
            y + sy,
            sz,
            s,
            s * 1.39,
            s * 0.44,
            pick([0x92d650, 0x4fb967, 0x5abe80]),
            BUD,
            5,
            1.57 - a,
            i % 2 ? -0.72 : 0.64,
          )
          px = sx
          py = y + sy
          pz = sz
        }
      }
      for (let j = 0; j < 3; j++) {
        const a = 0.91 + 0.38 * j
        const s = r * (0.49 - j * 0.075)
        shape(
          x + 0.93 * r * cos(a),
          y + 1.81 + j * 0.29,
          z + 0.93 * r * sin(a),
          s,
          s * 0.34,
          s,
          0xffbd79,
          PEBBLE,
          8,
        )
      }
    }
    if (side) {
      const mat = solidMat.clone()
      mat.transparent = true
      const object = local.mesh(mat)
      forest.add(object)
      sideTrees.push(object)
    }
  }
  for (let j = 0; j < 14; j++)
    tree(-20 + 3.26 * j, range(-16, -12.8), range(5.3, 8.9), range(0.57, 1.22), true)
  for (const [x, z, h, r] of [
    [-13.1, -7, 6.8, 1.14],
    [-8.44, -6.09, 6.16, 0.91],
    [-5.46, -9.34, 6.39, 0.66],
    [-1.25, -7.03, 6.33, 0.87],
    [2.68, -9.39, 7.12, 1.08],
    [5.78, -6.54, 6.27, 0.83],
    [11.72, -7.01, 5.82, 1.06],
    [15.21, -6.95, 7.49, 1.21],
  ]) {
    tree(x, z, h, r)
  }
  for (const [x, z, h, r] of [
    [-8.53, 1.71, 6.61, 1.08],
    [-10.64, -2.79, 5.93, 0.8],
    [-12.51, 3.1, 6.3, 1],
    [-15, 1.8, 5.95, 1],
    [-11.98, 7.29, 6.12, 0.84],
    [11.37, -2.84, 6.69, 0.93],
    [14.95, 2.35, 6.22, 1.13],
    [16.95, 7.89, 6.26, 0.8],
    [17.5, 4.83, 5.8, 1.2],
  ]) {
    tree(x, z, h, r)
  }
  const openGround = (x, z, margin) =>
    (abs(x) > 8 + margin || abs(z + 2) > 6 + margin) &&
    (abs(x) > 1.6 + margin || z < 4 || z > 5 + margin) &&
    (z < 4 || abs(x - pathX(z)) > 0.88 + margin) &&
    abs(x - riverX(z)) > halfWidth(z) + margin &&
    !(z > 5.5 && ((x > -10 && x < 6.6) || (x > 11 && x < 15)) && margin > 0.11) &&
    hypot(x + 6, z - 9) > 1.5 &&
    hypot(x - 13, z - 10) > 1.3 &&
    !(x > 6.35 && x < 11.16 && abs(z - 12) < 1.44)
  layer = small
  for (let k = 0; k < 610; k++) {
    const x = range(-12, 13),
      z = range(-9, 13)
    const r = k < 225 ? range(0.25, 0.66) : range(0.075, 0.22)
    if (openGround(x, z, 0.42 * r)) plant(x, GROUND, z, r, k < 225 ? 8 : 4)
  }
  for (let k = 0; k < 82; k++) {
    const z = range(-12, 13),
      side = rand() > 0.5 ? 1 : -1
    const x = riverX(z) + side * halfWidth(z) * range(1.03, 1.21)
    if (abs(z - 12) > 1.4) plant(x, GROUND, z, range(0.2, 0.59))
  }
  function blossom(x, z, height, s, color) {
    if (abs(x) < 8.25 && z >= -8.25 && z <= 4.06) return
    const y = GROUND + height
    twig(x, GROUND, z, 0, height, 0, 0.015, 0.012, 0x54984a, 4)
    layer = blades
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5 + z
      shape(
        x + s * 0.56 * cos(a),
        y + s * 0.15,
        z - s * 0.56 * sin(a),
        s * 0.67,
        s * 0.26,
        s * 0.46,
        color,
        PETAL,
        7,
        a,
        -0.4,
      )
    }
    layer = small
    shape(x, y + s * 0.35, z, s * 0.43, s * 0.36, s * 0.43, 0xffb831, BUD, 5)
    leaf(x, GROUND + 0.05, z, z * 0.8, s * 1.14, height * 0.63, s * 0.4, 0x79c244)
  }
  for (let j = 0; j < 99; j++) {
    const x = range(-9, 12),
      z = range(-6, 10)
    const color = pick([0xfff6d8, 0xffeff5, 0xff8cba, 0xffbdcb, 0xdb9eff, 0xffe95a, 0xffb055])
    if (!openGround(x, z, 0.15)) continue
    for (let k = 0; k < 4; k++) {
      const sx = x + range(-0.48, 0.48),
        sz = z + range(-0.4, 0.4)
      if (openGround(sx, sz, 0.06)) blossom(sx, sz, range(0.18, 0.45), range(0.089, 0.174), color)
    }
  }

  const focusView = new THREE.Vector3(-999, 0, 0)
  const depths = []
  function makeCherry(build) {
    const parts = new Layer()
    small.isolated = blades.isolated = parts
    build()
    small.isolated = blades.isolated = null
    const material = solidMat.clone()
    material.transparent = true
    material.onBeforeCompile = (shader) => {
      shader.uniforms.gardenFocus = { value: focusView }
      shader.fragmentShader =
        'uniform vec3 gardenFocus;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        vec3 offsetInView = -vViewPosition - gardenFocus;
        float inFront = smoothstep(0.05, 0.85, offsetInView.z);
        float nearPlayer = 1.0 - smoothstep(1.04, 1.82, length(offsetInView.xy));
        diffuseColor.a *= 1.0 - 0.94 * inFront * nearPlayer;
        #include <opaque_fragment>
      `,
        )
    }
    const cherry = parts.mesh(material)
    const cherryDepth = new THREE.Mesh(
      cherry.geometry,
      new THREE.MeshBasicMaterial({ transparent: true, colorWrite: false }),
    )
    depths.push(cherryDepth)
    cherryDepth.renderOrder = -2
    cherry.renderOrder = -1
    forest.add(cherryDepth, cherry)
  }
  layer = small
  const garden = createGarden({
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
    GROUND,
    PUFF,
    PEBBLE,
    BUD,
    CAP,
    rand,
    range,
    pick,
    ctx,
  })
  const groundMap = new THREE.CanvasTexture(canvas)
  groundMap.colorSpace = THREE.SRGBColorSpace
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshLambertMaterial({ map: groundMap }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = GROUND
  ground.receiveShadow = true
  forest.add(ground)
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 260),
    new THREE.MeshLambertMaterial({ color: 0x468f76 }),
  )
  backdrop.rotation.x = -Math.PI / 2
  backdrop.position.y = GROUND - 0.025
  forest.add(backdrop)
  for (const [parts, mat] of [
    [foliage, solidMat],
    [blades, leafMat],
  ]) {
    for (const batch of parts.tiles.values()) {
      const mesh = batch.mesh(mat)
      mesh.receiveShadow = true
      forest.add(mesh)
    }
  }

  const gleams = Array.from({ length: 142 }, () => {
    const z = range(-10, 30)
    return [riverX(z) + range(-0.76, 0.76), z, range(0.08, 0.31), rand() * TAU]
  })
  const ripples = new THREE.InstancedMesh(
    new THREE.CircleGeometry(1, 9).rotateX(-Math.PI * 0.5),
    new THREE.MeshBasicMaterial({
      color: 0xdcfffa,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    }),
    gleams.length,
  )
  ripples.frustumCulled = false
  forest.add(ripples)
  const dummy = new THREE.Object3D()
  const butterflies = [
    [-6.89, 3.8],
    [-2.77, 6.83],
    [6.89, 0.41],
    [4.26, -5.25],
    [3.57, 6.2],
    [-7.27, -3.18],
    [-4.97, 9.3],
    [-6.7, 16.4],
    [2.54, 16.33],
    [4.53, 12.1],
    [12.05, 11.9],
    [14.5, 13.5],
    [-8.43, 13.2],
    [-2.81, 18.7],
  ]
  const wing = new THREE.Shape()
  wing.moveTo(0, 0)
  wing.bezierCurveTo(0.09, -0.16, 0.18, -0.12, 0.12, -0.012)
  wing.bezierCurveTo(0.26, 0.22, 0.08, 0.18, 0, 0)
  const wings = new THREE.InstancedMesh(
    new THREE.ShapeGeometry(wing, 6),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
    butterflies.length * 2,
  )
  for (let i = 0; i < wings.count; i++)
    wings.setColorAt(i, tint.set([0xffda49, 0xff99dc, 0xb4f2ff][Math.floor(i / 2) % 3]))
  wings.frustumCulled = false
  forest.add(wings)

  const direction = new THREE.Vector3(),
    previousDirection = new THREE.Vector3()
  function updateView(camera) {
    camera.getWorldDirection(direction)
    if (direction.distanceToSquared(previousDirection) < 1e-9) return
    previousDirection.copy(direction)
    const sx = direction.x / direction.y,
      sz = direction.z / direction.y
    for (const object of sideTrees) {
      const coords = object.geometry.attributes.position.array
      let margin = 1
      for (let i = 0; i < coords.length && margin > -0.44; i += 9) {
        for (let h = coords[i + 1] - GROUND, level = 0; h > 0 && level < 4; h -= 0.78, level++) {
          const x = coords[i] - sx * h,
            z = coords[i + 2] - sz * h
          margin = min(
            margin,
            max(abs(x) - 8, abs(z + 2) - 6),
            max(abs(x + 1.68) - 9.1, abs(z - 12.64) - 8.82),
            max(abs(x - 9) - 2.74, abs(z - 12) - 2.6),
            max(abs(x - 13) - 2.91, abs(z - 12.46) - 5.63),
            max(abs(x + 1.7) - 9.1, abs(z - 25.5) - 4.7),
          )
        }
      }
      const opacity = THREE.MathUtils.smoothstep(margin, -0.44, -0.08)
      object.material.opacity = opacity
      object.visible = opacity > 0
    }
  }
  function update(t, camera, focus) {
    if (camera) updateView(camera)
    const close = !!(
      focus &&
      camera &&
      ((focus.x > 8.6 && focus.z < 12.8) || (focus.x < 0.7 && focus.z > 15))
    )
    for (const depth of depths) depth.visible = close
    if (close) focusView.set(focus.x, GROUND + 1.27, focus.z).applyMatrix4(camera.matrixWorldInverse)
    else focusView.set(-999, 0, 0)
    garden.update(t)
    gleams.forEach(([x, z, r, phase], i) => {
      const scale = 0.56 + 0.44 * sin(phase + t * 1.72)
      dummy.position.set(x + 0.08 * sin(phase + t), GROUND + 0.03, z + 0.24 * sin(phase + t * 0.75))
      dummy.scale.set(r * scale, 1, 0.023 * scale)
      dummy.updateMatrix()
      ripples.setMatrixAt(i, dummy.matrix)
    })
    ripples.instanceMatrix.needsUpdate = true
    butterflies.forEach(([x, z], i) => {
      const a = i * 4 + t * (0.63 + i * 0.065)
      const fold = 0.79 + 0.63 * sin(i + t * 17)
      dummy.position.set(
        x + 0.52 * cos(a),
        0.61 + 0.32 * sin(1.7 * a) + 0.069 * sin(4 * a),
        z + 0.48 * sin(a * 0.8),
      )
      for (let j = 0; j < 2; j++) {
        dummy.scale.set(1, 1, 1)
        dummy.rotation.set(-Math.PI * 0.5, a - 0.75, j ? Math.PI - fold : fold, 'YZX')
        dummy.updateMatrix()
        wings.setMatrixAt(i * 2 + j, dummy.matrix)
      }
    })
    wings.instanceMatrix.needsUpdate = true
    dummy.rotation.set(0, 0, 0)
  }
  update(0)
  return { update }
}
