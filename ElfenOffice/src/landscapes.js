import { decorate } from './districts.js'
import * as T from 'three'
import { worlds, realms, gates, booths } from './realms.js'
import { createCharacter } from './characters.js'
import { glyph } from './magic.js'
import { ground } from './simulation.js'

const tau = Math.PI * 2,
  { sin, cos } = Math
const basics = {
  box: new T.BoxGeometry(),
  ball: new T.SphereGeometry(1, 12, 8),
  ice: new T.OctahedronGeometry(),
  cone: new T.ConeGeometry(1, 1, 9),
  drum: new T.CylinderGeometry(1, 1, 1, 32),
  rock: new T.DodecahedronGeometry(1),
  rim: new T.TorusGeometry(1, 0.037, 8, 64),
}
function builder(root) {
  const groups = new Map(),
    obj = new T.Object3D()
  function part(type, x, y, z, w, h, d, color, angle = 0, ry = 0, rx = 0, light = false) {
    const key = type + Number(light)
    if (!groups.has(key)) groups.set(key, [])
    obj.position.set(x, y, z)
    obj.scale.set(w, h, d)
    obj.rotation.set(rx, ry, angle)
    obj.updateMatrix()
    groups.get(key).push([obj.matrix.clone(), color, type, light])
  }
  function finish() {
    for (const batch of groups.values()) {
      const [, , type, light] = batch[0]
      const mesh = new T.InstancedMesh(
        basics[type],
        light
          ? new T.MeshBasicMaterial()
          : new T.MeshStandardMaterial({
              roughness: type === 'ice' ? 0.22 : 0.76,
              metalness: type === 'ice' ? 0.29 : 0,
            }),
        batch.length,
      )
      batch.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, new T.Color(color))
      })
      mesh.receiveShadow = true
      root.add(mesh)
    }
  }
  return { part, finish }
}
function label(root, x, y, z, text, color) {
  const c = document.createElement('canvas')
  c.width = 384
  c.height = 86
  const a = c.getContext('2d')
  a.fillStyle = '#322141'
  a.strokeStyle = color
  a.lineWidth = 7
  a.beginPath()
  a.roundRect(4, 4, 376, 78, 38)
  a.fill()
  a.stroke()
  a.fillStyle = '#fffaed'
  a.font = '700 43px Almendra, sans-serif'
  a.textAlign = 'center'
  a.fillText(text, 192, 59, 328)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  const sp = new T.Sprite(new T.SpriteMaterial({ map, depthWrite: false }))
  sp.scale.set(2.19, 0.5, 1)
  sp.position.set(x, y, z)
  root.add(sp)
}
export function vendor(realm) {
  const i = realms.indexOf(realm)
  return {
    name: worlds[realm].npc,
    id: 'shop-' + realm,
    human: i === 3,
    species: ['sprite', 'elf', 'vampire', 'fairy'][i],
    hair: ['#993956', '#d6f6ff', '#ec6242', '#563367'][i],
    style: ['braid', 'buns', 'waves', 'short'][i],
    accessory: ['flowers', 'bow', 'leaf', 'glasses'][i],
    outfit: ['#57b893', '#6774cf', '#893050', '#bc668a'][i],
    skin: i === 3 ? '#a26348' : '#ffd7b0',
    suit: '#c06086',
    cut: 'blazer',
  }
}
export function landscape(root, realm, targets) {
  const { part: b, finish } = builder(root)
  let seed = 3245
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const snow = realm === 'shinoa',
    fire = realm === 'krypta',
    city = realm === 'fairylimer',
    forest = realm === 'dardalo'
  const world = worlds[realm],
    tone = world.tint,
    rock = fire ? '#553248' : snow ? '#6ca8d6' : '#5d6692',
    gold = '#ffd086',
    white = '#fff4db'
  const palette = fire
    ? ['#ff5482', '#fc9c4b', '#6deece', '#bd65ff', '#ffef69']
    : ['#9affe1', '#91c9ff', '#4abfee', '#c6aaff', '#64f9c9']
  const gem = (x, z, h = 1, y = -0.4) => {
    for (let i = 0; i < 6; i++) {
      const u = (tau * i) / 6,
        a = i * 0.18,
        f = h * (i === 0 ? 1 : 0.47 + r() * 0.31)
      const px = x + sin(u) * a * h * 0.54,
        pz = z + cos(u) * a * h * 0.49
      b(
        'ice',
        px,
        y + f * 0.36,
        pz,
        f * 0.23,
        f * 0.85,
        f * 0.25,
        palette[i % 5],
        -sin(u) * 0.41,
        u,
        cos(u) * 0.33,
      )
      b(
        'ice',
        px + 0.025,
        y + f * 0.64,
        pz + 0.115 * f,
        0.042 * f,
        0.43 * f,
        0.026 * f,
        '#f2fff8',
        -sin(u) * 0.41,
        u,
        cos(u) * 0.33,
        true,
      )
    }
  }
  const target = (x, z, w, h, action, name, to) => {
    const obj = new T.Mesh(basics.box, new T.MeshBasicMaterial({ visible: false }))
    obj.position.set(x, h / 2 - 0.43, z)
    obj.scale.set(w, h, 1.15)
    obj.userData = { action, name, to }
    root.add(obj)
    targets.push(obj)
  }
  const effects = [],
    volcano = [],
    cars = []
  if (!forest) {
    const base = fire ? '#714258' : snow ? '#c3e4ff' : '#e7c6bb'
    b('box', 0, -0.72, 10, 82, 0.52, 85, base)
    for (let i = 0; i < 120; i++) {
      const x = r() * 42 - 19,
        z = r() * 49 - 11
      if (city) continue
      b(
        'drum',
        x,
        -0.457 + r() * 0.016,
        z,
        0.2 + r() * 1.45,
        0.014,
        0.24 + r() * 0.78,
        fire ? (i % 2 ? '#945361' : '#60384e') : i % 2 ? '#daecff' : '#b4dff9',
      )
    }
    for (let i = 0; i < 130; i++) {
      const left = i % 2 === 0,
        x = (left ? -1 : 1) * (left ? 11.5 + r() * 7 : 16.6 + r() * 8),
        z = r() * 49 - 10
      if (city) continue
      if (i % 3 === 0) gem(x, z, 0.65 + r() * 2.45)
      else if (snow) {
        const h = 1.25 + r() * 4.6
        b('drum', x, 0.36, z, 0.17, 1.56, 0.17, '#654465')
        for (let j = 0; j < 3; j++) {
          b(
            'cone',
            x,
            0.21 + h * (0.24 + j * 0.24),
            z,
            h * (0.32 - j * 0.049),
            h * 0.57,
            h * (0.32 - j * 0.049),
            '#4186a0',
          )
          b(
            'cone',
            x,
            0.37 + h * (0.27 + j * 0.24),
            z,
            h * (0.296 - j * 0.051),
            h * 0.56,
            h * (0.296 - j * 0.051),
            '#eefaff',
          )
        }
      } else b('rock', x, 0, z, 1 + r(), 0.58 + r() * 2.8, 1.44, rock, 0, r() * 5)
    }
    for (let i = 0; i < 23; i++) {
      const x = i * 2.4 - 25,
        z = -13 - r() * 7,
        h = 3 + r() * 9
      if (snow) {
        b('cone', x, h * 0.46 - 1, z, 4.9, h * 1.23, 4.8, i % 2 ? '#7195c4' : '#86b8de')
        b('cone', x, h * 0.85 - 0.8, z, 1.92, h * 0.47, 1.94, '#edfaff')
        gem(x, -9 - r() * 2, 1 + r() * 3)
      } else if (fire) b('rock', x, 0.6, z, 2, r() * 3, 2, '#673453')
    }
    if (fire) {
      for (const [x, z, h] of [
        [-12, -12, 7],
        [11, -12, 9],
        [-15, 12, 7],
        [12, 5, 6],
      ]) {
        const crater = new T.Mesh(
          new T.CylinderGeometry(1.59, 5.45, h, 16),
          new T.MeshStandardMaterial({ color: '#583047', flatShading: true }),
        )
        crater.position.set(x, h / 2 - 0.42, z)
        root.add(crater)
        b('drum', x, h - 0.34, z, 1.64, 0.27, 1.64, '#ff7921', 0, 0, 0, true)
        for (let j = 0; j < 14; j++) {
          const a = (tau * j) / 14
          for (let k = 0; k < 13; k++) {
            const rad = 1.6 + k * 0.275
            b(
              'ball',
              x + sin(a) * rad,
              h - 0.36 - (h * k) / 14,
              z + cos(a) * rad,
              0.211,
              0.61,
              0.211,
              k % 3 ? '#ff6827' : '#ffb52f',
              0,
              0,
              0,
              true,
            )
          }
        }
        volcano.push([x, z, h])
      }
    }
    if (city) {
      for (let i = -5; i < 6; i++)
        for (let j = 0; j < 3; j++) {
          const x = j === 0 ? i * 4.2 : j === 1 ? -14 : 19,
            z = j === 0 ? -12 - r() * 3 : i * 4.8 + 13,
            h = 3 + Math.floor(r() * 12)
          b('box', x, h / 2 - 0.5, z, 3.9, h, 3.8, i % 2 ? '#58689b' : '#426583')
          b('box', x, h - 0.5, z, 4.1, 0.31, 4, '#ebd8d6')
          for (let k = 0; k < h; k++) {
            const tint = k % 3 ? '#91d3e3' : '#f5cfad'
            b('box', x, k, z + 1.93, 3.5, 0.7, 0.05, tint)
            b('box', x + (j === 1 ? 1.97 : -1.97), k, z, 0.06, 0.7, 3.45, tint)
          }
          for (const dx of [-1.33, 0, 1.33])
            b('box', x + dx, h / 2 - 0.5, z + 1.99, 0.072, h, 0.09, rock)
        }
      for (let x = -12; x < 18; x += 2)
        for (let z = -6; z < 33; z += 2)
          b('box', x, -0.452, z, 1.95, 0.046, 1.95, (x + z) % 4 ? '#f1dbd7' : '#f4dfd3')
      for (let z = -5; z < 28; z += 3) {
        b('drum', -9.5, 0.51, z, 0.125, 2.04, 0.125, '#895448')
        for (let k = 0; k < 4; k++)
          b(
            'ball',
            -9.5 + 0.52 * cos(k * 1.57),
            1.34 + 0.246 * k,
            z + 0.51 * sin(k * 1.57),
            0.88,
            0.78,
            0.79,
            k % 2 ? '#55a778' : '#82c682',
          )
      }
      for (const x of [6.21, -7.62])
        for (const z of [4.4, 11.3, 18.8, 25.7]) {
          b('drum', x, 0.66, z, 0.062, 2.16, 0.062, rock)
          b('ball', x, 1.82, z, 0.221, 0.236, 0.221, white, 0, 0, 0, true)
          b('box', x, 0.23, z, 1.44, 0.067, 0.061, rock)
          for (const u of [-1, 1]) {
            b('box', x + u * 0.51, -0.17, z, 0.62, 0.57, 0.72, '#c07765')
            b('ball', x + u * 0.51, 0.12, z, 0.44, 0.36, 0.45, '#68bc87')
            for (let j = 0; j < 4; j++)
              b(
                'ball',
                x + u * 0.51 + 0.16 * sin(j * 2),
                0.421,
                z + 0.16 * cos(j * 2),
                0.099,
                0.067,
                0.086,
                j % 2 ? '#fc87b1' : '#ffec9c',
              )
          }
        }
      for (let i = 0; i < 6; i++) {
        const car = new T.Group(),
          parts = builder(car)
        const paint = ['#fd7694', '#6d81cf', '#6fc9aa', '#f4b852', '#ad71b9', '#ee8069'][i]
        parts.part('box', 0, 0.21, 0, 1.16, 0.43, 1.91, paint)
        parts.part('box', 0, 0.62, 0, 1, 0.43, 1.16, '#4b546f')
        parts.part('box', 0, 0.88, 0, 1.02, 0.08, 1.22, paint)
        for (const k of [-1, 1])
          for (const j of [-1, 1]) {
            parts.part('ball', k * 0.53, 0.08, j * 0.67, 0.123, 0.214, 0.224, '#2c2941')
            parts.part('box', k * 0.38, 0.31, j * 0.96, 0.231, 0.094, 0.052, j === 1 ? white : '#ed5063')
          }
        parts.finish()
        root.add(car)
        cars.push(car)
      }
      for (let j = 0; j < 7; j++) b('box', -3.29 + j * 0.282, -0.37, 21.3, 0.17, 0.06, 2.6, white)
    }
    const river = fire ? '#f64d18' : city ? '#434460' : '#77c9f3'
    b('box', 8.8, -0.424, 8, 4.49, 0.044, 59, river, 0, 0, 0, fire)
    b('box', -6, -0.421, 21.26, 26, 0.049, 2.61, river, 0, 0, 0, fire)
    if (snow) {
      for (const [x, z, h] of [
        [-9.6, -1, 3],
        [-9.2, -4, 4.1],
        [-10.67, 6.3, 3.7],
        [6.1, 6.7, 2.6],
        [-8.94, 12.8, 3.36],
        [5.7, 17.7, 2.72],
        [-6, 20, 2.45],
        [2.9, 20.2, 1.76],
        [12, 6.7, 3.1],
      ]) {
        b('drum', x, 0.32, z, 0.135, 1.49, 0.135, '#714656')
        for (let j = 0; j < 3; j++) {
          const radius = (0.343 - 0.057 * j) * h,
            y = 0.21 + h * (0.24 + j * 0.24)
          b('cone', x, y, z, radius, h * 0.57, radius, '#388db1')
          b('cone', x, y + 0.16, z, radius * 0.984, h * 0.55, radius * 0.984, '#edfcff')
          for (let i = 0; i < 8; i++)
            b(
              'ball',
              x + 0.84 * radius * sin((i * tau) / 8),
              y - h * 0.21,
              z + 0.84 * radius * cos((i * tau) / 8),
              0.059,
              0.077,
              0.059,
              i % 2 ? gold : '#ffadcc',
              0,
              0,
              0,
              true,
            )
        }
      }
      for (const [x, z] of [
        [-7, 14],
        [2, 25],
        [10, 3],
        [3, 9],
      ]) {
        b('drum', x, -0.413, z, 3.14, 0.039, 2.52, '#85caef')
        b('drum', x, -0.397, z, 2.85, 0.023, 2.19, '#9fe7f1')
        for (let i = 0; i < 5; i++)
          b('box', x - 0.9 + r() * 2, -0.374, z - 0.81 + r() * 1.82, 1.19, 0.019, 0.042, white, 0, -0.36)
      }
    }
    for (let j = 0; j < 78; j++) {
      const x = 6.8 + r() * 4,
        z = r() * 40 - 8
      if (city) {
        if (j % 4 === 0) b('box', 8.78, -0.376, z, 0.085, 0.024, 1, white)
        continue
      }
      b(
        'box',
        x,
        -0.362,
        z,
        0.11,
        0.048,
        r() * 1.8,
        fire ? (j % 2 ? '#ffda55' : '#ff8e20') : white,
        0,
        0.15,
        0,
        true,
      )
    }
    for (let j = 0; j < 15; j++) {
      const x = 6.5 + j * 0.331
      b(
        'box',
        x,
        city ? -0.372 : ground(x, 12) - 0.075,
        12,
        0.331,
        city ? 0.053 : 0.153,
        2.21,
        city ? (j % 2 ? '#f7f4e1' : '#565573') : j % 2 ? rock : fire ? '#a46552' : '#6ec7d9',
      )
    }
    for (let j = 0; j < 9; j++)
      b('box', -2.48, -0.4, 20 + j * 0.32, 2.5, 0.09, 0.301, j % 2 ? rock : '#d79976')
    for (let i = 0; i < 20; i++) {
      const x = -8.9 + r() * 14,
        z = 5.9 + r() * 23
      if (city || Math.abs(z - 21) < 1.5 || (z > 22 && x > -3)) continue
      gem(x, z, 0.19 + 0.36 * r())
    }
    if (fire) {
      for (let j = 0; j < 85; j++) {
        const x = 6.5 - r() * 0.66,
          z = r() * 26
        if (Math.abs(z - 12) > 1.6)
          b(
            'rock',
            x,
            -0.33,
            z,
            0.231 + r() * 0.23,
            0.11 + r() * 0.28,
            0.317,
            j % 2 ? '#3c2d46' : '#ad5455',
          )
      }
      for (let j = 0; j < 37; j++) {
        const z = 5.5 + 0.392 * j
        b(
          'ball',
          5.87 + 0.197 * sin(j * 0.67),
          -0.403,
          z,
          0.186 + r() * 0.265,
          0.043,
          0.528,
          j % 3 ? '#ff863f' : '#ffc248',
          0,
          0,
          0,
          true,
        )
      }
    }
    if (!city) {
      for (const [x, z, h] of [
        [-6, 9, 1.84],
        [13, 10, 3.2],
        [5, 5, 1.6],
        [-10.32, 3.4, 2.2],
        [5.8, 16, 1.45],
        [-8.6, 17, 1.4],
      ])
        gem(x, z, h)
      for (const x of [-7.6, 7.6]) gem(x, -7.51, 1.98, 0)
      for (const [x, z] of [
        [-5, 16],
        [-5.8, 24.25],
      ]) {
        b('drum', x, -0.34, z, 1.37, 0.17, 1.37, white)
        if (x === -5) {
          b('box', x, -0.24, z, 2.07, 0.058, 1.54, '#f9839e')
          for (let j = -3; j <= 3; j++) b('box', x + 0.26 * j, -0.198, z, 0.08, 0.018, 1.52, white)
          for (let j = -2; j <= 2; j++) b('box', x, -0.194, z + 0.27 * j, 2.04, 0.02, 0.063, white)
          b('drum', x, -0.128, z, 0.411, 0.072, 0.411, white)
          for (let j = 0; j < 5; j++)
            b(
              'ball',
              x + sin(j * 1.26) * 0.214,
              -0.049,
              z + cos(j * 1.26) * 0.208,
              0.119,
              0.124,
              0.127,
              j % 2 ? '#ed4d62' : '#ffc87f',
            )
          continue
        }
        b('drum', x, 1.38, z, 0.37, 3.72, 0.37, rock)
        for (let i = 0; i < 28; i++) {
          const a = (tau * i) / 28
          b(
            'rock',
            x + 1.2 * cos(a),
            2.97 + r(),
            z + 1.23 * sin(a),
            1.22,
            1.21,
            1.23,
            fire ? (i % 2 ? '#d43b55' : '#f17c43') : i % 2 ? '#eafaff' : '#9edbff',
          )
          b(
            'ball',
            x + 1.65 * cos(a),
            1.86 + r(),
            z + 1.68 * sin(a),
            0.206,
            0.276,
            0.212,
            ['#ffe05b', '#ff5482', '#65ffd7'][i % 3],
          )
        }
      }
      for (const [x, z, radius] of [
        [2.5, 17.5, 1.59],
        [1.48, 25.58, 3.71],
      ]) {
        b('drum', x, -0.37, z, radius, 0.19, radius, rock)
        b(
          'drum',
          x,
          -0.293,
          z,
          radius - 0.17,
          0.1,
          radius - 0.17,
          z < 20 ? '#49f5e4' : fire ? '#8e4357' : '#9ec7e5',
        )
        b('rim', x, -0.22, z, radius - 0.19, radius - 0.19, radius - 0.19, gold, 0, 0, Math.PI / 2)
      }
      gem(2.5, 17.5, 1.97)
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8
        for (let k = 0; k < 17; k++) {
          const d = 0.29 + k * 0.056
          b(
            'ball',
            2.5 + sin(a) * d,
            0.21 + 0.49 * sin(k * 0.23),
            17.5 + cos(a) * d,
            0.054,
            0.089,
            0.048,
            k % 3 ? '#89fbff' : '#ffffff',
            0,
            0,
            0,
            true,
          )
        }
      }
      for (let i = 0; i < 19; i++) {
        const a = (i * tau) / 19
        b(
          'ice',
          2.5 + sin(a) * 1.57,
          -0.15,
          17.5 + cos(a) * 1.57,
          0.111,
          0.191,
          0.106,
          i % 2 ? gold : rock,
        )
      }
    }
  }
  // Three doors lead straight to the other offices. The central aisle is clear.
  for (const [i, to] of realms.filter((k) => k !== realm).entries()) {
    const [x, z] = gates[i],
      color = worlds[to].tint
    b('drum', x, -0.31, z, 0.98, 0.19, 0.72, rock)
    b('rim', x, 0.77, z, 0.914, 1.19, 0.914, gold)
    b('rim', x, 0.77, z, 0.845, 1.11, 0.88, color, 0, 0, 0, true)
    b('ball', x, 0.77, z, 0.812, 1.063, 0.116, city ? '#465f86' : '#443575')
    for (const s of [-1, 1]) b('ice', x + s * 0.853, 0.114, z + 0.086, 0.161, 0.633, 0.166, color)
    const disc = glyph(color)
    disc.position.set(x, 0.77, z + 0.136)
    disc.rotation.x = 0
    disc.scale.setScalar(1.64)
    const inner = glyph(city ? '#fff4dc' : color, true)
    inner.position.set(x, 0.77, z + 0.15)
    inner.rotation.x = 0
    inner.scale.setScalar(1.62)
    if (!city) {
      root.add(inner)
      effects.push(inner)
    } else {
      b('box', x, 0.83, z + 0.14, 0.038, 1.87, 0.045, gold)
      for (const u of [-1, 1]) {
        b('box', x + u * 0.36, 0.846, z + 0.155, 0.61, 1.09, 0.041, '#778aad')
        b('drum', x + u * 0.116, 0.72, z + 0.21, 0.036, 0.338, 0.036, gold)
      }
    }
    disc.visible = !city
    root.add(disc)
    effects.push(disc)
    label(root, x, 2.27, z, worlds[to].name, color)
    target(x, z, 1.9, 2.96, 'portal', worlds[to].name, to)
  }
  // Two walk-up landmarks on the eastern edge, away from the exit and portal paths.
  for (const [x, z, home] of [
    [5.58, 6.39, true],
    [5.58, 19.24, false],
  ]) {
    const name = home ? 'HOME' : 'DUNGEON'
    const stone = home ? '#ad6573' : rock
    const accent = home ? '#ffc387' : fire ? '#ff8654' : snow ? '#51fff9' : '#cd84ff'
    b('drum', x, -0.32, z, 1.26, 0.21, 1.13, stone)
    b('box', x, 0.71, z, 1.92, 1.87, 1.51, home ? '#ffdda3' : '#362146')
    b('box', x, 0.55, z + 0.77, 1, 1.39, 0.068, home ? '#854246' : '#20132d')
    for (const side of [-1, 1]) {
      b('box', x + side * 0.76, 0.74, z + 0.79, 0.26, 1.78, 0.27, stone)
      b('ice', x + side * 0.76, 1.76, z + 0.79, 0.21, 0.37, 0.21, accent, 0, 0, 0, true)
      b('box', x + side * 0.42, -0.04, z + 1, 0.76, 0.13, 0.63, gold)
    }
    if (home) {
      b('cone', x, 2.01, z, 1.62, 1.26, 1.52, fire ? '#b23952' : snow ? '#558fc9' : '#b95e89')
      b('ball', x + 0.29, 0.53, z + 0.83, 0.082, 0.082, 0.084, gold)
      b('rim', x, 1.37, z + 0.86, 0.25, 0.25, 0.25, gold)
      for (let j = 0; j < 5; j++)
        b(
          'ball',
          x + cos(j * 1.257) * 0.13,
          1.37 + sin(j * 1.257) * 0.13,
          z + 0.87,
          0.089,
          0.093,
          0.088,
          white,
        )
    } else {
      for (let j = 0; j < 7; j++)
        b(
          'box',
          x + 0.74 * cos((j * Math.PI) / 6),
          1.19 + 0.81 * sin((j * Math.PI) / 6),
          z + 0.72,
          0.39,
          0.42,
          0.41,
          stone,
          (j * Math.PI) / 6,
        )
      for (let j = 0; j < 3; j++)
        b('box', x, 0.41 + j * 0.27, z + 0.88, 0.74 - j * 0.26, 0.19, 0.061, accent, 0, 0, 0, true)
      b('ice', x, 1.41, z + 0.84, 0.22, 0.36, 0.15, gold)
    }
    label(root, x, 2.83, z, name, accent)
    target(x, z, 2.28, 3.18, home ? 'housing' : 'dungeon', name)
  }
  for (const [x, z, shop] of booths) {
    const accent = shop ? tone : '#fa7098'
    b('drum', x, -0.371, z, 1.37, 0.157, 1.37, rock)
    for (const s of [-1, 1]) {
      b('drum', x + s, 0.81, z, 0.074, 2.48, 0.074, gold)
      b('ball', x + s, 2.16, z, 0.158, 0.172, 0.168, white)
    }
    for (let i = -4; i <= 4; i++) {
      b('box', x + i * 0.255, 2.28, z - 0.25, 0.26, 0.12, 1.32, i % 2 ? white : accent, 0, 0, 0.16)
      b('ball', x + i * 0.255, 2.14, z + 0.397, 0.135, 0.18, 0.081, i % 2 ? white : accent)
    }
    b('box', x, 0.079, z + 0.57, 2.13, 0.83, 0.59, rock)
    b('box', x, 0.51, z + 0.57, 2.23, 0.103, 0.681, gold)
    for (let i = -2; i <= 2; i++) b('ice', x + i * 0.374, 0.21, z + 0.877, 0.095, 0.158, 0.073, accent)
    if (!shop) {
      b('ball', x, 1, z, 0.51, 0.441, 0.413, accent)
      for (const s of [-1, 1]) {
        b('ball', x + s * 0.183, 1, z + 0.383, 0.058, 0.09, 0.052, '#402550')
        b('cone', x + s * 0.32, 1.381, z, 0.148, 0.373, 0.141, gold, -s * 0.32)
      }
    }
    label(root, x, 2.83, z, shop ? world.npc : 'ARCADE', accent)
    target(x, z, 2.47, 3.61, shop ? 'shop' : 'arcade', shop ? world.npc : 'Arcade')
  }
  if (!forest) decorate({ b, r, snow, fire, city, gem })
  const npc = createCharacter(vendor(realm))
  npc.scale.setScalar(0.812)
  npc.position.set(booths[0][0], -0.255, booths[0][1])
  root.add(npc)
  finish()
  const n = snow ? 760 : fire ? 360 : 0,
    xyz = new Float32Array(n * 3),
    colors = new Float32Array(n * 3)
  const mist = new T.BufferGeometry()
  mist.setAttribute('position', new T.BufferAttribute(xyz, 3))
  for (let i = 0; i < n; i++)
    new T.Color(fire ? (i % 2 ? '#ffdf6d' : '#ff7b32') : '#ffffff').toArray(colors, i * 3)
  mist.setAttribute('color', new T.BufferAttribute(colors, 3))
  const flakes = new T.Points(
    mist,
    new T.PointsMaterial({
      size: snow ? 2.95 : 3.84,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    }),
  )
  flakes.frustumCulled = false
  if (n) root.add(flakes)
  return (t, p) => {
    cars.forEach((car, i) => {
      const s = i % 2 ? 1 : -1,
        z = ((t * 3.7 + i * 7.3) % 42) - 15
      car.position.set(8.77 + s * 1.04, -0.305, s * z + 6)
      car.rotation.y = s < 0 ? Math.PI : 0
    })
    if (snow) flakes.material.opacity = 0.62 + 0.33 * Math.sin(t * 0.44)
    npc.userData.animate(t, 'wave')
    effects.forEach((v, i) => (v.rotation.z = t * (i % 2 ? -0.71 : 0.48)))
    for (let i = 0; i < n; i++) {
      const f = (i * 0.618 + t * (fire ? 0.47 : 0.28)) % 1
      if (fire && i % 3) {
        const [x, z, h] = volcano[i % 4]
        xyz.set([x + sin(i * 7) * f * 4, h + f * (1 - f) * 14, z + cos(i * 7) * f * 4], i * 3)
      } else {
        xyz[i * 3] = p.x + (((i * 0.4371) % 1) - 0.5) * 27 + 3 * sin(t * 0.78 + f + i * 0.08)
        xyz[i * 3 + 1] = -0.38 + 8 * (fire ? f : 1 - f)
        xyz[i * 3 + 2] = p.z + (((i * 0.16327) % 1) - 0.5) * 26
      }
    }
    mist.attributes.position.needsUpdate = true
  }
}
