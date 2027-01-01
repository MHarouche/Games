import * as T from 'three'
import {
  Craft,
  group,
  blend,
  gold,
  light,
  milk,
  tau,
  PI,
  sin,
  cos,
  sides,
  abs,
  spring,
} from './craft.js'

function mantle(chest, p, id) {
  const train = new Craft(),
    trim = new Craft(),
    male = id === 2
  const fold = (a, t) => {
    const c = cos(a)
    const k = 1 - t,
      edge = male ? 0.65 : 0.9
    const long = male
      ? 1.86 + 0.425 * cos(a * 5) - 0.19 * cos(a)
      : id === 1
        ? 1.28 - 0.88 * sin(a) + 0.17 * cos(4 * a)
        : edge + (0.5 - 0.5 * c) * (male ? 0.88 : 1.34) + 0.083 * cos(8 * a)
    const spread = (male ? 0.41 : 0.308) + ((male ? 0.237 : 0.43) + 0.043 * cos(a * 12)) * pow14(k)
    return [sin(a) * spread * (1 + 0.46 * k), 0.524 - long * k, c * spread * 0.82 - 0.286 * k * k]
  }
  function pow14(x) {
    return Math.pow(x, 1.42)
  }
  for (let i = 0; i < 9; i++) {
    const border = male ? 0.52 : 0.886,
      a = border + (i * (tau - 2 * border)) / 9,
      b = border + ((i + 1) * (tau - 2 * border)) / 9
    train.rings(
      20,
      13,
      (ph, t) => {
        const u = (1 - cos(ph)) * 0.5,
          theta = a + (b - a) * u
        const [x, y, z] = fold(theta, t)
        return [x, y - 0.155 * sin(u * PI) * (1 - t), z + 0.025 * sin(ph)]
      },
      (t) =>
        blend(
          male ? (i % 3 === 0 ? p.trim : p.dark) : id === 1 && i < 2 ? milk : i % 2 ? p.trim : p.dress,
          p.dark,
          0.09 + 0.79 * t,
        ),
    )
    const arc = Array.from({ length: 9 }, (_, j) => {
      const u = j / 8,
        [x, y, z] = fold(a + (b - a) * u, 0)
      return [x, y - 0.155 * sin(PI * u), z]
    })
    train.piping(gold, 0.019, ...arc)
    const seam = Array.from({ length: 9 }, (_, j) => fold(a, j / 8))
    train.piping(i % 2 ? gold : light, 0.012, ...seam)
    const [x, y, z] = arc[4]
    if (!male) {
      train.gem(p.jewel, x, y + 0.07, z, 0.049)
      train.bead(light, x, y - 0.062, z, 0.027)
    }
  }
  const pane = train.mount(chest, 0, false)
  const flex = spring(pane, 73)
  const skirt = new Craft()
  for (let j = 0; j < (male ? 0 : 3); j++) {
    const at = (a, t) => {
      const k = 1 - t,
        r = 0.328 + (0.136 + j * 0.031) * k + 0.032 * cos(12 * a) * k
      const y =
        0.519 -
        (0.742 - j * 0.083) * k -
        (0.06 + 0.045 * cos(8 * a)) * k +
        (id === 1 ? 0.229 * sin(a) * k : 0)
      return [r * sin(a) * 1.23, y, r * 0.795 * cos(a)]
    }
    skirt.rings(96, 8, at, (t) => blend([p.cloth, p.trim, p.dress][j], p.dark, 0.5 * t))
    skirt.piping(
      j === 0 ? light : gold,
      0.016,
      ...Array.from({ length: 97 }, (_, i) => at((i * tau) / 96, 0)),
    )
    if (j === 2)
      for (let i = 0; i < 12; i++) {
        const a = (i * tau) / 12
        const [x, y, z] = at(a, 0)
        skirt.oval(light, x, y + 0.064, z, 0.019, 0.069, 0.027, 0, 0, a, 6)
      }
  }
  skirt.mount(chest)
  for (const s of sides) {
    trim.piping(
      gold,
      0.024,
      [0, 0.56, 0.249],
      [0.25 * s, 0.479, 0.185],
      [s * 0.366, 0.51, 0.086],
      [s * 0.315, 0.552, -0.094],
    )
    for (let i = 0; i < 11; i++)
      trim.bead(
        i % 3 ? light : gold,
        0.041 * i * s,
        0.532 - 0.163 * sin(i * 0.3),
        0.253 - 0.099 * (i / 10) ** 2,
        0.017,
      )
    if (!male) trim.oval(p.trim, 0.136 * s, 0.471, 0.255, 0.159, 0.093, 0.05, s * 0.286)
    trim.piping(
      gold,
      0.012,
      [s * 0.084, 0.486, 0.29],
      [s * 0.179, 0.509, 0.288],
      [s * 0.205, 0.461, 0.289],
      [s * 0.096, 0.462, 0.285],
    )
  }
  if (male) {
    trim.lathe(p.dark, [
      [-0.156, 0.408, 0.239],
      [0.126, 0.453, 0.258],
      [0.467, 0.348, 0.235],
    ])
    trim.lathe('#392230', [
      [0.327, 0.399, 0.268],
      [0.453, 0.361, 0.261],
    ])
    for (const s of sides) {
      trim.piping(gold, 0.016, [s * 0.37, 0.434, 0.081], [s * 0.246, 0.432, 0.216], [0, 0.44, 0.266])
      trim.piping(gold, 0.013, [s * 0.244, 0.307, 0.219], [0, 0.29, 0.264])
    }
  }
  trim.gem(p.jewel, 0, male ? 0.365 : 0.483, 0.304, 0.089)
  trim.mount(chest, 2, false)
  return flex
}
function limb(p, id, s, base) {
  const male = id === 2
  const upper = group(base, s * (male ? 0.532 : 0.402), 1.198, 0)
  const lower = group(upper, 0, -0.669, 0.006)
  const wrist = group(lower, 0, -0.634, 0.022)
  const a = new Craft(),
    b = new Craft(),
    c = new Craft(),
    armor = new Craft()
  a.lathe(male ? p.dark : p.skin, [
    [-0.719, 0.085, 0.088],
    [-0.591, 0.079, 0.091],
    [-0.364, 0.104, 0.11],
    [-0.131, 0.139, 0.119],
    [0.02, 0.106, 0.107],
  ])
  a.lathe(
    (t) => blend(p.dress, male ? p.dark : p.cloth, t),
    [
      [-0.408, 0.103, 0.115],
      [-0.357, 0.144, 0.141],
      [-0.291, 0.174, 0.175],
      [-0.123, 0.169, 0.16],
      [0.04, 0.156, 0.16],
      [0.103, 0.091, 0.111],
    ],
  )
  for (const [y, w] of [
    [-0.401, 0.112],
    [-0.344, 0.155],
    [0.027, 0.161],
  ]) {
    a.lathe(gold, [
      [y - 0.014, w, w],
      [y + 0.014, w, w],
    ])
  }
  a.oval(male ? p.dark : p.cloth, 0, -0.045, 0, 0.165, 0.139, 0.151)
  for (let i = 0; i < 3; i++)
    a.oval(
      i === 1 ? gold : p.dress,
      s * (0.08 + i * 0.049),
      0.047 - i * 0.021,
      0,
      0.143,
      0.056,
      0.169,
      -s * 0.46,
    )
  a.gem(p.jewel, s * 0.086, -0.111, 0.142, 0.046)
  a.oval(male ? p.dark : p.skin, 0, -0.673, 0, 0.092, 0.093, 0.091)
  a.mount(upper)
  b.lathe(male ? p.dark : p.skin, [
    [-0.614, 0.063, 0.062, 0.018],
    [-0.461, 0.071, 0.071],
    [-0.168, 0.097, 0.094],
    [0.023, 0.083, 0.082],
  ])
  b.lathe(
    (t) => blend(p.dark, p.dress, t),
    [
      [-0.641, 0.072, 0.068, 0.02],
      [-0.518, 0.09, 0.081, 0.016],
      [-0.244, 0.102, 0.105],
      [-0.119, 0.122, 0.123],
      [-0.059, 0.114, 0.11],
    ],
  )
  for (const y of [-0.583, -0.538, -0.114])
    b.oval(gold, 0, y, 0.012, y < -0.5 ? 0.097 : 0.128, 0.019, y < -0.5 ? 0.083 : 0.13)
  b.gem(p.jewel, 0, -0.262, 0.109, 0.039)
  for (const side of sides)
    b.piping(
      gold,
      0.009,
      [side * 0.076, -0.124, 0.096],
      [0, -0.218, 0.111],
      [side * 0.037, -0.344, 0.099],
      [0, -0.522, 0.103],
    )
  b.mount(lower)
  c.oval(p.dark, 0, -0.082, 0, 0.083, 0.126, 0.061)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.037 * s
    c.sweep(i === 3 ? p.trim : p.dress, [
      [x, -0.115, 0, 0.021],
      [x, -0.189, 0.014, 0.022],
      [x, -0.241 + 0.014 * abs(i - 1), 0.054, 0.017],
      [x, -0.249 + 0.014 * abs(i - 1), 0.062, 0],
    ])
  }
  c.sweep(p.dark, [
    [-s * 0.044, -0.035, 0.011, 0.032],
    [-s * 0.089, -0.097, 0.056, 0.032],
    [-s * 0.084, -0.157, 0.093, 0.017],
  ])
  c.mount(wrist)
  return { upper, lower, wrist }
}
function leg(p, id, s, base) {
  const male = id === 2
  const thigh = group(base, s * (male ? 0.208 : 0.189), 0.026, 0)
  const calf = group(thigh, 0, -1.31, 0.049)
  const foot = group(calf, 0, -1.249, -0.045)
  const a = new Craft(),
    b = new Craft(),
    shoe = new Craft()
  a.lathe(
    (t) => blend(p.dark, male ? p.dress : '#613d5f', 0.58 * t),
    [
      [-1.33, 0.108, 0.117, 0.049],
      [-1.171, 0.119, 0.132, 0.039],
      [-0.928, 0.14, 0.159, 0.015],
      [-0.594, 0.169, 0.18, 0.006],
      [-0.316, 0.18, 0.19],
      [0.091, 0.165, 0.188],
    ],
  )
  a.oval(p.dark, 0, -1.31, 0.053, 0.117, 0.119, 0.124)
  if (!male)
    for (const [y, r] of [
      [-0.584, 0.169],
      [-0.546, 0.174],
      [-1.13, 0.132],
    ]) {
      a.lathe(gold, [
        [y - 0.012, r, r + 0.016, y < -0.8 ? 0.043 : 0.011],
        [y + 0.012, r, r + 0.016, y < -0.8 ? 0.043 : 0.011],
      ])
    }
  if (!male) {
    a.oval(p.trim, 0, -0.536, 0.014, 0.178, 0.032, 0.191)
    a.gem(p.jewel, 0, -0.567, 0.197, 0.053)
  }
  if (male) {
    a.lathe(p.dark, [
      [-1.291, 0.141, 0.168, 0.045],
      [-1.04, 0.151, 0.171, 0.029],
      [-0.624, 0.177, 0.197, 0.012],
      [-0.241, 0.198, 0.209],
      [0.084, 0.201, 0.22],
    ])
  }
  a.mount(thigh)
  b.lathe(
    (t) => blend(p.dark, p.dress, t * t),
    [
      [-1.29, 0.093, 0.117, -0.039],
      [-1.127, 0.086, 0.095, -0.046],
      [-0.87, 0.092, 0.115, -0.045],
      [-0.474, 0.146, 0.142, -0.061],
      [-0.268, 0.141, 0.139, -0.041],
      [-0.087, 0.126, 0.127, -0.016],
      [0.008, 0.108, 0.116],
    ],
  )
  b.lathe(p.trim, [
    [-0.269, 0.149, 0.145, -0.044],
    [-0.186, 0.162, 0.152, -0.03],
    [-0.104, 0.161, 0.157, -0.017],
  ])
  for (const [y, r, z] of [
    [-0.254, 0.156, -0.038],
    [-0.096, 0.167, -0.017],
    [-1.082, 0.095, -0.047],
    [-1.018, 0.097, -0.045],
  ])
    b.oval(gold, 0, y, z, r, 0.025, r + 0.008)
  for (const side of sides)
    b.piping(
      gold,
      0.012,
      [side * 0.131, -0.128, 0.068],
      [side * 0.046, -0.259, 0.124],
      [side * 0.091, -0.414, 0.064],
      [0, -0.781, 0.086],
      [side * 0.069, -1.025, 0.037],
    )
  b.gem(p.jewel, 0, -0.205, 0.118, 0.054)
  b.mount(calf)
  shoe.oval(p.dark, 0, -0.109, 0.074, 0.112, 0.16, 0.211, 0, 0.39)
  shoe.oval(p.dress, 0, -0.185, 0.189, 0.124, 0.093, 0.225)
  shoe.oval(p.dark, 0, -0.193, 0.348, 0.085, 0.061, 0.086)
  shoe.piping(gold, 0.01, [-0.092, -0.204, 0.316], [0, -0.151, 0.348], [0.092, -0.204, 0.316])
  shoe.oval('#29192e', 0, -0.251, 0.24, 0.126, 0.047, 0.179)
  shoe.oval(gold, 0, -0.225, -0.06, 0.062, 0.094, 0.069)
  shoe.gem(p.jewel, 0, -0.116, 0.236, 0.042)
  shoe.mount(foot)
  return { thigh, calf, foot }
}
export function body(root, p, id) {
  const male = id === 2
  const hips = group(root, 0, 2.85, 0)
  const chest = group(hips)
  const m = new Craft(),
    orn = new Craft()
  m.lathe(p.skin, [
    [1.016, 0.246, 0.186],
    [1.163, 0.195, 0.152],
    [1.248, 0.122, 0.113],
    [1.576, 0.127, 0.121],
  ])
  m.lathe(
    (t) => blend(p.dark, p.dress, t),
    [
      [0.15, 0.424, 0.259],
      [0.324, 0.388, 0.243],
      [0.54, 0.319, 0.204],
      [0.728, 0.296, 0.204],
      [0.91, 0.352, 0.239],
      [1.062, 0.398, 0.25],
      [1.178, male ? 0.462 : 0.417, 0.218],
      [1.241, 0.298, 0.154],
      [1.292, 0.148, 0.131],
    ],
  )
  m.lathe(p.trim, [
    [1.236, 0.178, 0.149],
    [1.291, 0.153, 0.144],
    [1.363, 0.144, 0.137],
  ])
  for (const y of [1.274, 1.352]) m.oval(gold, 0, y, 0, 0.155, 0.016, 0.149)
  for (const s of sides) {
    m.sweep(p.cloth, [
      [s * 0.335, 1.213, 0.073, 0.071, 0.032],
      [s * 0.256, 1.158, 0.184, 0.119, 0.041],
      [s * 0.124, 1.023, 0.256, 0.107, 0.042],
      [0, 0.841, 0.237, 0.013, 0.012],
    ])
    m.sweep(p.trim, [
      [0, 1.126, 0.261, 0.061, 0.055],
      [s * 0.144, 1.161, 0.284, 0.09, 0.036],
      [s * 0.216, 1.201, 0.255, 0.012, 0.026],
    ])
    orn.piping(
      gold,
      0.012,
      [s * 0.332, 1.202, 0.158],
      [s * 0.244, 1.063, 0.236],
      [0, 0.851, 0.243],
      [s * 0.118, 0.61, 0.205],
      [0, 0.548, 0.224],
    )
    orn.piping(
      gold,
      0.012,
      [s * 0.299, 0.521, 0.096],
      [s * 0.224, 0.768, 0.154],
      [s * 0.273, 0.938, 0.182],
      [s * 0.394, 1.18, 0.106],
    )
    for (let i = 0; i < 6; i++)
      orn.bead(
        light,
        s * (0.033 + i * 0.038),
        1.201 - 0.081 * sin(i * 0.51),
        0.273 - 0.058 * (i / 5) ** 2,
        0.022,
      )
    for (let i = 0; i < 3; i++)
      orn.piping(
        gold,
        0.008,
        [s * 0.088, 0.82 - 0.074 * i, 0.212],
        [0, 0.786 - 0.074 * i, 0.228],
        [-s * 0.092, 0.741 - 0.074 * i, 0.216],
      )
  }
  orn.gem(p.jewel, 0, 1.119, 0.307, 0.088)
  orn.gem(light, 0, 0.987, 0.316, 0.033)
  if (male) {
    m.lathe(
      (t) => blend(p.dress, p.dark, t),
      [
        [0.373, 0.366, 0.268],
        [0.754, 0.374, 0.252],
        [1.124, 0.503, 0.269],
        [1.206, 0.514, 0.202],
        [1.28, 0.193, 0.168],
      ],
    )
    for (const side of sides) {
      m.sweep(p.trim, [
        [0.34 * side, 1.47, -0.095, 0.008, 0.008],
        [0.301 * side, 1.277, 0.112, 0.113, 0.063],
        [0.233 * side, 1.009, 0.248, 0.11, 0.038],
        [0.057 * side, 0.587, 0.257, 0.024, 0.02],
      ])
      orn.piping(
        gold,
        0.014,
        [0.356 * side, 1.45, -0.092],
        [0.296 * side, 1.268, 0.186],
        [0.194 * side, 1.02, 0.303],
        [0.057 * side, 0.579, 0.285],
      )
      for (let j = 0; j < 4; j++) orn.bead(light, side * 0.132, 0.519 + j * 0.103, 0.256, 0.024)
      for (let k = 0; k < 3; k++)
        m.oval(
          milk,
          0.043 * side,
          1.163 - 0.077 * k,
          0.332 - 0.03 * k,
          0.12 - 0.021 * k,
          0.079,
          0.043,
          side * 0.376,
        )
    }
    orn.gem(p.jewel, 0, 1.191, 0.374, 0.074)
  } else if (id === 1) {
    m.sweep(milk, [
      [-0.743, 0.574, -0.178, 0.013, 0.014],
      [-0.617, 0.83, 0.157, 0.182, 0.072],
      [-0.485, 1.114, 0.11, 0.234, 0.108],
      [-0.277, 1.208, 0.169, 0.125, 0.069],
      [0.283, 1.057, 0.194, 0.061, 0.052],
      [0.518, 0.946, 0.086, 0.044, 0.02],
    ])
    orn.piping(
      gold,
      0.014,
      [-0.734, 0.601, -0.098],
      [-0.669, 0.898, 0.241],
      [-0.441, 1.16, 0.263],
      [-0.29, 1.236, 0.236],
    )
    for (let i = 0; i < 4; i++) {
      m.oval(
        i % 2 ? p.trim : p.dress,
        -0.489 - 0.061 * i,
        1.176 - 0.094 * i,
        0.198,
        0.099,
        0.198,
        0.046,
        -0.53,
      )
      orn.piping(
        light,
        0.013,
        [-0.418 - 0.058 * i, 1.34 - 0.094 * i, 0.232],
        [-0.548 - 0.059 * i, 1.081 - 0.094 * i, 0.251],
      )
    }
    orn.gem(p.jewel, -0.372, 1.21, 0.279, 0.102)
    orn.piping(
      '#8b542e',
      0.039,
      [-0.371, 0.497, 0.114],
      [-0.18, 0.686, 0.204],
      [0.177, 0.919, 0.256],
      [0.423, 1.171, 0.154],
    )
  } else {
    for (const s of sides) {
      m.sweep(p.trim, [
        [s * 0.061, 1.126, 0.362, 0.038, 0.026],
        [s * 0.171, 1.15, 0.334, 0.097, 0.054],
        [s * 0.312, 1.131, 0.244, 0.118, 0.048],
        [s * 0.27, 1.104, 0.235, 0.028, 0.021],
      ])
      m.sweep(p.trim, [
        [s * 0.045, 1.115, 0.354, 0.026, 0.022],
        [s * 0.169, 1.038, 0.334, 0.057, 0.035],
        [s * 0.287, 0.939, 0.223, 0.053, 0.027],
        [s * 0.323, 0.881, 0.236, 0.003, 0.002],
      ])
      orn.piping(
        light,
        0.009,
        [s * 0.073, 1.143, 0.377],
        [s * 0.181, 1.201, 0.365],
        [s * 0.323, 1.213, 0.247],
      )
      orn.flower(0.28 * s, 0.451, 0.236, 0.061, '#ffe5e1')
    }
    orn.gem(p.jewel, 0, 1.121, 0.398, 0.076)
  }
  m.mount(chest)
  orn.mount(chest, 2, false)
  const flow = mantle(chest, p, id)
  const arms = sides.map((s) => limb(p, id, s, chest))
  const legs = sides.map((s) => leg(p, id, s, hips))
  return { hips, chest, arms, legs, flow }
}
