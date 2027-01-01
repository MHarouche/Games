import * as T from 'three'
import {
  Craft,
  group,
  blend,
  gold,
  light,
  milk,
  PI,
  sin,
  cos,
  abs,
  tau,
  sides,
  spring,
} from './craft.js'

// Paint the facial details directly in cylindrical UV space, following the cheeks.
function faceMap(p, male, closed) {
  const image = document.createElement('canvas')
  image.width = image.height = 1024
  const ctx = image.getContext('2d')
  ctx.scale(1.024, 1.024)
  ctx.fillStyle = p.skin
  ctx.fillRect(0, 0, 1000, 1000)
  function fill(path, color, stroke = 0) {
    const curve = new Path2D(path)
    if (stroke) {
      ctx.strokeStyle = color
      ctx.lineWidth = stroke
      ctx.lineCap = 'round'
      ctx.stroke(curve)
    } else {
      ctx.fillStyle = color
      ctx.fill(curve)
    }
  }
  function dot(x, y, w, h, color) {
    ctx.beginPath()
    ctx.ellipse(x, y, w, h, 0, 0, tau)
    ctx.fillStyle = color
    ctx.fill()
  }
  function wash(x, y, w, h, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, w)
    g.addColorStop(0, color)
    g.addColorStop(1, '#ff718000')
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(1, h / w)
    ctx.translate(-x, -y)
    dot(x, y, w, w, g)
    ctx.restore()
  }
  const fringe = ctx.createLinearGradient(0, 200, 0, 566)
  fringe.addColorStop(0, '#b444738e')
  fringe.addColorStop(1, '#f99d7b00')
  ctx.fillStyle = fringe
  ctx.fillRect(0, 0, 1000, 566)
  for (const s of sides) {
    ctx.save()
    if (s === 1) {
      ctx.translate(1000, 0)
      ctx.scale(-1, 1)
    }
    wash(268, 653, 148, 77, male ? '#ee817b58' : '#ff717c8e')
    wash(284, 494, 140, 48, '#d9608842')
    if (!male) for (let k = 0; k < 4; k++) fill('M' + (239 + 18 * k) + ' 637l-10 17', '#de7779ad', 3)
    ctx.save()
    ctx.translate(0, 553)
    ctx.scale(1, male ? 0.74 : 1)
    ctx.translate(0, -553)
    fill(
      male
        ? 'M172 427 Q190 385 254 404 L405 467 Q363 469 306 444 Q215 404 172 427'
        : 'M165 419 Q234 346 406 435 Q307 401 248 407 Q201 405 165 419',
      male ? '#69526b' : p.shaded,
    )
    fill('M180 467 Q267 412 383 492 Q247 428 180 467', '#a3465f8a')
    if (closed) {
      fill('M155 567Q273 654 404 568Q285 624 158 547L195 579Z', '#3d1c36')
      fill('M224 592L169 603L204 577Z', '#40172d')
      ctx.restore()
      ctx.restore()
      continue
    }
    const eye = 'M158 500Q234 446 329 490Q385 516 405 566 Q366 627 288 624Q196 626 158 500Z'
    const white = ctx.createLinearGradient(0, 467, 0, 610)
    white.addColorStop(0, '#c2aabe')
    white.addColorStop(0.48, '#fffafb')
    white.addColorStop(1, '#fffefb')
    fill(eye, white)
    ctx.save()
    ctx.clip(new Path2D(eye))
    dot(297, 545, 78, 91, '#311831')
    const iris = ctx.createLinearGradient(0, 486, 0, 624)
    iris.addColorStop(0, '#291535')
    iris.addColorStop(0.45, p.iris)
    iris.addColorStop(1, p.glint)
    dot(297, 545, 70, 83, iris)
    dot(297, 529, 36, 60, '#341631')
    fill('M241 560Q300 646 355 558Q341 615 298 615Q249 610 241 560', p.glint)
    for (let k = 0; k < 12; k++) {
      const a = PI * 0.07 + k * PI * 0.079
      dot(297 + cos(a) * 58, 545 + sin(a) * 65, 2.4, 4, light)
    }
    dot(268, 511, 17, 18, '#fff')
    dot(292, 491, 6, 6, milk)
    dot(340, 575, 8, 9, '#fff5de')
    dot(259, 588, 4, 4, milk)
    ctx.restore()
    fill(
      'M407 563 Q391 530 337 504Q254 464 180 515Q186 548 215 586 Q167 563 139 499L103 467L164 482Q226 439 311 476Q387 503 407 563',
      '#33182c',
    )
    fill('M184 493 Q139 474 137 440 Q172 474 214 471 M159 511 L112 507 L170 542', '#371327')
    if (!male) fill('M204 476L174 441L225 477M188 559L145 562L202 580', '#411c38')
    fill('M232 604Q272 631 335 616Q274 642 232 604', '#923e54')
    fill('M223 597L193 595L233 608', '#823648')
    ctx.restore()
    ctx.restore()
  }
  wash(500, 675, 43, 27, '#ee746b8c')
  dot(495, 660, 8, 4, '#fffbea')
  fill('M489 685Q498 694 512 682', '#b9605b', 4)
  wash(500, 780, 64, 25, '#ed576681')
  fill('M433 755 Q472 769 498 766Q539 769 565 749 Q523 789 433 755', '#9d444f')
  dot(501, 786, 15, 3, '#fff5df')
  const map = new T.CanvasTexture(image)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
