import * as THREE from 'three'

const { PI, sin, cos, sqrt, max } = Math
const tau = PI * 2
const cream = '#fff4d5',
  gold = '#ffb637',
  ink = '#401e30',
  leather = '#7c4030'
const rose = '#ff6874',
  petal = '#ff96ab',
  leaf = '#87c83f',
  pine = '#287451'
const tint = (base, color, ratio) => new THREE.Color(base).lerp(new THREE.Color(color), ratio)
const dark = (color, scale) => new THREE.Color(color).multiplyScalar(scale)
const vec = (x, y, z) => new THREE.Vector3(x, y, z)
const front = vec(0, 0, 1)
const sides = [-1, 1]

// Each independently moving part is one mesh, including all of its decorations.
export class Sculpture {
  xyz = []
  rgb = []
  indices = []

  // Wrap a series of rings into a smooth surface. The first and last rings
  // can contract to points so the same operation works for hair, petals, etc.
  rings(n, steps, sample, color, caps = false) {
    let i = this.xyz.length / 3
    if (caps) {
      const end = i + n * steps
      for (let k = 1; k < n - 1; k++) {
        this.indices.push(i, i + k + 1, i + k, end, end + k, end + k + 1)
      }
    }
    for (let j = 0; j <= steps; j++) {
      const t = j / steps
      const c = new THREE.Color(typeof color === 'function' ? color(t) : color)
      for (let k = 0; k < n; k++, i++) {
        const p = sample((k * tau) / n, t, j)
        this.xyz.push(...p)
        this.rgb.push(c.r, c.g, c.b)
        if (j < steps) {
          const next = k + 1 === n ? i + 1 - n : i + 1
          this.indices.push(i, next, i + n, next, next + n, i + n)
        }
      }
    }
  }

  oval(color, x, y, z, rx, ry, rz, roll = 0, pitch = 0, yaw = 0, n = 10) {
    const rot = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ'))
    const v = new THREE.Vector3()
    this.rings(
      n,
      Math.ceil(n * 0.6),
      (a, t) => {
        const radius = max(0.0001, sin(t * PI))
        v.set(rx * radius * sin(a), -ry * cos(t * PI), rz * radius * cos(a)).applyQuaternion(rot)
        return [x + v.x, y + v.y, z + v.z]
      },
      color,
    )
  }

  // Catmull-Rom sweep with independently varying width and thickness.
  sweep(color, path, n = 8, guide = front, density = 3) {
    const length = path.length - 1
    const steps = length * density
    const spine = []
    for (let j = 0; j <= steps; j++) {
      const i = Math.min(length - 1, Math.floor(j / density))
      const t = j / density - i
      const a = path[max(i - 1, 0)],
        b = path[i],
        c = path[i + 1],
        d = path[Math.min(i + 2, length)]
      const interp = (key) =>
        b[key] +
        0.5 *
          t *
          (c[key] -
            a[key] +
            t *
              (2 * a[key] -
                5 * b[key] +
                4 * c[key] -
                d[key] +
                t * (3 * (b[key] - c[key]) + d[key] - a[key])))
      const width = max(0.0001, interp(3))
      spine.push({
        center: vec(interp(0), interp(1), interp(2)),
        width,
        depth: b.length > 4 ? max(0.0001, interp(4)) : width,
      })
    }
    spine.forEach((ring, i) => {
      const tangent = spine[Math.min(i + 1, steps)].center
        .clone()
        .sub(spine[max(i - 1, 0)].center)
        .normalize()
      const across = tangent.clone().cross(guide).normalize()
      ring.v = across.clone().cross(tangent).multiplyScalar(ring.depth)
      ring.u = across.multiplyScalar(ring.width)
    })
    this.rings(
      n,
      steps,
      (a, t, i) => {
        const { center, u, v } = spine[i]
        return center.clone().addScaledVector(u, sin(a)).addScaledVector(v, cos(a)).toArray()
      },
      color,
      true,
    )
  }

  make(parent, material, x = 0, y = 0, z = 0) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.rgb, 3))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    const m = new THREE.Mesh(g, material)
    m.position.set(x, y, z)
    m.castShadow = true
    parent.add(m)
    return m
  }
}

export function petModel(type) {
  const m = new Sculpture(),
    bird = type === 'macaw',
    ghost = type === 'samara',
    penguin = type === 'penguin',
    ferret = type === 'ferret'
  const fur = bird
      ? '#3267f1'
      : ghost
        ? '#251930'
        : penguin
          ? '#23364d'
          : ferret
            ? '#b08569'
            : '#c76639',
    eyes = '#20172d'
  m.oval(fur, 0, 0.279, 0, 0.211, 0.258, ferret ? 0.313 : 0.192)
  m.oval(ghost ? '#e7dbff' : cream, 0, 0.263, 0.093, 0.155, 0.223, 0.127)
  m.oval(fur, 0, 0.511, 0.056, 0.248, 0.225, 0.234)
  if (ghost) {
    m.oval('#eadffc', 0, 0.479, 0.174, 0.191, 0.172, 0.145)
    for (let i = -5; i <= 5; i++)
      m.sweep(fur, [
        [0.025 * i, 0.723, 0.129, 0.063],
        [0.042 * i, 0.58, 0.238, 0.06],
        [0.044 * i + 0.052, 0.35 + 0.14 * cos(i), 0.286, 0.044],
        [0.061 * i, 0.213 + 0.15 * cos(i), 0.297, 0],
      ])
    m.rings(
      24,
      4,
      (a, t) => [
        sin(a) * (0.28 - t * 0.114),
        0.06 + t * 0.351 + 0.052 * cos(a * 5),
        cos(a) * (0.28 - t * 0.114),
      ],
      '#ded4ff',
    )
  }
  if (ferret) m.oval('#714344', 0, 0.503, 0.236, 0.234, 0.093, 0.064)
  for (const s of sides) {
    if (!ghost && !penguin && !bird) {
      m.oval(fur, 0.154 * s, 0.685, 0.061, 0.087, 0.12, 0.08)
      m.oval('#ffb89e', 0.154 * s, 0.689, 0.112, 0.055, 0.084, 0.041)
    }
    if (penguin) m.oval(cream, s * 0.089, 0.493, 0.232, 0.119, 0.132, 0.046)
    m.oval(ghost ? '#f94c71' : eyes, s * 0.096, 0.525, ghost ? 0.322 : 0.285, 0.038, 0.054, 0.025)
    m.oval('#fff9ed', s * 0.096 - 0.014, 0.55, ghost ? 0.343 : 0.31, 0.014, 0.018, 0.008)
    if (!ghost) {
      m.oval(bird || penguin ? '#ffaa39' : fur, s * 0.116, 0.069, 0.068, 0.09, 0.066, 0.129)
      m.oval(fur, s * 0.197, 0.307, 0.008, 0.064, 0.158, 0.098, s * 0.32)
      m.oval('#fa8893', s * 0.147, 0.459, 0.246, 0.046, 0.024, 0.024)
    }
  }
  if (!bird && !penguin && !ghost) {
    m.sweep(fur, [
      [0, 0.131, -0.104, 0.048],
      [0.143, 0.177, -0.37, 0.095],
      [0.269, 0.342, -0.51, ferret ? 0.054 : 0.185],
      [0.26, 0.556, -0.554, ferret ? 0.031 : 0.142],
      [0.124, 0.612, -0.51, 0],
    ])
    m.oval(cream, 0, 0.442, 0.259, 0.101, 0.07, 0.063)
  }
  if (!ghost)
    m.oval(
      penguin || bird ? gold : eyes,
      0,
      0.457,
      0.316,
      bird ? 0.097 : 0.054,
      bird ? 0.094 : 0.038,
      bird ? 0.099 : 0.055,
    )
  return m.make(new THREE.Group(), new THREE.MeshToonMaterial({ vertexColors: true }))
}

function daisy(m, x, y, z, size, color = cream, angle = 0) {
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5 + angle
    m.oval(
      color,
      x - size * 0.6 * sin(a),
      y + size * 0.6 * cos(a),
      z,
      size * 0.37,
      size * 0.51,
      size * 0.23,
      a,
      0,
      0,
      8,
    )
  }
  m.oval(gold, x, y, z + 0.19 * size, 0.41 * size, 0.41 * size, 0.26 * size, 0, 0, 0, 8)
}

function heart(m, x, y, z, r) {
  // Rounded gold heart, with a tiny reflection on its left lobe.
  m.rings(
    r > 0.08 ? 26 : 18,
    6,
    (a, t) => {
      const h = 0.8125 * cos(a) - 0.3125 * cos(2 * a) - 0.125 * cos(3 * a) - 0.0625 * cos(4 * a) + 0.12
      const span = r * max(0.0001, sin(PI * t))
      return [x + span * sin(a) ** 3, y + span * h, z + 0.425 * r * cos(PI * t)]
    },
    (t) => tint(gold, '#ffdf72', 0.64 * (1 - t)),
  )
  m.oval(
    '#ffffd6',
    x - 0.445 * r,
    y + 0.429 * r,
    z + 0.359 * r,
    0.16 * r,
    0.214 * r,
    0.086 * r,
    -0.72,
    0,
    0,
    8,
  )
}

