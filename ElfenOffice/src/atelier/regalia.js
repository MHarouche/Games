import * as T from 'three'
import { Craft, group, blend, gold, light, milk, tau, PI, sin, cos, sides } from './craft.js'

function fairyWing(node, p) {
  const rim = new Craft()
  for (let j = 0; j < 4; j++) {
    const color = ['#ffb9e3', '#efa8fc', '#e1a3ff', '#847cee'][j]
    const angle = [0.697, 0.263, -0.183, -0.674][j]
    const span = [2.52, 2.11, 1.733, 1.407][j],
      size = [0.371, 0.285, 0.315, 0.282][j]
    function at(t, u, z = 0) {
      const x = t * span,
        y =
          size *
          (u * Math.pow(Math.max(0, sin(PI * t)), 0.88) * (0.543 + 0.86 * t) - 0.488 * sin(t * PI))
      return [
        cos(angle) * x - sin(angle) * y,
        sin(angle) * x + cos(angle) * y,
        -0.257 * t + z - 0.605 * (1 - Math.exp(-10 * t)),
      ]
    }
    const vertices = [],
      rgb = [],
      indices = []
    for (let i = 0; i <= 32; i++) {
      const t = i / 32
      for (let k = 0; k <= 6; k++) {
        const r = k / 3 - 1
        vertices.push(...at(t, r, 0.084 * (1 - r * r) * sin(t * PI)))
        rgb.push(
          ...blend(
            j < 2 ? '#7453d1' : '#982aac',
            Math.abs(r) > 0.7 ? milk : color,
            0.15 + 0.78 * t,
          ).toArray(),
        )
        const f = i * 7 + k
        if (i < 32 && k < 6) indices.push(f, f + 1, f + 7, f + 7, f + 1, f + 8)
      }
    }
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    geometry.setIndex(indices)
    node.add(
      new T.Mesh(
        geometry,
        new T.MeshBasicMaterial({
          vertexColors: true,
          side: T.DoubleSide,
          transparent: true,
          opacity: 0.77,
          depthWrite: false,
        }),
      ),
    )
    for (const s of sides) {
      rim.piping(
        j % 2 ? light : '#fff5fc',
        0.017,
        ...Array.from({ length: 14 }, (_, i) => at(i / 13, s)),
      )
      rim.piping(
        '#fff2fa',
        0.009,
        ...[at(0.1, 0, 0.033), at(0.54, 0.25 * s, 0.09), at(0.73, 0.727 * s, 0.059), at(0.959, 0, 0.02)],
      )
      rim.piping(
        '#ffcfad',
        0.009,
        ...[at(0.36, 0, 0.092), at(0.57, 0.69 * s, 0.054), at(0.68, 0.99 * s, 0.009)],
      )
      for (let i = 0; i < 5; i++)
        rim.bead(milk, ...at(0.912 - i * 0.051, 0.852 * s, 0.048), 0.015 + i * 0.003)
    }
    rim.piping(milk, 0.012, at(0.12, 0, 0.031), at(0.49, 0, 0.095), at(0.787, 0, 0.064), at(1, 0))
    const [x, y, z] = at(0.784, 0, 0.127)
    rim.oval(light, x, y, z, 0.078, 0.133, 0.027, angle - PI / 2, 0, 0, 5)
    rim.oval(p.jewel, x, y, z + 0.022, 0.05, 0.094, 0.024, angle - PI / 2, 0, 0, 5)
  }
  rim.gem(p.jewel, 0.222, 0.036, -0.37, 0.145)
  rim.mount(node, 2, false)
}
function batWing(node, p) {
  const m = new Craft()
  const tips = [
    [2.12, 0.487, -0.37],
    [1.842, -0.124, -0.341],
    [1.266, -0.619, -0.29],
    [0.655, -0.833, -0.161],
    [0.087, -0.344, 0],
  ]
  const tip = (i, u, t) => {
    const a = tips[i],
      b = tips[i + 1]
    const x = (1 - u) * a[0] + u * b[0],
      y = (1 - u) * a[1] + u * b[1] + 0.23 * sin(u * PI)
    return [
      (1 - t) * x + t * 1.067,
      (1 - t) * y + t * 1.138,
      (1 - t) * ((1 - u) * a[2] + u * b[2]) - 0.117 * sin(t * PI) * sin(PI * u) - 0.235 * t,
    ]
  }
  for (let i = 0; i < 4; i++) {
    m.rings(
      24,
      12,
      (a, t) => {
        const f = tip(i, (1 + sin(a)) * 0.5, t)
        f[2] += 0.022 * cos(a)
        return f
      },
      (t) => blend('#b62f53', '#34112d', t),
    )
    m.piping(p.dark, 0.036, tip(i, 0, 0), tip(i, 0, 0.56), tip(i, 0, 1))
    m.piping('#d58c71', 0.012, ...Array.from({ length: 9 }, (_, j) => tip(i, j / 8, 0)))
  }
  m.sweep(p.dark, [
    [0.034, -0.36, 0, 0.026],
    [0.167, 0.212, -0.124, 0.088],
    [0.79, 0.84, -0.156, 0.106],
    [1.064, 1.149, -0.233, 0.083],
    [1.82, 0.802, -0.312, 0.045],
    [2.13, 0.48, -0.343, 0],
  ])
  m.sweep(gold, [
    [0.999, 1.071, -0.19, 0.068],
    [1.06, 1.274, -0.182, 0.046],
    [1.183, 1.392, -0.199, 0],
  ])
  m.gem(p.jewel, 1.068, 1.077, -0.134, 0.087)
  m.mount(node)
}
export function regalia(rig, p, id) {
  const wings = []
  if (id !== 1)
    for (const s of sides) {
      const node = group(rig.chest, s * 0.229, 1.021, -0.355)
      node.scale.set(s * (id === 0 ? 1.43 : 1.22), 1.066, 1)
      if (id === 0) fairyWing(node, p)
      else batWing(node, p)
      wings.push(node)
    }
  const prop = group(rig.arms[1].wrist, 0.04, -0.162, 0.093)
  const m = new Craft()
  if (id === 0) {
    m.piping(gold, 0.031, [0, -1.27, 0], [0, 0.03, 0], [0, 0.928, 0], [0.052, 1.23, 0])
    for (const s of sides) {
      m.piping(
        light,
        0.032,
        [0, 0.822, 0],
        [s * 0.119, 1.028, 0],
        [s * 0.252, 1.265, 0],
        [s * 0.233, 1.483, 0],
        [0, 1.555, 0],
      )
      m.oval(gold, s * 0.199, 1.13, 0, 0.062, 0.184, 0.042, -s * 0.86)
    }
    m.gem(p.jewel, 0, -1.29, 0, 0.075)
    m.flower(0, 1.355, 0, 0.204, '#ff92b1')
    m.gem('#ef2f77', 0, 1.355, 0.114, 0.078)
    m.gem(light, 0, 1.651, 0, 0.08)
  } else if (id === 1) {
    for (const s of sides) {
      m.sweep(
        (t) => blend(gold, p.trim, t),
        [
          [0, 0, 0, 0.046],
          [0.13, s * 0.45, 0, 0.071],
          [0.06, s * 0.752, 0, 0.078],
          [-0.186, s * 1.187, 0, 0.052],
          [-0.144, s * 1.537, 0, 0.003],
        ],
      )
      m.piping(
        gold,
        0.017,
        [0.039, 0, 0.083],
        [0.177, s * 0.45, 0.044],
        [0.082, s * 0.726, 0.052],
        [-0.17, s * 1.281, 0.031],
      )
      for (let j = 0; j < 3; j++)
        m.oval(
          j === 1 ? light : gold,
          0.112 + j * 0.045,
          s * (0.47 + j * 0.107),
          0,
          0.065,
          0.184,
          0.034,
          -s * 0.43,
        )
      m.gem(p.jewel, 0.122, s * 0.382, 0.081, 0.072)
    }
    m.piping(milk, 0.008, [-0.17, -1.491, 0], [-0.23, 0, 0], [-0.17, 1.491, 0])
  } else {
    m.piping(p.dark, 0.031, [0, -0.81, 0], [0, 0, 0], [0, 0.91, 0])
    m.gem(p.jewel, 0, 0.944, 0, 0.112)
    for (const s of sides)
      m.sweep(gold, [
        [0, 0.746, 0, 0.061],
        [s * 0.176, 0.94, 0, 0.031],
        [s * 0.104, 1.22, 0, 0],
      ])
  }
  m.mount(prop, 2)
  return { wings, prop }
}