function face(parent, p, male) {
  const rows = [
    [-0.592, 0.007, 0.009, 0.307],
    [-0.57, 0.095, 0.162, 0.201],
    [-0.524, 0.189, 0.225, 0.189],
    [-0.452, 0.294, 0.316, 0.117],
    [-0.341, 0.404, 0.403, 0.055],
    [-0.227, 0.461, 0.455, 0.024],
    [-0.079, 0.493, 0.478, 0.015],
    [0.085, 0.509, 0.501, 0],
    [0.27, 0.48, 0.467, 0],
    [0.45, 0.394, 0.387, 0],
    [0.572, 0.266, 0.274, 0],
    [0.642, 0.024, 0.024, 0],
  ]

  const samples = 76,
    levels = 64,
    verts = [],
    uv = [],
    indices = [],
    rgb = []
  for (let i = 0; i <= levels; i++) {
    const y = -0.592 + (1.234 * i) / levels
    const j = Math.max(1, rows.findLastIndex((a) => a[0] <= y) + 1)
    const a = rows[j - 1],
      b = rows[Math.min(j, rows.length - 1)]
    const t = (y - a[0]) / (b[0] - a[0] || 1)
    const [_, r, d, offset] = a.map((v, k) => v + (b[k] - v) * t)
    for (let n = 0; n <= samples; n++) {
      const phi = (n / samples - 0.5) * tau,
        x = r * sin(phi)
      const bump = 0.066 * Math.exp(-((x / 0.054) ** 2) - ((y + 0.211) / 0.093) ** 2)
      verts.push(x, y, offset + d * cos(phi) + (cos(phi) > 0.5 ? bump : 0))
      uv.push(0.5 + phi * 0.431, 0.5 + y * 0.8)
      const k = i * (samples + 1) + n
      if (i < levels && n < samples)
        indices.push(k, k + 1, k + samples + 1, k + 1, k + samples + 2, k + samples + 1)
      const shade = Math.max(0, 0.98 - 0.24 * Math.abs(phi) * 0.37 - 0.13 * Math.max(0, y * 3))
      rgb.push(1, shade, shade + 0.019)
    }
  }
  const geo = new T.BufferGeometry()
  for (const [name, array, size] of [
    ['position', verts, 3],
    ['uv', uv, 2],
    ['color', rgb, 3],
  ])
    geo.setAttribute(name, new T.Float32BufferAttribute(array, size))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const textures = [faceMap(p, male, false), faceMap(p, male, true)]
  const mat = new T.MeshBasicMaterial({ map: textures[0], vertexColors: true })
  parent.add(new T.Mesh(geo, mat))
  return (blink) => {
    mat.map = textures[blink ? 1 : 0]
  }
}
export function portrait(parent, p, id) {
  const head = group(parent, 0, 2.012, 0.018)
  const fairy = id === 0,
    elf = id === 1,
    male = id === 2
  const expression = face(head, p, male)
  const ears = new Craft(),
    hair = new Craft(),
    jewels = new Craft()
  const highlights = new Craft()
  for (const s of sides) {
    if (elf) {
      ears.sweep(p.skin, [
        [s * 0.397, -0.13, 0.076, 0.046, 0.04],
        [s * 0.522, -0.107, 0.075, 0.144, 0.074],
        [s * 0.688, -0.05, 0.061, 0.104, 0.05],
        [s * 0.974, 0.107, 0.018, 0, 0],
      ])
      ears.sweep('#ea8e77', [
        [s * 0.508, -0.13, 0.155, 0.015],
        [s * 0.611, -0.075, 0.137, 0.061],
        [s * 0.863, 0.051, 0.076, 0],
      ])
    } else ears.oval(p.skin, s * 0.471, -0.128, 0.028, 0.085, 0.123, 0.057, -0.24 * s)
    const x = s * (elf ? 0.63 : 0.507)
    jewels.gem(p.jewel, x, -0.194, 0.132, 0.046)
    jewels.piping(gold, 0.009, [x, -0.192, 0.15], [x, -0.305, 0.16])
    jewels.gem(fairy ? milk : p.jewel, x, -0.365, 0.163, 0.034)
  }
  ears.mount(head, 3)
  hair.oval(p.shaded, 0, 0.079, -0.12, 0.57, 0.63, 0.551, 0, 0, 0, 38)
  hair.oval(blend(p.root, p.hair, 0.58), 0, 0.369, -0.007, 0.548, 0.383, 0.519, 0, 0, 0, 36)
  function lock(obj, path, i, tone = p.hair, shine = true) {
    obj.sweep(
      (t) =>
        blend(
          t < 0.52 ? p.root : tone,
          t < 0.52 ? tone : p.silk,
          t < 0.52 ? t * 1.92 : (t - 0.52) * 1.06,
        ),
      path,
      10,
      undefined,
      4,
    )
    if (shine) {
      const line = path.map(([x, y, z, r, d], k) => [
        x + r * 0.21,
        y,
        z + (d || r) * 0.96,
        k === 0 || k === path.length - 1 ? 0 : 0.0045,
      ])
      obj.sweep(blend(tone, p.silk, 0.43), line, 5)
    }
  }
  for (let i = 0; i < 20; i++) {
    const a = 0.93 + ((tau - 1.86) * i) / 19
    const bottom = (male ? -0.43 : -0.644) + sin(i * 2.2) * 0.13
    const curve = [
      [0.021, 0.743, 0.006],
      [0.449, 0.598, 0.16],
      [0.553, 0.217, 0.145],
      [0.556, -0.19, 0.109],
      [0.458, bottom, 0.002],
    ]
    hair.sweep(
      (t) => blend(p.root, p.shaded, t),
      curve.map(([r, h, w]) => [sin(a) * r, h, cos(a) * r - 0.082, w, w * 0.87]),
      10,
      new T.Vector3(sin(a), 0, cos(a)),
    )
  }
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const path = [
        [0.016 * s, 0.721, -0.13, 0.028, 0.018],
        [s * (0.24 + 0.055 * i), 0.652, 0.137 - i * 0.13, 0.139, 0.095],
        [s * (0.462 + i * 0.029), 0.401, 0.245 - i * 0.135, 0.16, 0.107],
        [s * (0.533 + 0.026 * i), 0.146, 0.17 - i * 0.142, 0.107, 0.062],
        [s * (0.51 + 0.04 * i), -0.272 + 0.043 * i, 0.16 - i * 0.14, 0, 0],
      ]
      lock(hair, path, i, blend(p.root, p.hair, 0.83))
    }
    for (let j = 0; j < 2; j++) {
      const shift = j * 0.056
      lock(
        hair,
        [
          [s * 0.286, 0.57, 0.255, 0.04, 0.053],
          [s * (0.452 + shift), 0.33, 0.318 - shift, 0.133, 0.069],
          [s * (0.474 + shift), 0.04, 0.285 - shift, 0.107, 0.066],
          [s * (0.483 + shift), -0.233, 0.264 - shift, 0.065, 0.051],
          [s * (0.369 + shift), male ? -0.363 : -0.574, 0.29, 0.003, 0.003],
        ],
        j,
      )
    }
  }
  for (let i = -4; i <= 4; i++) {
    const s = i < 0 ? -1 : 1
    const n = abs(i)
    const endX =
      (i === 0 ? -0.041 : s * (0.116 * n + 0.064)) + (male && n < 3 ? 0.083 : elf && n <= 2 ? -0.108 : 0)
    const endY =
      (i === 0 ? 0.029 : n === 1 ? 0.168 : n === 2 ? 0.213 : n === 3 ? 0.093 : -0.076) +
      (male ? -0.073 * sin(i + 2) : elf ? 0.074 : 0)
    const x = i * 0.085 + (male ? -0.061 : elf ? 0.068 : 0)
    const path = [
      [(x - 0.036) * 0.43, 0.719, 0.114, 0.012, 0.009],
      [x * 0.76 - 0.012, 0.601, 0.384 - 0.012 * n, 0.119, 0.083],
      [x * 1.07 + 0.034, 0.404, 0.515 - 0.018 * n, 0.119, 0.079],
      [x * 1.173 + 0.025, 0.251 + 0.024 * sin(i * 1.55), 0.532 - 0.011 * n * n, 0.098, 0.061],
      [endX, endY, 0.526 - 0.012 * n * n, 0.007, 0.009],
    ]
    lock(hair, path, i, blend(p.hair, p.silk, 0.11 + 0.081 * sin(i * 1.57)))
    if (i === -1 || i === 2) {
      const path2 = [
        [x, 0.703, 0.272, 0.008, 0.01],
        [x + 0.099, 0.529, 0.488, 0.053, 0.035],
        [x + 0.069, 0.316, 0.596, 0.041, 0.022],
        [x - 0.085, 0.144, 0.573, 0.018, 0.013],
        [x - 0.129, 0.103, 0.552, 0, 0],
      ]
      lock(hair, path2, i, blend(p.hair, p.silk, 0.29))
    }
    const dx = x * 1.128 + 0.034
    highlights.sweep(
      blend(p.silk, milk, 0.22),
      [
        [dx - 0.036, 0.371, 0.593 - 0.025 * n, 0.001],
        [dx, 0.337 + 0.024 * sin(i), 0.611 - 0.024 * n, 0.016],
        [dx + 0.035, 0.35 + 0.016 * cos(i), 0.607 - 0.026 * n, 0.001],
      ],
      6,
    )
  }
  const ribbons = []
  function tail(side) {
    const node = group(head, side * 0.448, elf ? 0.635 : 0.433, -0.358)
    const strands = new Craft()
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6,
        z = cos(a) * 0.14,
        wide = sin(a) * 0.128
      const s = side || 1,
        offset = elf ? -0.45 : 0
      const path = [
        [0, 0, 0, 0.087, 0.057],
        [s * (0.215 + wide + offset * 0.32), 0.046 + 0.085 * sin(a), -0.201 + z, 0.122, 0.108],
        [s * (0.357 + wide + offset), -0.46, -0.292 + z, 0.128, 0.094],
        [s * (0.263 + wide * 1.6 + offset), -1.19, -0.399 + z, 0.114, 0.071],
        [s * (0.525 + wide * 1.8 + offset), -1.82 + 0.14 * sin(i), -0.368 + z, 0.108, 0.069],
        [s * (0.476 + wide * 1.7 + offset), -2.197 + 0.18 * sin(i), -0.209 + z, 0.072, 0.045],
        [s * (0.136 + wide * 1.7 + offset), -2.304 + 0.277 * sin(i), -0.119 + z, 0.001, 0.001],
      ]
      lock(strands, path, i, blend(p.shaded, p.hair, 0.33 + 0.6 * cos(a)), i !== 1)
    }
    const mesh = strands.mount(node, 1)
    ribbons.push({ node, side, flow: spring(mesh, 46) })
  }
  if (elf) tail(0)
  for (const s of sides) {
    if (fairy) {
      tail(s)
      hair.oval(p.root, s * 0.525, 0.656, -0.202, 0.254, 0.267, 0.284, 0.03, 0, 0, 24)
      for (let i = 0; i < 7; i++) {
        const a = (tau * i) / 7
        hair.oval(
          blend(p.root, p.hair, i / 8),
          s * 0.514 + sin(a) * 0.064,
          0.663 + cos(a) * 0.051,
          -0.18,
          0.246,
          0.209,
          0.244,
          -s * a,
          0.18,
          a * 0.24,
          15,
        )
      }
      for (let i = 0; i < 7; i++)
        jewels.bead(
          light,
          s * (0.529 + 0.212 * cos(i * 0.48)),
          0.614 + 0.224 * sin(i * 0.48),
          0.068,
          0.029,
        )
      jewels.flower(s * 0.508, 0.551, 0.284, 0.128, '#ffccd7')
      jewels.piping(
        gold,
        0.014,
        [s * 0.585, 0.526, 0.284],
        [s * 0.734, 0.332, 0.171],
        [s * 0.765, 0.183, 0.091],
      )
      jewels.gem(light, s * 0.767, 0.106, 0.121, 0.047)
      for (let i = 0; i < 3; i++)
        jewels.oval(
          i % 2 ? milk : gold,
          s * (0.497 + i * 0.071),
          0.593 - i * 0.056,
          0.253,
          0.042,
          0.161,
          0.037,
          -s * 0.51,
        )
      jewels.gem(p.jewel, s * 0.508, 0.551, 0.331, 0.048)
    }
    if (elf)
      for (let j = 0; j < 5; j++) {
        const x = 0.271 + 0.064 * j
        jewels.oval(
          j % 2 ? light : gold,
          x * s,
          0.354 + j * 0.046,
          0.599 - 0.058 * j,
          0.051,
          0.147,
          0.028,
          -s * 0.76,
        )
      }
    if (male)
      for (let j = 0; j < 4; j++) {
        lock(
          hair,
          [
            [0.075 * s, 0.65, 0.18, 0.052],
            [s * 0.366, 0.477, 0.356, 0.123],
            [s * 0.554, 0.25, 0.223, 0.11],
            [s * (0.551 + 0.028 * j), 0.239 + 0.061 * j, 0.089 - 0.056 * j, 0.004],
          ],
          j,
        )
      }
  }
  if (elf) {
    jewels.piping(gold, 0.014, [-0.368, 0.431, 0.472], [0, 0.269, 0.644], [0.368, 0.431, 0.472])
    jewels.gem('#22cb94', 0, 0.278, 0.649, 0.052)
    for (let j = 0; j < 5; j++)
      hair.oval(p.root, 0.226 - 0.072 * j, 0.688, 0.347 - 0.052 * j, 0.153, 0.112, 0.182, -0.13 * j)
  }
  if (male)
    for (let j = 0; j < 6; j++) {
      const x = j * 0.087
      lock(
        hair,
        [
          [0.254, 0.451, 0.199, 0.041, 0.044],
          [0.124 - x * 0.14, 0.654, 0.247, 0.112, 0.092],
          [-0.175 - x * 0.37, 0.666 - x * 0.15, 0.319, 0.109, 0.079],
          [-0.421 - x * 0.26, 0.482 - x * 0.23, 0.333, 0.049, 0.055],
          [-0.588, 0.383 - x * 0.21, 0.201, 0.002, 0.002],
        ],
        j,
        blend(p.hair, p.shaded, 0.137 * j),
      )
    }
  hair.mount(head, 1)
  highlights.mount(head, 1, false)
  jewels.mount(head, 2, false)
  return {
    head,
    update(t, dt, momentum, turn) {
      expression(t % 3.92 < 0.111 || t % 8.34 < 0.096)
      for (const { node, side, flow } of ribbons) {
        node.rotation.x = 0.006 + 0.056 * momentum + 0.041 * sin(2 * t + side)
        node.rotation.z = (elf ? -0.62 : 0) + side * (0.028 + 0.079 * momentum) + 0.08 * sin(t * 1.7)
        flow(
          t,
          dt,
          turn * 0.46 + 0.104 * sin(t * 2.31 + side),
          0.048 * sin(t * 1.7) + 0.153 * side * momentum,
        )
      }
    },
  }
}