function satinBow(m, onHat) {
  const x = 0.154,
    y = onHat ? 0.505 : 0.486,
    z = onHat ? 0.573 : 0.276
  const knot = '#c81351',
    ribbon = '#ff327a',
    gleam = '#ff99b6'
  for (const s of sides) {
    // Local frame follows the curve of the forehead. The folded tails
    // sit behind the two loops, and each loop has a bright rolled edge.
    const p = (u, v, d, w, r) => [
      x + s * 0.96 * u + 0.233 * v,
      y - 0.233 * s * u + 0.96 * v,
      z + d - 0.22 * s * u - 0.54 * u * u,
      w,
      r,
    ]
    const tail = onHat
      ? [
          p(0.017, 0, 0.042, 0.044, 0.031),
          p(0.086, -0.069, 0.069 + s * 0.017, 0.062, 0.036),
          p(0.148, -0.136, 0.091 + s * 0.031, 0.057, 0.026),
          p(0.217, -0.161, 0.116 + s * 0.038, 0.078, 0.018),
        ]
      : [
          p(0.017, 0, 0, 0.044, 0.035),
          p(0.112, -0.082, 0.031, 0.075, 0.046),
          p(0.214, -0.194, 0.058, 0.067, 0.027),
          p(0.256, -0.238, 0.083, 0.096, 0.018),
        ]
    m.sweep(knot, tail, 8)
    m.sweep(
      (t) => tint(knot, ribbon, sin(t * PI) * 0.68 + 0.28),
      [
        p(0.007, 0, 0, 0.056, 0.044),
        p(0.127, 0.021, 0.012, 0.114, 0.069),
        p(0.25, 0.062, 0.009, 0.169, 0.089),
        p(0.322, 0.063, 0.01, 0.149, 0.061),
        p(0.356, 0.047, 0.006, 0.01, 0.003),
      ],
      12,
    )
    m.sweep(
      '#ed165e',
      [p(0.041, 0, 0.059, 0, 0), p(0.139, 0.016, 0.081, 0.028, 0.012), p(0.284, 0.033, 0.102, 0, 0)],
      7,
    )
    m.sweep(
      gleam,
      [
        p(0.13, 0.094, 0.062, 0, 0),
        p(0.214, 0.162, 0.08, 0.024, 0.017),
        p(0.289, 0.18, 0.065, 0.012, 0.012),
        p(0.328, 0.135, 0.055, 0, 0),
      ],
      7,
    )
  }
  m.oval(knot, x, y, z + 0.068, 0.126, 0.127, 0.075, -0.2)
  heart(m, x, y, z + 0.142, 0.112)
}

function kittenEars(m, hair, onHat) {
  for (const s of sides) {
    const y = onHat ? 0.458 : 0.322,
      z = onHat ? 0.247 : 0.164
    const p = (x, h, d, w, r) => [x * s, y + h, z + d, w, r]
    const fur = onHat ? '#ffe3ae' : hair
    m.sweep(
      (t) => tint(dark(fur, 0.67), fur, t),
      [
        p(0.329, -0.073, -0.056, 0.163, 0.125),
        p(0.362, 0.077, -0.019, 0.19, 0.127),
        p(0.428, 0.261, 0.008, 0.098, 0.079),
        p(0.507, 0.394, 0.033, 0, 0),
      ],
      14,
    )
    m.sweep(
      '#ffe6cc',
      [
        p(0.32, 0.021, 0.071, 0.092, 0.019),
        p(0.379, 0.105, 0.1, 0.135, 0.037),
        p(0.428, 0.227, 0.087, 0.063, 0.021),
        p(0.485, 0.344, 0.071, 0, 0),
      ],
      10,
    )
    m.sweep(
      '#ff819c',
      [
        p(0.366, 0.057, 0.108, 0.065, 0.014),
        p(0.393, 0.126, 0.135, 0.092, 0.025),
        p(0.444, 0.223, 0.106, 0.041, 0.016),
        p(0.475, 0.311, 0.081, 0, 0),
      ],
      10,
    )
  }
}

function mushroom(m) {
  // A slanted parasol with gills and round cream speckles.
  const red = '#ef3440'
  function shell(a, v, thickness = 0) {
    const r = max(0.0001, cos(v))
    const x = (0.698 + 0.04 * cos(3 * a)) * r * sin(a)
    return [
      x - 0.136 * Math.pow(sin(v), 3),
      0.239 + 0.492 * sin(v) + x * 0.15 + 0.03 * sin(4 * a) * r * r + thickness,
      0.04 + 0.628 * r * cos(a),
    ]
  }
  m.rings(
    36,
    13,
    (a, t) => shell(a, (t * PI) / 2),
    (t) => tint('#ba1831', red, Math.min(1, t * 2.8)),
  )
  m.rings(
    36,
    8,
    (a, t) => {
      const [x, y, z] = shell(a, 0)
      const r = 0.46 + 0.54 * sin((t * PI) / 2)
      return [r * x, y - (0.066 + 0.009 * cos(18 * a)) * cos((t * PI) / 2), z * r]
    },
    '#ffe2b1',
  )
  for (const [a, v, radius] of [
    [-0.27, 0.51, 0.096],
    [0.34, 0.27, 0.055],
    [0.72, 0.72, 0.11],
    [1.3, 0.45, 0.063],
    [1.98, 0.62, 0.095],
    [2.84, 0.43, 0.12],
    [3.64, 0.56, 0.068],
    [4.31, 0.38, 0.116],
    [5.26, 0.34, 0.067],
    [4.95, 0.94, 0.088],
    [0.04, 1.23, 0.062],
    [2.49, 1.17, 0.077],
  ]) {
    // Map the entire dot onto the cap so it hugs the curved surface.
    m.rings(
      12,
      4,
      (p, t) =>
        shell(a + (radius * t * cos(p)) / (0.66 * cos(v)), v - (radius * t * sin(p)) / 0.53, 0.009),
      cream,
    )
  }
}

function makeHead(profile, node, material) {
  const { species, hair, skin, style, accessory } = profile
  const vamp = species === 'vampire'
  const cap = !profile.human && species === 'sprite'
  const elf = species === 'elf'
  const m = new Sculpture(),
    eyes = new Sculpture(),
    lids = new Sculpture()
  const lightHair = tint(hair, '#ffe09b', 0.16)
  const shade = dark(hair, 0.74)
  const peach = tint(skin, '#da4943', 0.22)
  const blush = tint(skin, '#ff4a5b', 0.58)
  const skinTone = (t) => tint(peach, skin, Math.min(1, t * 2.86))
  m.rings(
    56,
    38,
    (a, t) => {
      const radius = max(0.0001, sin(PI * t)),
        h = -cos(t * PI)
      return [
        0.479 * sin(a) * radius * (1 + 0.41 * Math.min(0, h)),
        0.463 * h + 0.047 * Math.min(0, h),
        0.424 * cos(a) * radius,
      ]
    },
    skinTone,
  )
  const faceZ = (x, y) =>
    0.424 *
    sqrt(
      max(
        0,
        1 - (y / (y < 0 ? 0.51 : 0.463)) ** 2 - (x / (0.479 * (1 + 0.41 * Math.min(0, y / 0.51)))) ** 2,
      ),
    )
  for (const s of sides) {
    if (profile.human) m.oval(skin, s * 0.425, -0.074, 0.038, 0.064, 0.093, 0.052)
    else {
      const len = elf ? 0.888 : 0.803
      m.sweep(
        skin,
        [
          [s * 0.381, -0.085, 0.024, 0.056, 0.03],
          [s * 0.497, -0.052, 0.04, 0.109, 0.072],
          [s * (len - 0.07), 0.025, 0.047, 0.064, 0.044],
          [s * len, 0.118, 0.02, 0, 0],
        ],
        12,
      )
      m.sweep(peach, [
        [s * 0.463, -0.093, 0.095, 0.017, 0.01],
        [s * 0.536, -0.033, 0.11, 0.056, 0.016],
        [s * (len - 0.038), 0.06, 0.084, 0, 0],
      ])
      m.oval(gold, s * 0.536, -0.123, 0.1, 0.031, 0.043, 0.03)
      m.sweep(gold, [
        [s * 0.547, -0.115, 0.113, 0.012],
        [s * 0.549, -0.182, 0.119, 0.011],
        [s * 0.556, -0.236, 0.115, 0.009],
      ])
      m.oval(gold, s * 0.556, -0.249, 0.12, 0.056, 0.095, 0.025, 0, 0, 0, 6)
      m.oval('#ab68ff', s * 0.556, -0.249, 0.138, 0.039, 0.071, 0.021, 0, 0, 0, 6)
    }
    const x = s * 0.17,
      y = -0.077,
      z = faceZ(x, y)
    const tilt = s * 0.36
    const iris = vamp && !profile.human ? '#dc2157' : elf ? '#219390' : cap ? '#c37635' : '#9445d5'
    eyes.oval('#fffbf9', x, y, z + 0.001, 0.129, 0.089, 0.035, s * 0.151, 0.12, tilt, 22)
    eyes.oval('#291737', x, y, z + 0.029, 0.081, 0.095, 0.018, 0, 0.12, tilt, 20)
    eyes.oval(
      (t) => tint(iris, '#231231', t ** 2),
      x,
      y - 0.002,
      z + 0.04,
      0.07,
      0.088,
      0.017,
      0,
      0.1,
      tilt,
      22,
    )
    eyes.oval(tint(iris, '#ffbeff', 0.43), x, y - 0.046, z + 0.052, 0.058, 0.043, 0.011, 0, 0.19, tilt)
    eyes.oval('#241434', x, y + 0.014, z + 0.054, 0.035, 0.063, 0.015, 0, 0.08, tilt)
    eyes.oval('#fffaff', x - 0.024, y + 0.049, z + 0.072 + s * 0.01, 0.029, 0.031, 0.01, 0, 0, tilt)
    eyes.oval('#fff6fc', x + 0.032, y - 0.032, z + 0.069 - s * 0.012, 0.014, 0.014, 0.007, 0, 0, tilt)
    eyes.oval('#fff6fd', x - 0.016, y - 0.068, z + 0.061 + s * 0.005, 0.024, 0.01, 0.006)
    const lash = (u, v, w) => [x + s * u, y + v, z + 0.046 - u * 0.398, w, w * 0.61]
    eyes.sweep('#33152c', [
      lash(-0.124, 0.018, 0),
      lash(-0.082, 0.081, 0.013),
      lash(-0.014, 0.096, 0.015),
      lash(0.057, 0.099, 0.021),
      lash(0.115, 0.082, 0.014),
      lash(0.177, 0.104, 0),
    ])
    eyes.sweep(ink, [lash(0.066, 0.09, 0.011), lash(0.11, 0.112, 0.011), lash(0.131, 0.151, 0)])
    eyes.sweep(ink, [lash(0.095, 0.078, 0.011), lash(0.139, 0.089, 0.011), lash(0.167, 0.122, 0)])
    eyes.sweep('#924557', [
      lash(-0.052, -0.095, 0),
      lash(0.022, -0.099, 0.006),
      lash(0.112, -0.065, 0.002),
    ])
    lids.sweep(ink, [
      [x - s * 0.066, y, z + 0.021, 0.004],
      [x, y + 0.031, z + 0.018, 0.018],
      [x + s * 0.078, y - 0.005, z - 0.023, 0.003],
    ])
    m.sweep(
      dark(hair, 0.43),
      [
        [x - s * 0.06, 0.087, faceZ(x - s * 0.06, 0.087), 0.003],
        [x, 0.111, faceZ(x, 0.111), 0.014],
        [x + s * 0.06, 0.085, faceZ(x + s * 0.06, 0.085), 0.002],
      ],
      6,
    )
    m.oval(
      tint(blush, skin, 0.53),
      s * 0.257,
      -0.193,
      faceZ(0.257, -0.193),
      0.08,
      0.038,
      0.013,
      s * 0.12,
      0.36,
      s * 0.78,
      12,
    )
    for (let i = 0; i < 2; i++) {
      const xx = s * (0.266 + 0.033 * i)
      m.oval('#ffddc2', xx, -0.162, faceZ(xx, -0.162) + 0.019, 0.009, 0.01, 0.005, 0, 0, tilt, 6)
    }
  }
  m.oval(peach, 0, -0.152, 0.406, 0.013, 0.023, 0.018)
  m.oval('#fff3de', -0.008, -0.134, 0.421, 0.009, 0.009, 0.008)
  m.sweep('#a74762', [
    [-0.069, -0.225, 0.39, 0.001],
    [-0.032, -0.235, 0.386, 0.008],
    [0, -0.239, 0.385, 0.009],
    [0.034, -0.235, 0.386, 0.008],
    [0.068, -0.219, 0.39, 0.001],
  ])
  m.oval('#fff4e9', 0, -0.261, 0.369, 0.023, 0.006, 0.005)
  if (vamp && !profile.human)
    for (const s of sides)
      m.sweep('#fffdf1', [
        [s * 0.049, -0.229, 0.394, 0.019],
        [s * 0.048, -0.251, 0.39, 0.015],
        [s * 0.044, -0.283, 0.385, 0.001],
      ])
  if (!profile.human && profile.look === 'crown')
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.08,
        y = 0.422 + 0.051 * (3 - Math.abs(i))
      m.sweep(gold, [
        [x, 0.364, 0.32 - x * x, 0.048],
        [x, y, 0.325 - x * x, 0.025],
        [x, y + 0.078, 0.318 - x * x, 0],
      ])
      m.oval('#71eeff', x, y + 0.04, 0.355 - x * x, 0.032, 0.04, 0.03)
    }
  if (!profile.human && profile.look === 'halo')
    for (let i = 0; i < 42; i++)
      m.oval(
        i % 4 === 0 ? gold : cream,
        0.55 * cos((i * tau) / 42),
        0.66,
        0.43 * sin((i * tau) / 42),
        0.044,
        0.038,
        0.04,
      )

  // Hairline higher in front, low at the nape. Layer locks over the cap.
  m.rings(
    32,
    13,
    (a, t) => {
      const start = -0.976 + 1.3 * Math.pow((1 + cos(a)) * 0.5, 2)
      const b = start + t * (PI / 2 - start)
      const r = max(0.0001, cos(b)) * (1 + 0.014 * sin(14 * a) * (1 - t))
      return [sin(a) * r * 0.529, sin(b) * 0.535, cos(a) * r * 0.48 - 0.022]
    },
    (t) => tint(shade, hair, Math.min(1, 0.35 + t * 2)),
  )
  for (const s of sides) {
    if (style === 'buns') {
      const bx = s * 0.451,
        by = cap ? -0.19 : 0.367
      m.oval(shade, bx, by, -0.178, 0.24, 0.225, 0.233, s * 0.23, 0, 0, 16)
      for (let i = -1; i <= 1; i++)
        m.oval(
          i ? hair : tint(hair, lightHair, 0.28),
          bx + s * 0.097 * i,
          by + 0.03 * i,
          -0.14,
          0.126,
          i ? 0.208 : 0.247,
          0.223,
          -s * 0.38,
          0,
          0,
          12,
        )
    } else if (style === 'waves') {
      m.sweep(
        shade,
        [
          [s * 0.17, 0.302, -0.19, 0.095, 0.086],
          [s * 0.33, 0.038, -0.243, 0.235, 0.179],
          [s * 0.356, -0.312, -0.268, 0.191, 0.177],
          [s * 0.417, -0.559, -0.257, 0.157, 0.129],
          [s * 0.268, -0.712, -0.192, 0.09, 0.078],
          [s * 0.15, -0.725, -0.24, 0, 0],
        ],
        12,
      )
      m.sweep(
        hair,
        [
          [s * 0.324, 0.248, -0.21, 0.062, 0.128],
          [s * 0.44, -0.12, -0.16, 0.115, 0.108],
          [s * 0.406, -0.295, -0.102, 0.113, 0.091],
          [s * 0.508, -0.489, -0.119, 0.092, 0.088],
          [s * 0.453, -0.578, -0.065, 0, 0],
        ],
        10,
      )
    } else if (style === 'braid') {
      for (let i = 0; i < 5; i++) {
        const sign = i % 2 === 0 ? 1 : -1
        m.oval(
          i % 2 === 0 ? shade : hair,
          s * (0.373 + 0.024 * sign + 0.007 * i),
          -0.189 - 0.103 * i,
          -0.082 + 0.081 * i,
          0.116 - 0.007 * i,
          0.155 - 0.009 * i,
          0.118 - 0.006 * i,
          s * 0.47 * sign,
          -0.42,
          0,
          12,
        )
      }
      m.oval(gold, s * 0.41, -0.686, 0.278, 0.068, 0.038, 0.073)
      m.sweep(hair, [
        [s * 0.412, -0.699, 0.293, 0.05],
        [s * 0.428, -0.773, 0.304, 0.067],
        [s * 0.484, -0.834, 0.268, 0],
      ])
    } else {
      m.sweep(
        shade,
        [
          [s * 0.197, 0.217, -0.291, 0.045],
          [s * 0.393, -0.033, -0.232, 0.152],
          [s * 0.371, -0.235, -0.186, 0.114],
          [s * 0.478, -0.34, -0.173, 0],
        ],
        10,
      )
    }
    // Sideburns sit in front of the ears.
    m.sweep(
      hair,
      [
        [s * 0.302, 0.344, 0.21, 0.105, 0.092],
        [s * 0.403, 0.157, 0.198, 0.114, 0.114],
        [s * 0.446, -0.014, 0.214, 0.071, 0.064],
        [s * 0.413, style === 'short' ? -0.139 : -0.22, 0.232, 0, 0],
      ],
      12,
    )
  }
  if (style === 'waves') {
    m.oval(shade, 0, -0.224, -0.304, 0.419, 0.517, 0.183, 0, 0, 0, 16)
    for (let i = -1; i <= 1; i++) {
      m.sweep(i ? hair : tint(hair, shade, 0.44), [
        [0.16 * i, 0.348, -0.241, 0.026, 0.05],
        [0.192 * i, -0.031, -0.419 + 0.031 * i * i, 0.154, 0.096],
        [0.242 * i, -0.295, -0.401, 0.155, 0.116],
        [0.209 * i, -0.56, -0.38, 0.143, 0.089],
        [0.142 * i - 0.025, -0.71 + 0.023 * i * i, -0.327, 0, 0],
      ])
    }
  }

  const fringe = style === 'short' ? -0.004 : 0.036
  m.sweep(
    hair,
    [
      [0.156, 0.41, 0.117, 0.066, 0.059],
      [0.116, 0.328, 0.316, 0.132, 0.133],
      [0.003, 0.223, 0.406, 0.109, 0.084],
      [-0.121, 0.096 + fringe, 0.423, 0.062, 0.049],
      [-0.244, 0.049 + fringe, 0.35, 0, 0],
    ],
    14,
  )
  m.sweep(
    hair,
    [
      [0.003, 0.444, 0.112, 0.053, 0.064],
      [-0.118, 0.321, 0.289, 0.148, 0.14],
      [-0.26, 0.207, 0.305, 0.13, 0.126],
      [-0.36, 0.045, 0.296, 0.059, 0.054],
      [-0.376, -0.058, 0.278, 0, 0],
    ],
    12,
  )
  m.sweep(
    hair,
    [
      [0.114, 0.43, 0.135, 0.057, 0.067],
      [0.222, 0.321, 0.264, 0.105, 0.14],
      [0.294, 0.204, 0.32, 0.113, 0.106],
      [0.376, 0.087, 0.295, 0.071, 0.075],
      [0.435, -0.047, 0.207, 0, 0],
    ],
    12,
  )
  // Small streaks break up the silhouette of the fringe.
  m.sweep(
    lightHair,
    [
      [-0.072, 0.36, 0.415, 0],
      [-0.174, 0.29, 0.438, 0.018],
      [-0.246, 0.211, 0.438, 0],
    ],
    6,
  )
  m.sweep(
    lightHair,
    [
      [-0.18, 0.32, 0.43, 0],
      [-0.224, 0.287, 0.435, 0.011],
      [-0.251, 0.25, 0.43, 0],
    ],
    6,
  )
  if (cap) mushroom(m)
  if (accessory === 'bow') {
    satinBow(m, cap)
  } else if (accessory === 'catEars') {
    kittenEars(m, hair, cap)
  } else if (accessory === 'flowers') {
    const dy = cap ? -0.156 : 0
    for (const s of sides) {
      m.oval(pine, s * 0.405, 0.324 + dy, 0.31, 0.058, 0.161, 0.042, -0.94 * s, -0.13, 0)
      daisy(m, s * 0.35, 0.282 + dy, 0.376, 0.106, cream, s * 0.21)
      daisy(m, s * 0.456, 0.171 + dy, 0.274, 0.082, petal)
      if (!cap) daisy(m, s * 0.209, 0.419, 0.315, 0.078, petal)
    }
    if (!cap) daisy(m, 0, 0.471, 0.288, 0.087)
  } else if (accessory === 'leaf') {
    const x = 0.339,
      y = cap ? 0.099 : 0.302,
      z = 0.365
    for (const [a, l, c] of [
      [-1.31, 0.232, pine],
      [-0.45, 0.285, leaf],
    ]) {
      const point = (ratio, w) => [
        x - l * ratio * sin(a),
        y + l * ratio * cos(a),
        z + 0.026 * sin(PI * ratio),
        w,
        w * 0.48,
      ]
      m.sweep(c, [point(0, 0), point(0.47, 0.079), point(1, 0)], 10)
    }
    m.oval(gold, x, y, z + 0.031, 0.058, 0.061, 0.052)
  } else if (accessory === 'glasses') {
    for (const s of sides) {
      const rim = []
      for (let i = 0; i <= 14; i++) {
        const a = (tau * i) / 14
        rim.push([s * (0.185 + 0.144 * sin(a)), -0.061 + 0.145 * cos(a), 0.438 - 0.053 * sin(a), 0.017])
      }
      m.sweep('#642941', rim, 6, front, 2)
      m.sweep(
        '#642941',
        [
          [s * 0.325, -0.046, 0.389, 0.017],
          [s * 0.42, -0.015, 0.299, 0.018],
          [s * 0.518, 0.001, 0.054, 0.013],
        ],
        6,
      )
    }
    m.sweep(
      gold,
      [
        [-0.047, -0.032, 0.487, 0.015],
        [0, -0.014, 0.487, 0.018],
        [0.047, -0.032, 0.487, 0.015],
      ],
      6,
    )
  }
  // Tapered locks, light bands and loose strands framing the jaw.
  for (const s of sides) {
    const lock = [
      [0.31, 0.343, 0.237, 0.059],
      [0.394, 0.142, 0.252, 0.074],
      [0.403, -0.082, 0.28, 0.061],
      [0.378, -0.273, 0.28, 0.042],
      [0.289, -0.392, 0.303, 0],
    ]
    m.sweep(
      (t) => tint(hair, lightHair, t * 0.85),
      lock.map(([x, y, z, r]) => [s * x, y, z, r, r * 0.67]),
      10,
    )
    m.sweep(
      lightHair,
      lock.map(([x, y, z, r], i) => [s * (x - 0.015), y, z + 0.63 * r, i === 1 ? 0.016 : 0.002]),
    )
    for (let i = 0; i < 4; i++) {
      const f = 0.066 * i
      m.sweep(
        (t) => tint(shade, hair, Math.sin(t * 2.5)),
        [
          [s * (0.04 + f), 0.498, 0.054, 0.017],
          [s * (0.08 + f), 0.391, 0.304 - f * 0.25, 0.043],
          [s * (0.165 + f), 0.258, 0.41 - f * 0.46, 0.025],
          [s * (0.14 + f), 0.119 - 0.13 * f, 0.421 - f * 0.37, 0],
        ],
        8,
      )
    }
    if (style === 'buns' || style === 'waves') {
      const locks = new Sculpture()
      for (let i = 0; i < 4; i++) {
        const a = i * 0.079
        const strand = [
          [0.37, 0.32, -0.16, 0.052],
          [0.434 + a * 0.37, 0.11, -0.292, 0.105],
          [0.385 + a, -0.258, -0.307, 0.107],
          [0.462 + a, -0.645, -0.287, 0.099],
          [0.626 + a, -0.972, -0.212, 0.082],
          [0.45 + a * 0.67, -1.319 + a, -0.126, 0.058],
          [0.333 + a * 0.53, -1.173 + a, -0.108, 0.025],
          [0.447 + a * 0.44, -1.139 + a, -0.109, 0],
        ]
        locks.sweep(
          (t) => tint(i === 3 ? hair : shade, tint(hair, '#ffe4e1', 0.24), t),
          strand.map(([x, y, z, r]) => [s * x, y, z + 0.045 * i, r, r * 0.74]),
          10,
        )
        if (i === 3)
          locks.sweep(
            lightHair,
            strand.map(([x, y, z, r]) => [s * (x + 0.021), y, z + 0.139 + r * 0.7, r * 0.103]),
            6,
          )
      }
      const lockMesh = locks.make(node, material, s * 0.007, 1.695, -0.02)
      lockMesh.scale.set(0.626, 0.735, 0.618)
      lockMesh.userData.hairSide = s
    }
    if (style === 'buns' && !cap) {
      daisy(m, s * 0.491, 0.329, 0.105, 0.108, '#fcdeff')
      m.oval(gold, s * 0.382, 0.4, 0.203, 0.034, 0.122, 0.034, -s * 0.79)
    }
  }
  const head = m.make(node, material, 0, 1.695)
  head.scale.set(0.625, 0.713, 0.653)
  const open = eyes.make(head, material),
    closed = lids.make(head, material)
  return { head, open, closed }
}

function makeBody({ species, outfit, skin, costume }, node, material) {
  const m = new Sculpture(),
    fairy = species === 'fairy',
    elf = species === 'elf'
  const silk = tint(outfit, cream, 0.4),
    shade = dark(outfit, 0.47),
    velvet = dark(outfit, 0.24)
  const jewel = fairy ? '#e33178' : elf ? '#17c2ae' : '#ff9737'
  const brocade = (levels, color, n = 32) => {
    m.rings(
      n,
      levels.length - 1,
      (a, t, j) => {
        const [y, r, z] = levels[j]
        return [sin(a) * r, y, cos(a) * z]
      },
      color,
      true,
    )
  }
  brocade(
    [
      [1.21, 0.131, 0.087],
      [1.31, 0.084, 0.079],
      [1.48, 0.074, 0.072],
    ],
    skin,
  )
  brocade(
    [
      [0.77, 0.193, 0.144],
      [0.926, 0.14, 0.115],
      [1.026, 0.143, 0.124],
      [1.184, 0.203, 0.154],
      [1.249, 0.196, 0.11],
      [1.291, 0.113, 0.084],
    ],
    (t) => tint(shade, outfit, t),
  )
  brocade(
    [
      [0.894, 0.166, 0.131],
      [0.928, 0.161, 0.133],
      [0.976, 0.151, 0.128],
    ],
    velvet,
  )
  for (let y of [0.896, 0.964, 1.314])
    brocade(
      [
        [y, y > 1 ? 0.105 : 0.167, y > 1 ? 0.09 : 0.136],
        [y + 0.014, y > 1 ? 0.105 : 0.167, y > 1 ? 0.09 : 0.136],
      ],
      gold,
    )
  const gala = costume === 'gala',
    knight = costume === 'knight',
    bloom = costume === 'bloom'
  const hem = gala ? 0.41 : knight ? 0.69 : bloom ? 0.55 : elf ? 0.612 : fairy ? 0.597 : 0.66
  for (let i = 0; i < 4; i++) {
    const length = hem + 0.045 * i
    m.rings(
      64,
      8,
      (a, t) => {
        const scallop = (0.5 + 0.5 * cos(a * (gala ? 16 : bloom ? 5 : knight ? 8 : elf ? 6 : 10))) ** 1.1
        const end =
          length -
          (gala ? 0.04 : bloom ? 0.16 : knight ? 0.06 : elf ? 0.18 : 0.095) * scallop -
          (1 - cos(a)) * 0.098
        const r =
          0.147 +
          ((gala ? 0.36 : bloom ? 0.3 : knight ? 0.165 : 0.208) + i * 0.004 + 0.036 * scallop) *
            (1 - t) ** 1.33
        return [sin(a) * r, end + (0.91 - end) * t, cos(a) * r * 0.873]
      },
      (t) =>
        i === 0
          ? cream
          : i === 1
            ? gold
            : i === 2
              ? shade
              : knight
                ? tint('#70809f', '#e1fbff', t)
                : gala
                  ? tint(shade, outfit, t)
                  : tint(silk, outfit, t),
    )
  }
  if (gala || knight || bloom) {
    for (const side of sides) {
      if (knight) {
        for (let i = 0; i < 3; i++)
          m.oval(
            i === 1 ? gold : '#bddef7',
            side * (0.214 + i * 0.038),
            1.25 - i * 0.034,
            0,
            0.132,
            0.066,
            0.15,
            side * 0.22,
          )
        m.oval('#6b7c9f', 0, 1.09, 0.124, 0.163, 0.142, 0.079)
      } else if (gala) {
        m.oval(cream, 0.19 * side, 1.26, 0, 0.125, 0.089, 0.14)
        for (let i = 0; i < 7; i++)
          m.oval(gold, side * i * 0.029, 1.03 + i * i * 0.004, 0.155 - i * 0.004, 0.015, 0.016, 0.016)
      } else {
        for (let i = 0; i < 6; i++)
          m.oval(
            i % 2 ? cream : silk,
            0.19 * side + sin((i * tau) / 6) * 0.067,
            1.247 + cos((i * tau) / 6) * 0.064,
            0.098,
            0.048,
            0.058,
            0.047,
          )
        m.oval(gold, 0.19 * side, 1.25, 0.15, 0.042, 0.042, 0.034)
      }
    }
  }
  for (let j = 0; j < 10; j++) {
    const a = (tau * j) / 10,
      x = sin(a),
      z = cos(a)
    if (gala || bloom || knight) {
      const edge = gala ? 0.524 : bloom ? 0.476 : 0.337
      m.sweep(knight ? cream : gold, [
        [x * 0.165, 0.925, z * 0.143, 0.012],
        [x * edge * 0.61, (hem + 0.9) * 0.5, z * edge * 0.54, 0.009],
        [x * edge, hem + 0.099 - (1 - z) * 0.095, z * edge * 0.87, 0.018],
      ])
      m.oval(
        bloom ? cream : gold,
        x * edge,
        hem + 0.083 - (1 - z) * 0.095,
        z * edge * 0.87,
        0.025,
        0.041,
        0.025,
      )
      continue
    }
    if (!elf)
      m.sweep(
        cream,
        [
          [x * 0.16, 0.92, z * 0.14, 0.002],
          [x * 0.257, 0.814, z * 0.228, 0.011],
          [x * 0.39, 0.661 - (1 - z) * 0.092, z * 0.343, 0.003],
        ],
        5,
      )
    m.oval(gold, x * 0.391, hem - 0.013 - (1 - z) * 0.115, z * 0.346, 0.017, 0.033, 0.016, 0, 0, a, 6)
  }
  const arms = [],
    legs = []
  for (const s of sides) {
    m.sweep(cream, [
      [0, 1.15, 0.16, 0.026],
      [0.094 * s, 1.214, 0.123, 0.055],
      [0.182 * s, 1.272, 0.061, 0.062],
      [0.264 * s, 1.31, 0.03, 0],
    ])
    m.sweep(gold, [
      [0.035 * s, 0.969, 0.135, 0.01],
      [0.111 * s, 1.112, 0.119, 0.012],
      [0.163 * s, 1.194, 0.089, 0.007],
    ])
    m.sweep(jewel, [
      [0.006 * s, 1.176, 0.171, 0.02],
      [0.113 * s, 1.204, 0.167, 0.063],
      [0.146 * s, 1.185, 0.118, 0],
    ])
    m.sweep(shade, [
      [0.079 * s, 0.963, -0.094, 0.035],
      [0.179 * s, 0.801, -0.196, 0.116],
      [0.351 * s, 0.529, -0.303, 0.118],
      [0.432 * s, 0.379, -0.457, 0.081],
      [0.527 * s, 0.303, -0.564, 0],
    ])
    m.sweep(
      gold,
      [
        [0.09 * s, 0.968, -0.102, 0.009],
        [0.249 * s, 0.799, -0.176, 0.011],
        [0.44 * s, 0.521, -0.249, 0.01],
        [0.509 * s, 0.369, -0.415, 0],
      ],
      6,
    )
    const a = new Sculpture()
    a.sweep(skin, [
      [0, 0.011, 0, 0.065],
      [0, -0.145, 0, 0.056],
      [0, -0.251, 0.012, 0.044],
      [0, -0.404, 0.035, 0.038],
    ])
    a.sweep(silk, [
      [0, 0.052, 0, 0.046],
      [0, -0.029, 0.001, 0.099],
      [0, -0.112, 0.003, 0.084],
      [0, -0.169, 0.003, 0.063],
    ])
    a.oval(gold, 0, -0.16, 0.003, 0.069, 0.021, 0.066)
    a.sweep(velvet, [
      [0, -0.235, 0.018, 0.048],
      [0, -0.288, 0.015, 0.061],
      [0, -0.406, 0.042, 0.046],
    ])
    a.oval(gold, 0, -0.38, 0.044, 0.053, 0.014, 0.056)
    a.oval(skin, 0, -0.461, 0.053, 0.049, 0.068, 0.055)
    a.oval(skin, -s * 0.034, -0.448, 0.078, 0.022, 0.04, 0.027)
    arms.push(a.make(node, material, 0.209 * s, 1.211, 0))
    const l = new Sculpture()
    l.sweep(cream, [
      [0, 0.01, 0, 0.085],
      [0, -0.172, 0, 0.079],
      [0, -0.325, 0.014, 0.055],
      [0, -0.49, -0.021, 0.061],
      [0, -0.635, -0.014, 0.042],
    ])
    l.sweep(shade, [
      [0, -0.293, 0.012, 0.076],
      [0, -0.42, -0.012, 0.068],
      [0, -0.554, -0.022, 0.06],
      [0, -0.647, -0.01, 0.061],
    ])
    l.oval(gold, 0, -0.303, 0.008, 0.08, 0.02, 0.083)
    l.oval(outfit, 0, -0.341, 0.009, 0.078, 0.029, 0.078)
    l.oval(velvet, 0, -0.667, 0.04, 0.074, 0.065, 0.133)
    l.oval(gold, 0, -0.657, 0.134, 0.042, 0.025, 0.045)
    l.sweep(gold, [
      [0, -0.325, 0.093, 0.012],
      [0.024 * s, -0.463, 0.053, 0.009],
      [0, -0.63, 0.065, 0.009],
    ])
    legs.push(l.make(node, material, 0.104 * s, 0.732, 0))
  }
  heart(m, 0, 1.182, 0.209, 0.06)
  m.oval(jewel, 0, 0.93, 0.14, 0.054, 0.071, 0.03, 0, 0, 0, 6)
  m.oval(cream, 0, 0.941, 0.164, 0.017, 0.025, 0.012)
  m.make(node, material)
  return { arms, legs }
}

function tailor({ suit = '#354064', cut, skin }, node, material) {
  const arms = [],
    legs = [],
    jacket = cut === 'blazer',
    white = '#fffaf0',
    fabric = dark(suit, 0.33)
  const m = new Sculpture()
  m.sweep(skin, [
    [0, 1.16, 0, 0.108],
    [0, 1.464, 0, 0.082],
  ])
  m.rings(
    32,
    12,
    (a, t) => {
      const r = 0.176 + 0.026 * cos(t * tau)
      return [sin(a) * r, 0.79 + t * 0.49, cos(a) * r * 0.808]
    },
    jacket ? suit : white,
  )
  if (jacket)
    m.sweep(white, [
      [0, 0.99, 0.14, 0.01],
      [0, 1.194, 0.144, 0.073],
      [0, 1.289, 0.116, 0.091],
    ])
  m.rings(
    48,
    9,
    (a, t) => {
      const r = 0.208 + (0.067 + 0.015 * cos(a * 16)) * (1 - t)
      return [sin(a) * r, 0.461 + t * 0.408, cos(a) * r * 0.81]
    },
    fabric,
  )
  m.oval('#302237', 0, 0.843, 0, 0.224, 0.026, 0.173)
  for (const s of sides) {
    m.sweep(jacket ? tint(suit, white, 0.21) : '#d2dded', [
      [s * 0.143, 1.259, 0.106, 0.035],
      [s * 0.106, 1.188, 0.13, 0.049],
      [0, 1.006, 0.152, 0],
    ])
    const arm = new Sculpture()
    arm.sweep(jacket ? suit : white, [
      [0, 0.04, 0, 0.064],
      [0, -0.058, 0, 0.084],
      [0, -0.398, 0.039, 0.051],
    ])
    arm.oval(white, 0, -0.392, 0.042, 0.058, 0.032, 0.058)
    arm.oval(skin, 0, -0.465, 0.052, 0.05, 0.07, 0.053)
    arms.push(arm.make(node, material, s * 0.211, 1.218, 0))
    const l = new Sculpture()
    l.sweep('#493957', [
      [0, 0, 0, 0.08],
      [0, -0.284, 0.023, 0.064],
      [0, -0.416, -0.02, 0.066],
      [0, -0.637, 0, 0.043],
    ])
    l.oval('#271d39', 0, -0.661, 0.045, 0.078, 0.073, 0.126)
    l.oval(gold, 0, -0.612, 0.101, 0.045, 0.017, 0.032)
    legs.push(l.make(node, material, s * 0.105, 0.732, 0))
  }
  m.sweep('#cb4e70', [
    [0, 1.253, 0.174, 0.031],
    [0, 1.114, 0.185, 0.044],
    [0, 1.048, 0.175, 0.004],
  ])
  m.oval(gold, 0.122, 1.141, 0.12, 0.034, 0.029, 0.02)
  m.make(node, material)
  return { arms, legs }
}

function makeWings(profile, node, material) {
  if (profile.human || profile.wings === 'none') return []
  const style = profile.wings || 'natural'
  if (['swan', 'phoenix', 'dragonfly', 'frost'].includes(style)) {
    const [feathers, tip, base, spread] = {
      swan: [9, '#fffef4', '#b7a7ee', 1.41],
      phoenix: [7, '#ffd267', '#ce235c', 1.62],
      dragonfly: [2, '#9fffea', '#4abacf', 1.65],
      frost: [5, '#efffff', '#59b4f8', 1.45],
    }[style]
    return sides.map((s) => {
      const w = new Sculpture()
      for (let i = 0; i < feathers; i++) {
        const u = i / (feathers - 1),
          angle = (style === 'dragonfly' ? 0.38 : 1.04) - u * (style === 'dragonfly' ? 0.68 : 1.49)
        const width = style === 'dragonfly' ? 0.165 : style === 'frost' ? 0.126 : 0.099
        const length = spread * (1 - 0.41 * u)
        const a = cos(angle) * s * length,
          b = sin(angle) * length
        const point = (t, r) => [
          a * t + s * 0.22 * sin(PI * t),
          b * t - (style === 'swan' ? 0.21 : 0.05) * sin(t * PI),
          -0.1 * t - 0.022 * i,
          r,
          r * 0.48,
        ]
        w.sweep(
          (t) => tint(base, tip, t),
          [
            point(0, 0.014),
            point(0.36, width * 0.9),
            point(0.69, width),
            point(0.88, width * 0.68),
            point(1, 0),
          ],
          10,
          front,
          4,
        )
        w.sweep(
          gold,
          [point(0.13, 0.011), point(0.65, 0.014), point(0.96, 0)].map(([x, y, z, r]) => [
            x,
            y,
            z + 0.045,
            r,
          ]),
        )
        if (style !== 'swan')
          w.oval(cream, a * 0.88 + s * 0.075, b * 0.88, 0.001 - 0.022 * i, 0.031, 0.057, 0.026)
      }
      return w.make(node, material, 0.086 * s, 1.12, -0.186)
    })
  }
  if (style === 'bat' || (style === 'natural' && profile.species === 'vampire'))
    return sides.map((s) => {
      const bat = new Sculpture()
      const edge = (u) => 0.43 * Math.sin(Math.PI * u) + 0.41 * u - 0.33 * u ** 4
      for (let j = 0; j < 3; j++) {
        const ribs = (u, t) => {
          const y = edge(u),
            v = y * (1 - t) + (-0.34 + 0.48 * u + 0.145 * sin((u * 3 - j) * PI)) * t
          return [s * (0.04 + u * (1.02 - 0.16 * t)), v, -0.19 * u - 0.1 * sin(t * PI)]
        }
        bat.rings(
          32,
          12,
          (a, t) => {
            const u = (j + (1 + sin(a)) * 0.5) / 3,
              point = ribs(u, t)
            point[2] += 0.024 * cos(a)
            return point
          },
          (t) => tint('#371935', '#b12261', t),
        )
        for (const u of [j / 3, (j + 1) / 3])
          bat.sweep(
            '#3a1947',
            [0, 0.33, 0.66, 1, 1.14].map((t) => [...ribs(u, t), 0.038 * (1.15 - t)]),
          )
      }
      bat.sweep(
        '#341838',
        Array.from({ length: 17 }, (_, i) => [
          s * (0.04 + (i * 1.02) / 16),
          edge(i / 16),
          (-0.19 * i) / 16,
          0.036,
        ]),
      )
      bat.sweep(gold, [
        [s * 0.703, 0.594, -0.127, 0.052],
        [s * 0.709, 0.676, -0.128, 0.03],
        [s * 0.68, 0.73, -0.125, 0],
      ])
      return bat.make(node, material, 0.08 * s, 1.07, -0.182)
    })
  if (style !== 'butterfly' && profile.species !== 'fairy') return []
  const aqua = '#72e5ef',
    lilac = tint(profile.outfit, '#c9adff', 0.56)
  return sides.map((s) => {
    const wing = new Sculpture()
    // The outer edge is pearl, the center is tinted by the fairy's dress.
    const forewing = [
      [0, 0, 0, 0, 0],
      [0.483, 0.183, -0.036, 0.156, 0.055],
      [0.897, 0.472, -0.094, 0.235, 0.079],
      [1.12, 0.684, -0.135, 0.165, 0.059],
      [1.222, 0.914, -0.156, 0, 0],
    ]
    const hindwing = [
      [0, 0, 0, 0, 0],
      [0.48, -0.053, -0.025, 0.131, 0.048],
      [0.824, -0.122, -0.082, 0.211, 0.065],
      [1.033, -0.113, -0.092, 0.092, 0.041],
      [1.118, -0.046, -0.087, 0, 0],
    ]
    for (const path of [forewing, hindwing]) {
      const mirrored = path.map(([x, y, z, w, d]) => [s * x, y, z, w, d])
      wing.sweep(cream, mirrored, 12, front, 5)
      wing.sweep(
        (t) => tint(lilac, aqua, t),
        mirrored.map(([x, y, z, w, d]) => [x * 0.977, y * 0.954, z, w * 0.82, d * 1.32]),
        12,
        front,
        5,
      )
    }
    for (const side of sides) {
      wing.sweep(
        cream,
        [
          [s * 0.314, 0.068, side * 0.047, 0.006],
          [s * 0.632, 0.264, -0.042 + side * 0.092, 0.014],
          [s * 0.855, 0.455, -0.097 + side * 0.104, 0.011],
          [s * 1.116, 0.672, -0.131 + side * 0.078, 0],
        ],
        6,
      )
      for (const [x, y, z, r] of [
        [1, 0.69, -0.121, 0.052],
        [0.926, 0.595, -0.109, 0.03],
        [0.898, -0.14, -0.085, 0.047],
      ]) {
        wing.oval(cream, s * x, y, z + side * 0.081, r, r * 1.17, 0.027, -s * 0.61, 0, 0, 8)
      }
    }
    for (let i = 0; i < 4; i++) {
      const a = i * 0.087
      wing.sweep(i % 2 ? '#ceb8ff' : '#fff5fa', [
        [0, 0, 0, 0.003, 0.003],
        [s * 0.38, -0.07 - a, -0.062, 0.045, 0.021],
        [s * (0.703 - i * 0.07), -0.285 - a, -0.104, 0.088, 0.038],
        [s * (0.984 - i * 0.136), -0.33 - a * 1.53, -0.148, 0, 0],
      ])
    }
    const panel = wing.make(node, material, s * 0.094, 1.133, -0.176)
    panel.scale.set(0.81, 0.86, 0.88)
    return panel
  })
}

function makeProps(node, material) {
  const cup = new Sculpture(),
    book = new Sculpture(),
    can = new Sculpture()
  cup.rings(
    20,
    5,
    (a, t) => {
      const r = 0.129 * sqrt(0.19 + 0.81 * sin((t * PI) / 2))
      return [r * sin(a), t * 0.186, r * cos(a)]
    },
    cream,
  )
  cup.oval(gold, 0, 0.18, 0, 0.137, 0.019, 0.137, 0, 0, 0, 16)
  cup.oval('#9b4621', 0, 0.194, 0, 0.118, 0.011, 0.118, 0, 0, 0, 16)
  cup.sweep(cream, [
    [0.104, 0.061, 0, 0.022],
    [0.176, 0.054, 0, 0.026],
    [0.2, 0.121, 0, 0.022],
    [0.12, 0.153, 0, 0.023],
  ])
  daisy(cup, 0, 0.102, 0.119, 0.051, rose)
  for (const s of sides) {
    for (const [offset, color] of [
      [0, pine],
      [-0.022, cream],
    ]) {
      book.rings(
        4,
        1,
        (a, t, j) => {
          const x = s * 0.155 + 0.157 * Math.sign(sin(a + PI / 8))
          return [
            x,
            -0.123 + j * 0.246,
            offset - 0.365 * Math.abs(x) + 0.013 * Math.sign(cos(a + PI / 8)),
          ]
        },
        color,
        true,
      )
    }
    book.oval(gold, s * 0.156, 0, -0.042, 0.061, 0.066, 0.014, 0, 0, s * 0.37)
  }
  book.oval(leather, 0, 0, -0.001, 0.038, 0.131, 0.03)
  can.oval('#57bcbb', 0, 0, 0, 0.22, 0.177, 0.14, 0, 0, 0, 16)
  can.sweep(gold, [
    [-0.147, -0.014, 0, 0.055],
    [-0.312, 0.079, 0, 0.034],
    [-0.442, 0.196, 0, 0.033],
    [-0.519, 0.214, 0, 0.074],
  ])
  can.sweep(pine, [
    [0.123, -0.067, 0, 0.026],
    [0.29, -0.028, 0, 0.032],
    [0.295, 0.149, 0, 0.029],
    [0.142, 0.115, 0, 0.033],
  ])
  daisy(can, 0, 0, 0.132, 0.077)
  const drops = new Sculpture()
  for (let i = 0; i < 4; i++)
    drops.oval('#90e8ff', -0.01 * i, -0.079 * i, 0.062 * sin(8 * i), 0.018, 0.036, 0.021)
  // A pair of little gold-tipped twig pens let short arms tap the far keys.
  const pen = new Sculpture()
  pen.sweep(
    leather,
    [
      [0, 0, -0.106, 0.029],
      [0, 0, 0.183, 0.026],
      [0, 0.012, 0.51, 0.018],
      [0, 0, 0.6, 0.022],
    ],
    8,
    vec(0, 1, 0),
  )
  pen.oval(gold, 0, 0, 0.107, 0.038, 0.037, 0.025)
  pen.oval(gold, 0, 0, 0.6, 0.053, 0.048, 0.057)
  pen.oval(leaf, 0.024, 0.034, 0.463, 0.039, 0.023, 0.085, -0.24, -0.47, 0.46)
  pen.oval(pine, -0.029, 0.018, 0.423, 0.041, 0.023, 0.076, 0.33, -0.32, -0.67)
  return {
    pens: sides.map(() => pen.make(node, material, 0, 0.972, 0.303)),
    tea: cup.make(node, material, 0, 0.57, 0.388),
    read: book.make(node, material, 0, 0.68, 0.406),
    water: can.make(node, material, 0, 0.612, 0.375),
    drops: drops.make(node, material, -0.572, 0.451, 0.373),
  }
}

function makeWeapon(profile, node, material) {
  const part = new Sculpture(),
    aura =
      profile.gear === profile.species
        ? '#44f3ff'
        : profile.species === 'fairy'
          ? '#ef75ff'
          : profile.species === 'elf'
            ? '#41fbc5'
            : '#ff8538'
  if (profile.species === 'vampire') {
    part.sweep('#402741', [
      [0, -0.58, 0, 0.038],
      [0, 0.94, 0, 0.044],
    ])
    part.sweep(
      gold,
      [
        [0, 0.71, -0.21, 0.024],
        [0, 0.924, 0, 0.071],
        [0, 0.84, 0.38, 0.043],
        [0, 0.56, 0.75, 0],
      ],
      9,
      vec(1, 0, 0),
    )
    part.sweep(
      '#ef295a',
      [
        [0, 0.77, 0.01, 0.11],
        [0, 0.788, 0.346, 0.093],
        [0, 0.541, 0.747, 0],
      ],
      10,
      vec(1, 0, 0),
    )
    part.oval('#ba3d9a', 0, 0.829, 0, 0.13, 0.17, 0.12, 0, 0, 0, 6)
  } else if (profile.species === 'elf') {
    for (const side of sides) {
      part.sweep(
        gold,
        [
          [0, 0, 0, 0.038],
          [0, 0.27 * side, 0.061, 0.045],
          [0, 0.59 * side, -0.188, 0.036],
          [0, 0.762 * side, -0.15, 0],
        ],
        10,
        vec(1, 0, 0),
      )
      part.sweep(
        aura,
        [
          [0, 0.128 * side, 0.045, 0.011],
          [0, 0.31 * side, 0.091, 0.034],
          [0, 0.52 * side, -0.018, 0],
        ],
        8,
        vec(1, 0, 0),
      )
      part.sweep('#e9ffbe', [
        [0, 0.722 * side, -0.16, 0.009],
        [0, 0, -0.31, 0.009],
      ])
      part.oval(aura, 0, 0.243 * side, 0.124, 0.058, 0.104, 0.06, 0, 0.61 * side, 0, 6)
    }
    part.sweep(
      cream,
      [
        [0, 0, -0.317, 0.021],
        [0, 0, 0.41, 0.02],
      ],
      7,
      vec(1, 0, 0),
    )
    part.oval(aura, 0, 0, 0.437, 0.069, 0.07, 0.124, 0, 0, 0, 6)
  } else {
    part.sweep(gold, [
      [0, -0.336, 0, 0.046],
      [0, 0.063, 0, 0.026],
      [0, 0.547, 0, 0.043],
      [0, 0.633, 0, 0.066],
    ])
    part.oval(aura, 0, -0.36, 0, 0.064, 0.106, 0.064, 0, 0, 0, 6)
    if (profile.species === 'fairy') {
      const circle = Array.from({ length: 25 }, (_, i) => [
        0.202 * cos((tau * i) / 24),
        0.741 + 0.202 * sin((tau * i) / 24),
        0,
        0.027,
      ])
      part.sweep(gold, circle, 7, front, 1)
      for (const s of sides)
        for (let i = 0; i < 3; i++)
          part.oval(cream, s * (0.224 + i * 0.041), 0.712 + 0.06 * i, 0, 0.05, 0.122, 0.039, -s * 0.89)
      part.oval(aura, 0, 0.757, 0, 0.12, 0.191, 0.12, 0, 0, 0, 6)
      part.oval('#fffdda', 0, 0.746, 0.09, 0.055, 0.114, 0.03)
      heart(part, 0, 0.555, 0.073, 0.074)
    } else {
      part.sweep(
        '#894453',
        [
          [0, 0.56, -0.244, 0.131],
          [0, 0.56, 0, 0.17],
          [0, 0.56, 0.244, 0.132],
        ],
        8,
        vec(0, 1, 0),
      )
      for (const s of sides) {
        part.oval(gold, 0, 0.56, s * 0.244, 0.187, 0.192, 0.076, 0, 0, 0, 8)
        part.oval(aura, 0, 0.56, s * 0.302, 0.142, 0.145, 0.053, 0, 0, 0, 8)
        part.oval(gold, 0.163 * s, 0.56, 0.001, 0.031, 0.113, 0.119, 0, 0, 0, 8)
        part.oval(aura, 0.187 * s, 0.56, 0.001, 0.031, 0.081, 0.091, 0, 0, 0, 6)
      }
    }
  }
  return part.make(node, material)
}
// Skin the forearms and calves around a soft joint. Positions and normals
// are always computed from the bind pose so a long session cannot drift.
function hinge(limb, pivot) {
  const { position, normal } = limb.geometry.attributes
  const xyz = position.array.slice(),
    norm = normal.array.slice()
  let previous = Infinity
  const apply = (values, out, j, c, s, offset) => {
    const y = values[j + 1] - offset,
      z = values[j + 2]
    out[j + 1] = offset + c * y - s * z
    out[j + 2] = s * y + c * z
  }
  return (angle) => {
    if (Math.abs(previous - angle) < 0.004) return
    previous = angle
    for (let j = 0; j < xyz.length; j += 3) {
      const weight = Math.min(1, Math.max(0, (pivot + 0.046 - xyz[j + 1]) / 0.092))
      if (!weight) continue
      const q = angle * weight,
        c = cos(q),
        s = sin(q)
      apply(xyz, position.array, j, c, s, pivot)
      apply(norm, normal.array, j, c, s, 0)
    }
    position.needsUpdate = normal.needsUpdate = true
  }
}
export function createCharacter(profile) {
  const root = new THREE.Group(),
    node = new THREE.Group()
  root.add(node)
  const material = new THREE.MeshToonMaterial({ vertexColors: true, color: 0xebe2ee })
  node.scale.set(0.982, 1.071, 1)
  const { head, open, closed } = makeHead(profile, node, material)
  const { arms, legs } = profile.human
    ? tailor(profile, node, material)
    : makeBody(profile, node, material)
  const elbows = arms.map((limb) => hinge(limb, -0.241))
  const knees = legs.map((limb) => hinge(limb, -0.33))
  const wings = makeWings(profile, node, material)
  const props = makeProps(node, material)
  const bites = ['#ff4652', '#9acb30', '#a358bb'].map((color, i) => {
    const fruit = new Sculpture()
    fruit.oval(color, 0, 0, 0, 0.135, 0.14, 0.135)
    fruit.oval(i === 1 ? '#b7d435' : color, 0, 0.068, 0, i === 1 ? 0.089 : 0.115, 0.09, 0.099)
    fruit.oval(leaf, 0.055, 0.15, 0, 0.085, 0.037, 0.031, 0.6)
    fruit.oval('#fff1b4', -0.061, 0.04, 0.107, 0.024, 0.038, 0.018)
    return fruit.make(node, material)
  })
  const token = new Sculpture()
  heart(token, 0, 0, 0, 0.11)
  const affection = token.make(node, material)
  const locks = node.children.filter((item) => item.userData.hairSide)
  const weapon = makeWeapon(profile, node, material)
  const phase =
    Array.from(String(profile.id || profile.name)).reduce(
      (v, c) => (v * 29 + c.codePointAt(0)) % 271,
      0,
    ) / 37
  const joints = [...arms, ...legs, node, head],
    poses = joints.map(() => new THREE.Quaternion())
  let last = -100
  root.userData.animate = (time, action = 'idle', speed = 0, fighter, actor = {}) => {
    const t = time + phase,
      slow = sin(t * 2.25),
      step = sin(t * 12),
      beat = sin(t * 5.34),
      sway = sin(t * 2.67)
    const seated = action === 'sit' || action === 'work',
      snacking = action === 'snack',
      spin = action === 'spin' || action === 'twirl',
      hug = action === 'hug' && actor.meetingTime >= 2.4 && actor.meetingTime < 8.8,
      date = action === 'date' && actor.meetingTime > 3.8,
      spar = action === 'spar',
      argument = action === 'argue'
    const mime = sin(time * 6.5 + (actor.lead ? 0 : PI)),
      bite = Math.max(0, sin((2.7 - (actor.snack || 0)) * 3.45))
    affection.visible = hug || date
    if (affection.visible) affection.position.set(0.35 * sin(t * 2), 2.42 + 0.08 * slow, 0.08)
    for (let i = 0; i < bites.length; i++) {
      const fruit = bites[i]
      fruit.visible = snacking && actor.flavor === i
      if (fruit.visible) {
        fruit.position.set(0.08, 1.08 + bite * 0.36, 0.51 - bite * 0.07)
        fruit.scale.setScalar(0.48 + 0.2 * actor.snack)
      }
    }
    const fight = !!fighter,
      cast = fighter?.attack?.phase ?? 0,
      strike = sin(PI * cast),
      hit = fighter?.flash || 0
    weapon.visible = fight || action === 'cast'
    material.emissive.setRGB(hit * 1.7, hit * 0.65, hit * 0.86)
    for (const lock of locks) {
      lock.rotation.z = sin(t * 2 + lock.userData.hairSide) * 0.039
      lock.rotation.x = 0.067 + speed * 0.29 + sin(t * 3.8) * 0.054
    }
    const walk = action === 'walk' ? Math.min(1, max(0.42, speed)) : 0
    const dancing = action === 'dance',
      talking = ['talk', 'life', 'perform', 'gather', 'argue'].includes(action),
      resting = action === 'rest'
    const working = action === 'work',
      waving = action === 'wave'
    const reading = action === 'read',
      tea = action === 'tea',
      water = action === 'water'
    const sip = tea ? Math.pow(max(0, sin(t * 1.95)), 2) : 0
    const blink = resting || t % 3.79 < 0.135 || sip > 0.83
    closed.visible = blink
    open.visible = !blink
    const bob = dancing
      ? 0.112 * beat * beat
      : walk
        ? 0.072 * walk * Math.abs(step)
        : 0.009 + 0.009 * slow
    node.position.y = bob + (wings.length ? 0.044 + 0.037 * sin(t * 3) : 0)
    node.rotation.z = dancing ? 0.141 * beat : walk ? 0.039 * step : 0.014 * slow
    node.position.x = dancing ? 0.188 * sway : 0
    node.position.z = fight ? 0.19 * strike : 0
    node.rotation.y = dancing ? 0.59 * sway + 0.24 * cos(t * 5.34) : fight ? 0.42 * strike - 0.16 : 0
    node.rotation.x = fight ? strike * 0.145 - hit * 0.57 : walk ? 0.073 : 0
    if (seated) {
      node.position.y = -0.088 + slow * 0.008
      node.rotation.x = working ? 0.115 : -0.062
    }
    if (spin) {
      node.rotation.y = time * 5.86
      node.position.y += 0.17 + 0.17 * beat
      node.rotation.z = 0.097 * sway
    }
    if (spar) {
      node.position.z = mime * 0.53
      node.rotation.y = 0.4 * mime
      node.position.y += Math.abs(mime) * 0.14
    }
    if (hug || date) {
      const motion = hug
        ? Math.min(1, (actor.meetingTime - 2.4) * 2.1, (8.8 - actor.meetingTime) * 2.1)
        : 1
      node.position.z = (hug ? 0.36 : 0.076) * motion
      node.rotation.x = (hug ? 0.037 : 0.01) * motion
      node.position.x = (hug ? -0.19 : -0.05) * motion
    }
    if (argument) {
      node.rotation.z = beat * 0.08
      node.position.z = 0.12 * beat
    }
    if (fight) node.position.y += strike * 0.13
    head.rotation.x =
      -0.238 +
      (working || reading ? 0.423 : resting ? 0.297 : 0) +
      0.028 * slow +
      (talking ? 0.119 * beat : 0) -
      sip * 0.108
    head.rotation.y = reading ? 0.067 * slow : working ? 0 : 0.129 * sin(t * 1.33)
    head.rotation.z = resting ? 0.21 : dancing ? -0.172 * beat : 0.044 * sin(t * 1.58)
    if (hug || date) {
      head.rotation.z = 0.21
      head.rotation.y = -0.37
    }
    if (snacking) head.rotation.x += 0.27 * bite
    for (let i = 0; i < 2; i++) {
      const s = sides[i]
      if (wings[i]) wings[i].rotation.y = s * (0.32 + 0.286 * sin(t * (walk ? 12 : 7.5)))
      legs[i].rotation.x =
        fight && !walk ? s * 0.31 : dancing ? -0.63 * max(0, s * beat) : s * walk * step * 0.633
      legs[i].rotation.z = s * (dancing ? 0.194 + 0.18 * s * sway : 0.042)
      knees[i](seated ? 1.52 : walk ? 0.75 * max(0, s * step) : spin && i === 0 ? 1.23 : 0)
      if (seated) legs[i].rotation.x = -1.49
      if (spin && i === 0) legs[i].rotation.x = 0.18
      let rx = -0.139 - s * walk * step * 0.618,
        ry = 0,
        rz = s * (0.206 + 0.036 * slow)
      if (action === 'cast' || fighter?.p?.cast) {
        rx = -1.85 + 0.37 * slow
        rz = s * (0.66 + 0.29 * slow)
      } else if (fight) {
        rx = s < 0 ? -1.06 - strike * 0.942 : -0.46 - strike * 0.32
        rz = s * 0.19
      } else if (hug || date) {
        rx = hug ? -1.43 : -0.98
        ry = -s * (hug ? 0.17 : 0.36)
        rz = s * (hug ? 0.32 : 0.12)
      } else if (snacking) {
        rx = -1.2 - 0.84 * bite
        ry = -s * 0.37
        rz = 0
      } else if (spin) {
        rx = -0.57
        rz = s * (1.36 + 0.34 * slow)
      } else if (spar || argument) {
        rx = -0.91 - (s > 0 ? 0.44 + 0.46 * mime : 0.19)
        rz = s * 0.23
      } else if (working) {
        rx = -1.048 + s * 0.046 * sin(t * 12)
        ry = s * 0.257
        rz = 0
      } else if (reading || tea || water) {
        rx = (reading ? -1.29 : -1.125) - sip * 0.58
        ry = -s * (tea ? 0.29 : 0.019)
        rz = 0
      } else if (dancing || (waving && s > 0)) {
        rx = dancing ? -0.66 - 0.63 * cos(t * 5.34 + s) : -0.348
        rz = s * (dancing ? 1.51 + s * 0.96 * sway + 0.38 * beat : 2.064 + 0.334 * beat)
      } else if (talking && s * slow > 0) {
        rx -= 0.964 * s * slow
        rz += 0.419 * slow
      } else if (resting) {
        rx = -0.545
        ry = -s * 0.863
        rz = 0
      }
      const elbow = snacking
        ? -1.03
        : hug
          ? -0.72
          : spar
            ? -1.05 + 0.77 * mime
            : working
              ? -0.64 + 0.08 * sin(t * 12 + s)
              : reading || tea
                ? -0.87
                : dancing
                  ? -0.59 - 0.4 * s * sway
                  : fight
                    ? -0.49 + 0.36 * strike
                    : walk
                      ? -0.39 - 0.2 * s * step
                      : -0.18
      elbows[i](elbow)
      arms[i].userData.elbow = elbow
      arms[i].rotation.set(rx - elbow * 0.49, ry, rz, 'YXZ')
      arms[i].scale.y = 1
      if (weapon.visible && i === 0) {
        weapon.position.set(0, -0.46, 0.053).applyEuler(arms[i].rotation).add(arms[i].position)
        weapon.rotation.set(profile.species === 'elf' ? 0 : 0.26 + strike * 0.815, -0.31, 0.28)
      }
      const pen = props.pens[i]
      pen.visible = working
      if (working) {
        pen.position
          .set(
            0,
            -0.241 - 0.219 * cos(elbow) - 0.052 * sin(elbow),
            0.052 * cos(elbow) - 0.219 * sin(elbow),
          )
          .applyEuler(arms[i].rotation)
          .add(arms[i].position)
        const keyHeight = 0.956 + 0.042 * (1 - s * sin(t * 12)) - node.position.y
        pen.rotation.set(
          Math.asin(Math.max(-1, Math.min(1, (pen.position.y - keyHeight) / 0.6))),
          s * (0.157 * sin(t * 4 + s) - 0.089),
          0,
          'YXZ',
        )
      }
    }
    const blend = Math.exp(-Math.max(0.001, time - last) * 21)
    joints.forEach((j, i) => {
      j.quaternion.slerp(poses[i], blend)
      poses[i].copy(j.quaternion)
    })
    if (weapon.visible) {
      const a = arms[0].userData.elbow
      weapon.position
        .set(0, -0.241 - 0.219 * cos(a) - 0.053 * sin(a), 0.053 * cos(a) - 0.219 * sin(a))
        .applyQuaternion(arms[0].quaternion)
        .add(arms[0].position)
    }
    last = time
    props.read.visible = reading
    props.tea.visible = tea
    props.water.visible = props.drops.visible = water
    props.read.position.set(0, 1.113, 0.52)
    props.water.position.set(0, 1.04, 0.49)
    if (reading) props.read.rotation.x = 0.327 + 0.043 * slow
    if (tea) {
      props.tea.position.set(0, 1.014 + 0.341 * sip, 0.496)
      props.tea.rotation.x = -0.517 * sip
    }
    if (water) {
      props.water.rotation.z = 0.536 + 0.122 * slow
      const flow = (t * 2.73) % 1
      props.drops.position.set(-0.572 - 0.051 * flow, 0.897 - 0.493 * flow, 0.489)
    }
  }
  root.userData.animate(0)
  return root
}
