import { pt } from './locales/pt-BR.js'
import { desks } from './realms.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const PI = Math.PI,
  TAU = 2 * PI
const wood = '#a65936',
  beam = '#87412a',
  trim = '#d98c4f',
  maple = '#f0b567',
  ink = '#643128',
  cream = '#ffe6ad',
  brass = '#ffbc43',
  rosa = '#f6837b'
const greens = ['#86bb50', '#56a751', '#428353', '#b1cf58', '#4a9963']
const library = [
  '#ea7960',
  '#ab5971',
  '#81b4ae',
  '#e7af48',
  '#5c8089',
  '#e09686',
  '#89a857',
  '#a882a7',
  '#f6ce8d',
]
function texture(size, painter) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  painter(canvas.getContext('2d'), size)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

function rugTexture() {
  return texture(1024, (c) => {
    c.translate(512, 512)
    const oval = (x, y, rx, ry, col, angle = 0) => {
      c.fillStyle = col
      c.beginPath()
      c.ellipse(x, y, rx, ry, angle, 0, TAU)
      c.fill()
    }
    const disk = (r, col) => oval(0, 0, r, r, col)
    function dash(r, col, num, w) {
      c.strokeStyle = col
      c.lineWidth = w
      c.lineCap = 'round'
      for (let i = 0; i < num; i++) {
        c.beginPath()
        c.arc(0, 0, r, (i * TAU) / num, ((i + 0.54) * TAU) / num)
        c.stroke()
      }
    }
    for (let i = 0; i < 42; i++) {
      c.rotate(TAU / 42)
      oval(0, -457, 44, 49, '#f6c87b')
      oval(0, -453, 40, 46, '#ffe2af')
      oval(0, -479, 5, 7, '#c68552')
    }
    disk(466, '#cc7847')
    disk(455, '#f9b875')
    disk(441, '#ffedbc')
    disk(429, '#558e79')
    disk(419, '#7cb39a')
    dash(407, '#fff3b3', 80, 6)
    for (let i = 0; i < 20; i++) {
      c.rotate(TAU / 20)
      oval(0, -379, 9, 10, '#ffde88')
      oval(-21, -351, 9, 24, '#ffebb8', -0.65)
      oval(21, -351, 9, 24, '#ffebb8', 0.65)
      oval(0, -327, 15, 20, '#f29e83')
      oval(0, -318, 4, 7, '#fff5d4')
    }
    disk(287, '#669b87')
    disk(277, '#91c0a2')
    dash(262, '#ffe8ac', 60, 4)
    for (let i = 0; i < 10; i++) {
      c.rotate(TAU / 10)
      oval(0, -156, 43, 83, '#ffefbe')
      oval(0, -136, 23, 58, '#ffdb94')
      oval(60, -185, 8, 14, '#fff1bd', 0.31)
    }
    disk(92, '#e48d66')
    disk(78, '#ffcf65')
    dash(61, '#fff2c4', 17, 6)
  })
}

function windowTexture() {
  return texture(512, (c) => {
    const grad = c.createLinearGradient(0, 0, 0, 512)
    grad.addColorStop(0, '#83e1db')
    grad.addColorStop(0.6, '#fcf4b0')
    grad.addColorStop(1, '#ffb46b')
    c.fillStyle = grad
    c.fillRect(0, 0, 512, 512)
    c.fillStyle = '#fffdd6'
    c.beginPath()
    c.arc(312, 184, 67, 0, TAU)
    c.fill()
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ['#d6ec9e', '#a0d596', '#5db799'][i]
      for (let j = 0; j < 16; j++) {
        const h = 243 + 61 * i + 63 * Math.cos(j * 0.54 + i * 0.5)
        c.beginPath()
        c.moveTo(j * 34 - 50, 512)
        c.lineTo(j * 34, h)
        c.lineTo(j * 34 + 56, 512)
        c.fill()
      }
    }
    c.fillStyle = '#fffde990'
    for (const x of [60, 112, 334]) {
      c.beginPath()
      c.moveTo(x + 190, 0)
      c.lineTo(x + 217, 0)
      c.lineTo(x - 160, 512)
      c.lineTo(x - 187, 512)
      c.fill()
    }
  })
}

export function createStudio(scene, realm = 'dardalo', count = 4) {
  const city = realm === 'fairylimer',
    snow = realm === 'shinoa',
    fire = realm === 'krypta'
  const palette = snow
    ? ['#6385b7', '#3c5d84', '#a4e5f1', '#caf3eb', '#475a84']
    : fire
      ? ['#71374b', '#492a4b', '#ff9350', '#ffb678', '#46253d']
      : city
        ? ['#71678f', '#3e456b', '#d6a486', '#fbe3ce', '#354163']
        : ['#a65936', '#87412a', '#d98c4f', '#f0b567', '#643128']
  const [wood, beam, trim, maple, ink] = palette
  let seed = 787
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const pick = (a) => a[Math.floor(random() * a.length)]
  const root = new T.Group()
  scene.add(root)
  const group = (p, x = 0, y = 0, z = 0, ry = 0) => {
    const o = new T.Group()
    p.add(o)
    o.position.set(x, y, z)
    o.rotation.y = ry
    return o
  }
  const shapes = new Map(),
    materials = new Map()
  function geom(key, make) {
    if (!shapes.has(key)) shapes.set(key, make())
    return shapes.get(key)
  }
  const sphere = new T.SphereGeometry(1, 10, 8),
    mini = new T.SphereGeometry(1, 7, 5),
    cube = new T.BoxGeometry()
  const glow = new T.MeshBasicMaterial({ color: '#fff4a3' })
  const moon = new T.MeshBasicMaterial({ color: '#fffbd1' })
  function part(p, g, x, y, z, color, sx = 1, sy = 1, sz = 1) {
    if (typeof color === 'string' && !materials.has(color))
      materials.set(color, new T.MeshStandardMaterial({ color, roughness: 0.87 }))
    const m = new T.Mesh(g, materials.get(color) || color)
    p.add(m)
    m.position.set(x, y, z)
    m.scale.set(sx, sy, sz)
    return m
  }
  const ball = (p, x, y, z, a, b, d, col) =>
    part(p, Math.max(a, b, d) < 0.15 ? mini : sphere, x, y, z, col, a, b, d)
  const box = (p, x, y, z, w, h, d, col, r = 0) => {
    if (!r) return part(p, cube, x, y, z, col, w, h, d)
    const g = geom([w, h, d, r].join('_'), () => new RoundedBoxGeometry(w, h, d, 1, r))
    return part(p, g, x, y, z, col)
  }
  function cyl(p, x, y, z, rt, rb, h, col, n = 16) {
    const k = Math.round((rb / rt) * 100) / 100
    return part(
      p,
      geom('c' + k + ',' + n, () => new T.CylinderGeometry(1, k, 1, n)),
      x,
      y,
      z,
      col,
      rt,
      h,
      rt,
    )
  }
  const ring = (p, x, y, z, r, t, col, flat = false) => {
    const o = part(
      p,
      geom('r' + t / r, () => new T.TorusGeometry(1, t / r, 7, 36)),
      x,
      y,
      z,
      col,
      r,
      r,
      r,
    )
    if (flat) o.rotation.x = -PI / 2
    return o
  }
  function rod(p, u, v, r, col, n = 8) {
    const a = new T.Vector3(...u),
      b = new T.Vector3(...v),
      dir = b.clone().sub(a),
      center = a.clone().lerp(b, 0.5)
    const o = cyl(p, ...center.toArray(), r, r, dir.length(), col, n)
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize())
    return o
  }
  const shadowTex = texture(64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, '#fff')
    g.addColorStop(0.6, '#ffffff88')
    g.addColorStop(1, '#ffffff00')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  })
  const shade = new T.MeshBasicMaterial({
    map: shadowTex,
    color: '#622612',
    opacity: 0.36,
    transparent: true,
    depthWrite: false,
  })
  const plane = new T.PlaneGeometry(1, 1)
  const shadow = (p, x, z, w, d, y = 0.012) => {
    let m = part(p, plane, x, y, z, shade, w, d, 1)
    m.rotation.x = -PI / 2
    return m
  }
  const glows = []
  const lampTex = texture(128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#ffffbe')
    g.addColorStop(0.2, '#ffdc7580')
    g.addColorStop(0.5, '#ffbf4428')
    g.addColorStop(1, '#ffc53200')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const gleam = new T.SpriteMaterial({
    map: lampTex,
    transparent: true,
    opacity: 0.53,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  function halo(p, x, y, z, w) {
    const s = new T.Sprite(gleam)
    s.position.set(x, y, z)
    s.scale.setScalar(w)
    p.add(s)
    glows.push(s)
  }
  function bloom(p, x, y, z, s, col, tilt = -0.5) {
    const f = group(p, x, y, z)
    f.scale.setScalar(s)
    f.rotation.x = tilt
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3
      ball(f, Math.sin(a) * 0.63, Math.cos(a) * 0.63, 0, 0.35, 0.48, 0.28, col).rotation.z = -a
    }
    ball(f, 0, 0, 0.18, 0.46, 0.45, 0.3, brass)
  }
  function plant(p, x, y, z, s = 1, pot = '#cf6446', petals = null) {
    const f = group(p, x, y, z)
    f.scale.setScalar(s)
    cyl(f, 0, 0.21, 0, 0.293, 0.213, 0.42, pot)
    cyl(f, 0, 0.386, 0, 0.33, 0.33, 0.115, pot)
    cyl(f, 0, 0.45, 0, 0.281, 0.28, 0.02, '#683221')
    cyl(f, 0, 0.28, 0, 0.29, 0.28, 0.048, cream)
    for (let i = 0; i < 11; i++) {
      let a = i * 2.4,
        h = 0.28 + random() * 0.46,
        l = 0.23 + random() * 0.23
      const b = group(f, 0, 0.42, 0, a)
      ball(b, l * 0.55, h * 0.52, 0, 0.11, h * 0.7, 0.13, pick(greens)).rotation.z = -Math.atan(l / h)
      if (petals && i % 3 === 0) {
        rod(b, [0, 0, 0], [l * 0.78, h + 0.18, 0], 0.02, '#45824b')
        bloom(f, Math.cos(a) * l * 0.78, h + 0.6, -Math.sin(a) * l * 0.78, 0.15, petals)
      }
    }
  }
  function vine(p, x, y, z, n = 9, s = 0.9) {
    const f = group(p, x, y, z)
    f.scale.setScalar(s)
    for (let i = 0; i < n; i++) {
      const a = Math.sin(0.85 * i) * 0.09,
        b = -0.115 * i
      rod(f, [a, b, 0], [Math.sin(0.85 * (i + 1)) * 0.09, b - 0.115, 0.01], 0.021, '#477c3a', 5)
      ball(
        f,
        a + (i % 2 ? 1 : -1) * 0.083,
        b - 0.07,
        0.05,
        0.097,
        0.159,
        0.075,
        pick(greens),
      ).rotation.z = (i % 2 ? 1 : -1) * 0.73
      if (i % 6 === 3) bloom(f, a, b, 0.119, 0.082, '#fff3ce')
    }
  }
  function mug(p, x, y, z, col, s = 1) {
    const f = group(p, x, y, z)
    f.scale.setScalar(s)
    cyl(f, 0, 0.106, 0, 0.123, 0.105, 0.201, col)
    cyl(f, 0, 0.21, 0, 0.109, 0.11, 0.01, '#763c21')
    ring(f, 0, 0.207, 0, 0.114, 0.014, col, true)
    ring(f, 0.13, 0.105, 0, 0.066, 0.02, col)
  }
  function book(p, x, y, z, w, color, rot = 0) {
    const f = group(p, x, y, z, rot)
    box(f, 0, 0.057, 0, w * 0.96, 0.073, w * 0.68, '#ffecbb')
    for (let j of [0.013, 0.107]) box(f, 0, j, 0, w, 0.024, w * 0.73, color)
    box(f, 0, 0.057, w * 0.35, w, 0.107, 0.035, color)
    for (const dx of [-0.4, 0.4]) box(f, dx * w, 0.06, w * 0.373, 0.035, 0.073, 0.015, brass)
  }
  function stack(p, x, y, z, w = 0.55) {
    for (let i = 0; i < 3; i++)
      book(p, x, y + 0.12 * i, z, w - 0.03 * i, pick(library), random() * 0.37 - 0.17)
  }
  function lantern(p, x, y, z, s = 1) {
    const f = group(p, x, y, z)
    f.scale.setScalar(s)
    cyl(f, 0, 0.06, 0, 0.21, 0.24, 0.12, beam, 8)
    cyl(f, 0, 0.35, 0, 0.19, 0.19, 0.48, glow, 8)
    for (let j = 0; j < 4; j++) {
      let a = PI * (0.25 + j * 0.5)
      cyl(f, 0.186 * Math.sin(a), 0.34, 0.186 * Math.cos(a), 0.026, 0.026, 0.52, beam, 6)
    }
    cyl(f, 0, 0.69, 0, 0.067, 0.31, 0.24, wood, 8)
    ball(f, 0, 0.83, 0, 0.062, 0.074, 0.062, brass)
    ring(f, 0, 0.92, 0, 0.077, 0.019, beam)
    halo(f, 0, 0.36, 0.06, 1.6)
  }

  // Eliptical edging, honey-colored boards and wooden front steps.
  box(root, 0, -0.32, -2, 15.84, 0.53, 11.86, beam, 0.24)
  box(root, 0, -0.162, -2, 16, 0.205, 11.99, wood, 0.091)
  for (let i = 0; i < 29; i++) {
    let z = (i - 14) * 0.414 - 2
    const edges = [-7.96, -6.29 + random() * 4.27, 0.32 + random() * 4.75, 7.96]
    for (let j = 1; j < edges.length; j++) {
      const a = edges[j - 1],
        b = edges[j],
        w = b - a
      box(
        root,
        (a + b) / 2,
        -0.058,
        z,
        w - 0.014,
        0.116,
        0.413,
        pick(
          city
            ? ['#dad1cc', '#e7e2e6', '#eee6dc']
            : snow
              ? ['#9abdd9', '#98b5d0', '#bbd6e7']
              : fire
                ? ['#803f46', '#974d4d', '#994943']
                : ['#e3a76a', '#eca96b', '#ebb071', '#efb676', '#e6a667', '#e9a468'],
        ),
        0.023,
      )
      for (const x of [a + 0.097, b - 0.097]) cyl(root, x, 0.002, z, 0.017, 0.017, 0.007, '#a45d34', 6)
      if (!city && w > 1.2)
        for (let k = 0; k < 2; k++)
          ball(
            root,
            a + 0.5 + random() * (w - 1),
            0.003,
            z + (random() - 0.5) * 0.25,
            0.2 + random() * 0.29,
            0.0015,
            0.01,
            '#d99456',
          )
    }
  }
  for (const x of [-7.95, 7.95]) box(root, x, -0.044, -2, 0.136, 0.14, 11.98, trim, 0.036)
  for (const z of [-7.976, 3.976]) box(root, 0, -0.048, z, 16, 0.122, 0.121, trim, 0.038)
  for (let j = 0; j < 3; j++)
    box(
      root,
      0,
      -0.18 - j * 0.119,
      4.145 + j * 0.31,
      2.67 + j * 0.2,
      0.17,
      0.38,
      j % 2 === 0 ? '#e2a86a' : trim,
      0.053,
    )
  for (const s of [-1, 1]) {
    for (const x of [1.8, 7.62]) {
      box(root, s * x, 0.25, 3.7, 0.4, 0.7, 0.4, wood, 0.065)
      box(root, s * x, 0.59, 3.7, 0.48, 0.14, 0.48, maple, 0.055)
      if (x < 3) lantern(root, s * x, 0.655, 3.7, 0.69)
      else ball(root, s * x, 0.74, 3.7, 0.157, 0.157, 0.157, brass)
    }
    box(root, 4.69 * s, 0.165, 3.75, 5.5, 0.342, 0.35, wood, 0.05)
    box(root, 4.69 * s, 0.345, 3.75, 5.55, 0.095, 0.45, trim, 0.036)
    for (let i = 0; i < 37; i++) {
      const x = s * (2.06 + i * 0.145)
      ball(root, x, 0.395, 3.75, 0.188, 0.099 + random() * 0.11, 0.21, pick(greens))
      if (i % 2 === 0)
        bloom(
          root,
          x,
          0.56 + random() * 0.17,
          3.75,
          0.105 + random() * 0.058,
          pick(['#fff5c7', '#f68684', '#ffc044', '#ffb2bf']),
          -1,
        )
      if (i % 7 === 2) vine(root, x, 0.44, 3.954, 6, 0.77)
    }
  }
  const rug = new T.Mesh(
    new T.PlaneGeometry(6.02, 6.02),
    new T.MeshStandardMaterial({ map: rugTexture(), alphaTest: 0.45, roughness: 1 }),
  )
  if (snow) rug.material.color.set('#a8dfff')
  if (fire) rug.material.color.set('#fc9086')
  if (city) {
    rug.material.map.dispose()
    rug.material.map = texture(512, (c) => {
      c.fillStyle = '#4b5679'
      c.fillRect(0, 35, 512, 447)
      c.strokeStyle = '#edc8a3'
      c.lineWidth = 4
      c.strokeRect(11, 46, 490, 425)
      c.fillStyle = '#f0dbad'
      c.font = 'bold 44px Georgia'
      c.textAlign = 'center'
      c.fillText('✦  FAIRYLIMER  ✦', 256, 403)
      for (let i = 0; i < 24; i++) {
        c.beginPath()
        c.arc(256, 226, 92 + (i % 4) * 17, (i * PI) / 12, ((i + 0.85) * PI) / 12)
        c.stroke()
      }
    })
  }
  rug.rotation.x = -PI / 2
  rug.position.set(0, 0.017, -0.39)
  rug.receiveShadow = true
  root.add(rug)

  // Central round forest window surrounded by two filled bookcases.
  const back = group(root, 0, 0, -7.69)
  box(back, 0, 1.8, 0, 4.12, 3.59, 0.3, beam, 0.13)
  for (let i = -7; i <= 7; i++) {
    const h = 3.25 + Math.sqrt(Math.max(0, 1 - (i / 7) ** 2)) * 1.04
    box(back, i * 0.27, h / 2, 0.12, 0.266, h, 0.22, i % 2 === 0 ? '#bc6944' : '#c67545', 0.024)
  }
  for (const s of [-1, 1]) {
    rod(back, [0, 4.47, 0.11], [2.29 * s, 3.33, 0.11], 0.183, beam)
    rod(back, [0, 4.565, 0.12], [2.29 * s, 3.43, 0.12], 0.104, trim)
  }
  if (city) {
    box(back, 0, 2.17, 0.226, 4.23, 3.81, 0.08, beam)
    for (let j = -2; j <= 2; j++) {
      box(back, 0.79 * j, 2.22, 0.31, 0.739, 3.29, 0.05, '#83d8eb')
      const h = 1.03 + Math.cos(j * 4) * 0.55
      box(back, 0.79 * j, 0.65 + h / 2, 0.356, 0.648, h, 0.043, '#51729d')
      for (let k = 0; k < h * 4; k++)
        box(back, 0.79 * j, 0.73 + 0.235 * k, 0.39, 0.5, 0.066, 0.025, '#ffd59a')
    }
  } else {
    const glass = new T.Mesh(
      new T.CircleGeometry(1.46, 64),
      new T.MeshBasicMaterial({ map: windowTexture() }),
    )
    back.add(glass)
    glass.position.set(0, 2.22, 0.259)
    ring(back, 0, 2.22, 0.26, 1.545, 0.171, beam)
    ring(back, 0, 2.22, 0.337, 1.49, 0.106, trim)
    ring(back, 0, 2.22, 0.351, 1.395, 0.034, cream)
    box(back, 0, 2.23, 0.289, 0.082, 2.84, 0.101, wood, 0.02)
    box(back, 0, 2.23, 0.292, 2.84, 0.089, 0.106, wood, 0.023)
    for (let j = 0; j < 4; j++) {
      const a = PI / 4 + (j * PI) / 2
      rod(
        back,
        [Math.cos(a) * 0.93, 2.22 + Math.sin(a) * 0.93, 0.3],
        [Math.cos(a) * 1.4, 2.22 + Math.sin(a) * 1.4, 0.3],
        0.036,
        wood,
      )
    }
    ring(back, 0, 2.22, 0.298, 0.94, 0.037, wood)
    // The winged heart above the desk catches the morning light.
    ring(back, 0, 2.22, 0.342, 0.243, 0.04, brass)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const feather = ball(
          back,
          s * (0.372 + i * 0.068),
          2.156 + i * 0.106,
          0.354,
          0.19 + i * 0.028,
          0.06,
          0.044,
          i === 1 ? '#ffd4eb' : '#fff4dc',
        )
        feather.rotation.z = s * (0.065 + i * 0.185)
      }
      ball(back, s * 0.071, 2.242, 0.428, 0.109, 0.165, 0.064, '#f75c8c').rotation.z = -s * 0.65
    }
    ball(back, -0.102, 2.311, 0.495, 0.03, 0.03, 0.019, moon)
    halo(back, 0, 2.22, 0.5, 0.84)
    if (snow) glass.material.color.set('#7acaff')
    if (fire) glass.material.color.set('#ff865e')
  }
  box(back, 0, 0.57, 0.39, 3.69, 0.23, 0.58, trim, 0.076)
  box(back, 0, 0.284, 0.3, 3.52, 0.565, 0.48, wood, 0.046)
  for (const s of [-1, 1]) {
    const wing = group(back, 5.336 * s, 0, 0.14)
    box(wing, 0, 1.45, 0, 1.58, 2.97, 0.158, wood, 0.07)
    box(
      wing,
      0,
      1.848,
      0.095,
      1.303,
      1.949,
      0.127,
      city ? '#b1ddfc' : fire ? '#fdb27b' : '#96e3de',
      0.053,
    )
    for (const y of [0.76, 1.77, 2.86]) box(wing, 0, y, 0.198, 1.664, 0.083, 0.191, trim, 0.026)
    box(wing, 0, 1.813, 0.198, 0.066, 2.061, 0.155, trim)
    plant(wing, 0.369 * s, 0.817, 0.211, 0.678, '#d7899a', '#f991a8')
    lantern(wing, -0.277 * s, 0.798, 0.238, 0.784)
    const f = group(back, s * 3.23, 0, 0.19)
    box(f, 0, 1.52, -0.11, 2.44, 3.05, 0.37, ink, 0.08)
    for (let i = 0; i <= 4; i++) {
      box(f, 0, 0.131 + i * 0.72, 0.186, 2.37, 0.127, 0.63, trim, 0.029)
    }
    for (let i = 0; i < 4; i++) {
      let x = -1.059
      for (let j = 0; j < 14; j++) {
        if (x > 0.897) break
        if ((j + 2 * i + (s > 0 ? 2 : 0)) % 6 === 2 && x < 0.52) {
          if ((j + i) % 3 === 0) plant(f, x + 0.26, 0.198 + i * 0.72, 0.217, 0.518, '#fdc176')
          else stack(f, x + 0.29, 0.198 + i * 0.72, 0.25, 0.492)
          x += 0.576
          continue
        }
        const h = 0.307 + random() * 0.268,
          w = 0.103 + random() * 0.109
        const b = group(f, x + w * 0.5, 0.195 + i * 0.72, 0.221 + random() * 0.039)
        box(b, 0, h / 2, 0, w, h, 0.371, pick(library))
        for (const y of [0.074, h - 0.078]) box(b, 0, y, 0.188, w * 0.85, 0.025, 0.012, cream)
        x += w + 0.011
      }
    }
    for (let a of [-1.142, 1.142]) box(f, a, 1.54, 0.165, 0.153, 3.08, 0.673, wood, 0.043)
    box(f, 0, 3.083, 0.17, 2.58, 0.187, 0.786, beam, 0.052)
    box(f, 0, 3.191, 0.17, 2.65, 0.078, 0.815, trim, 0.037)
    shadow(f, 0, 0.41, 3, 1.57)
    plant(f, 0.63 * s, 3.228, 0.107, 0.827, '#63b5aa')
    stack(f, -0.192 * s, 3.228, 0.21, 0.568)
    lantern(f, -0.828 * s, 3.228, 0.212, 0.727)
    for (const a of [0.46, 0.63, 0.89]) vine(f, a * s, 3.39, 0.622, Math.round(3 + random() * 8), 0.95)
    for (let i = 0; i < 5; i++) {
      const px = s * (0.31 + 0.175 * i),
        h = [4, 6, 3, 5, 7][i]
      for (let j = 0; j < h; j++) {
        const a = ball(
          f,
          px + Math.sin(j * 2.4) * 0.043,
          3.29 - j * 0.092,
          0.718,
          0.066 - 0.003 * j,
          0.115 - j * 0.005,
          0.063,
          ['#ec81a6', '#feadbc', '#ffc4da', '#ffb8cd', '#ffd3e5', '#ffdbeb', '#ffe1f6'][j],
        )
        a.rotation.z = Math.cos(j * 2.4) * 0.615
      }
    }
    plant(
      back,
      1.64 * s,
      0.674,
      0.522,
      0.898,
      s > 0 ? '#f9d498' : '#72b4ab',
      s > 0 ? '#eb8abc' : '#fff3b6',
    )
  }
  stack(back, -0.88, 0.685, 0.512, 0.503)
  lantern(back, 0.788, 0.685, 0.512, 0.65)
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.335,
      y = 4.56 - Math.abs(x) * 0.49
    for (let k = 0; k < 3; k++)
      ball(
        back,
        x + random() * 0.22 - 0.1,
        y + random() * 0.125,
        0.198,
        0.281,
        0.155 + random() * 0.11,
        0.251,
        pick(greens),
      )
    if (i % 2 === 0) bloom(back, x, y + 0.089, 0.449, 0.14, i % 4 === 0 ? '#ff977d' : '#fff4c7')
  }
  for (let x of [-1.93, -1.61, 1.64, 2.04])
    vine(back, x, 4.58 - Math.abs(x) * 0.49, 0.435, 6 + Math.floor(random() * 6), 0.91)

  // String lights along side rails and window.
  function lights(a, b, sag, n) {
    let prev = a
    for (let i = 1; i <= n; i++) {
      const u = i / n,
        p = a.map((v, k) => v + (b[k] - v) * u)
      p[1] -= sag * 4 * u * (1 - u)
      rod(root, prev, p, 0.018, ink, 6)
      if (i < n) {
        cyl(root, p[0], p[1] - 0.06, p[2], 0.031, 0.052, 0.124, beam, 8)
        ball(root, p[0], p[1] - 0.18, p[2], 0.094, 0.123, 0.094, i % 2 ? moon : glow)
        halo(root, p[0], p[1] - 0.19, p[2] + 0.035, 0.815)
      }
      prev = p
    }
  }
  for (let s of [-1, 1]) {
    const x = 7.69 * s
    lights([0, 4.62, -7.09], [x, 3.63, -7.36], 0.748, 14)
    lights([x, 3.63, -7.36], [x, 2.9, 0.487], 0.68, 14)
    for (let [z, h] of [
      [-7.36, 3.68],
      [0.487, 2.94],
    ]) {
      box(root, x, h / 2, z, 0.213, h, 0.227, wood, 0.05)
      box(root, x, h - 0.062, z, 0.299, 0.132, 0.29, trim, 0.044)
      ball(root, x, h + 0.11, z, 0.121, 0.16, 0.121, brass)
      for (let i = 0; i < 10; i++) {
        ball(
          root,
          x + 0.133 * Math.sin(i * 2),
          h - 0.25 - i * 0.164,
          z + 0.13 * Math.cos(i * 2),
          0.155,
          0.068,
          0.125,
          pick(greens),
        ).rotation.z = 0.57
      }
    }
    box(root, x, 0.564, -3.46, 0.151, 0.151, 7.94, wood, 0.045)
    for (let i = 0; i < 16; i++) box(root, x, 0.31, -7.29 + i * 0.52, 0.076, 0.602, 0.077, trim)
    plant(root, 6.879 * s, 0, -6.86, 1.72, '#e68656')
    shadow(root, 6.879 * s, -6.86, 1.76, 1.69)
  }

  // Desks, work screens, stationery, reading nook and tea counter.
  const targets = []
  function hit(x, y, z, w, h, d, action, name) {
    const o = new T.Mesh(cube, new T.MeshBasicMaterial({ visible: false }))
    o.position.set(x, y, z)
    o.scale.set(w, h, d)
    o.userData = { action, name }
    scene.add(o)
    targets.push(o)
  }
  function screenTexture(n) {
    return texture(256, (c) => {
      const grad = c.createLinearGradient(0, 0, 256, 256)
      grad.addColorStop(0, n === 1 ? '#9152ae' : '#247996')
      grad.addColorStop(1, n === 1 ? '#ffa1b1' : '#7cf3d2')
      c.fillStyle = grad
      c.fillRect(0, 0, 256, 256)
      c.fillStyle = '#fff6de'
      c.beginPath()
      c.roundRect(35, 28, 186, 186, 12)
      c.fill()
      c.fillStyle = n === 1 ? '#f17895' : '#64b5af'
      c.fillRect(35, 50, 186, 16)
      c.beginPath()
      c.arc(92, 126, 32, 0, TAU)
      c.fill()
      c.fillStyle = '#edab6e'
      c.fillRect(59, 173, 135, 12)
      for (let i = 0; i < 4; i++) {
        c.fillStyle = i % 2 ? '#91c1b2' : '#d1a9ba'
        c.fillRect(139, 92 + i * 18, 50 - i * 5, 10)
      }
    })
  }
  for (const [index, [x, station]] of desks(count).entries()) {
    const s = Math.sign(x),
      z = station - 0.954,
      narrow = count > 4
    const f = group(root, x, 0, z)
    f.scale.x = narrow ? 0.677 : 0.855
    shadow(f, 0, 0, 3.85, 1.834)
    for (const px of [-1.124, 1.124]) {
      for (const pz of [-0.397, 0.397]) {
        cyl(f, px, 0.337, pz, 0.104, 0.083, 0.77, beam, 10)
        cyl(f, px, 0.072, pz, 0.09, 0.091, 0.094, brass, 10)
      }
      box(f, px, 0.612, 0, 0.219, 0.191, 1.021, wood, 0.042)
    }
    box(f, 0, 0.658, 0, 2.43, 0.207, 1.045, wood, 0.044)
    box(f, 0, 0.789, 0, 2.809, 0.18, 1.239, '#ce7b40', 0.079)
    box(f, 0, 0.865, 0, 2.81, 0.095, 1.24, maple, 0.043)
    for (let j of [-0.75, 0, 0.75]) {
      box(f, j, 0.639, 0.517, 0.68, 0.186, 0.073, trim, 0.027)
      ball(f, j, 0.648, 0.576, 0.059, 0.046, 0.053, brass)
    }
    box(f, 0, 0.922, 0, 1.384, 0.018, 0.99, s > 0 ? '#a47c86' : '#589a85', 0.009)
    const mac = group(f, 0, 0.947, -0.183)
    mac.scale.x = 1.15
    box(mac, 0, 0.012, 0.308, 1.032, 0.061, 0.616, '#fbdec1', 0.027)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 10; j++)
        box(mac, -0.401 + j * 0.089, 0.053, 0.132 + i * 0.066, 0.074, 0.011, 0.055, '#926b68')
    box(mac, 0, 0.055, 0.491, 0.317, 0.016, 0.159, '#e3a98a')
    const lid = group(mac, 0, 0, 0)
    lid.rotation.x = -0.217
    box(lid, 0, 0.374, 0, 1.056, 0.748, 0.073, '#754435', 0.036)
    const screen = part(
      lid,
      plane,
      0,
      0.393,
      0.038,
      new T.MeshBasicMaterial({ map: screenTexture(s) }),
      0.958,
      0.597,
      1,
    )
    ball(lid, 0, 0.051, 0.04, 0.028, 0.018, 0.012, cream)
    stack(f, s * 0.964, 0.917, -0.197, 0.54)
    mug(f, s * 0.959, 0.912, 0.331, s > 0 ? '#9fdabc' : '#ff9893')
    if (s > 0) plant(f, -0.977, 0.915, -0.214, 0.625, '#e68a5c', '#fffced')
    else {
      cyl(f, 0.993, 0.958, -0.237, 0.156, 0.196, 0.073, wood)
      rod(f, [0.995, 0.929, -0.241], [1.072, 1.497, -0.315], 0.041, brass)
      rod(f, [1.072, 1.497, -0.315], [0.795, 1.658, -0.317], 0.041, brass)
      cyl(f, 0.791, 1.597, -0.32, 0.117, 0.26, 0.238, '#449887')
      ball(f, 0.796, 1.488, -0.32, 0.153, 0.075, 0.149, glow)
      halo(f, 0.793, 1.448, -0.3, 0.81)
    }
    hit(
      x,
      0.847,
      z,
      narrow ? 2.12 : 2.42,
      1.63,
      1.31,
      'work',
      s < 0 ? pt('Creative desk') : pt('Research desk'),
    )
    targets.at(-1).userData.seat = 'desk' + index
    const fabric = ['#56ad99', '#e98696', '#9081c3', '#e9a156', '#68a4bf', '#c680b8'][index]
    const chair = group(root, x, 0, station)
    shadow(chair, 0, 0.02, 1.23, 1.08)
    for (const s of [-1, 1]) {
      for (const u of [-1, 1]) {
        cyl(chair, s * 0.325, 0.3, u * 0.27, 0.055, 0.043, 0.58, wood)
        cyl(chair, s * 0.325, 0.08, u * 0.27, 0.048, 0.052, 0.141, brass)
      }
      cyl(chair, s * 0.36, 0.82, 0.34, 0.052, 0.06, 0.76, wood)
      ball(chair, s * 0.36, 1.22, 0.34, 0.074, 0.08, 0.074, brass)
    }
    box(chair, 0, 0.535, 0, 0.91, 0.12, 0.79, wood, 0.054)
    box(chair, 0, 0.63, 0, 0.88, 0.135, 0.76, fabric, 0.061)
    box(chair, 0, 0.932, 0.343, 0.77, 0.47, 0.135, wood, 0.079)
    box(chair, 0, 0.946, 0.386, 0.672, 0.372, 0.112, fabric, 0.057)
    for (let k = -1; k <= 1; k++) ball(chair, k * 0.182, 0.95, 0.446, 0.031, 0.031, 0.017, brass)
    hit(x, 0.66, station + 0.12, 1.04, 1.23, 0.86, 'sit', 'Chair')
    targets.at(-1).userData.seat = 'desk' + index
  }
  const couch = group(root, -6.917, 0, 0.41, PI * 0.5)
  shadow(couch, 0, 0, 3.439, 1.98)
  for (let x of [-0.975, 0.975])
    for (let z of [-0.396, 0.396]) cyl(couch, x, 0.123, z, 0.092, 0.062, 0.24, beam)
  box(couch, 0, 0.342, 0, 2.775, 0.427, 1.317, '#b7554e', 0.177)
  box(couch, 0, 0.886, -0.487, 2.714, 1.123, 0.393, '#d96359', 0.18)
  for (let dx of [-1, 1]) {
    box(couch, dx * 0.568, 0.559, 0.123, 1.113, 0.322, 0.964, '#ff9d7c', 0.159)
    box(couch, dx * 0.568, 0.991, -0.31, 1.1, 0.83, 0.402, '#f1866d', 0.185).rotation.x = -0.139
    box(couch, dx * 1.245, 0.622, 0.013, 0.325, 0.699, 1.229, '#ed7969', 0.16)
    box(
      couch,
      dx * 0.84,
      0.963,
      0.002,
      0.597,
      0.612,
      0.258,
      dx > 0 ? '#ffcf68' : '#fff0c1',
      0.128,
    ).rotation.set(-0.193, 0.186, dx * -0.332)
    bloom(couch, 0.821 * dx, 0.99, 0.132, 0.167, dx < 0 ? '#e58f85' : '#ffffce', -0.22)
  }
  for (const i of [0, 1]) {
    hit(-6.917, 0.65, 0.41 + (i ? 0.678 : -0.678), 1.48, 1.39, 1.35, 'sit', pt('Velvet couch'))
    targets.at(-1).userData.seat = 'sofa' + i
  }
  const side = group(root, -4.97, 0, 0.72)
  shadow(side, 0, 0, 1.51, 1.42)
  cyl(side, 0, 0.292, 0, 0.188, 0.26, 0.59, wood)
  cyl(side, 0, 0.573, 0, 0.643, 0.612, 0.154, trim, 30)
  cyl(side, 0, 0.656, 0, 0.633, 0.635, 0.039, maple, 30)
  book(side, -0.144, 0.679, 0.064, 0.558, '#548e80', -0.324)
  mug(side, 0.298, 0.676, 0.143, '#ffe3be')
  plant(side, 0.108, 0.672, -0.349, 0.363, '#eb7955')
  hit(-4.97, 0.47, 0.72, 1.275, 0.953, 1.293, 'read', pt('Reading nook'))
  const sh = group(root, -7.057, 0, -1.75)
  cyl(sh, 0, 0.807, 0, 0.093, 0.119, 1.608, cream)
  cyl(sh, 0, 0.091, 0, 0.211, 0.293, 0.182, beam)
  ball(sh, 0, 1.631, 0, 0.444, 0.182, 0.444, glow)
  if (city) {
    cyl(sh, 0, 1.741, 0, 0.324, 0.482, 0.544, '#f3c283', 32)
    for (let j = 0; j < 9; j++)
      rod(
        sh,
        [0.32 * Math.sin((j * TAU) / 9), 2, 0.32 * Math.cos((j * TAU) / 9)],
        [0.487 * Math.sin((j * TAU) / 9), 1.47, 0.487 * Math.cos((j * TAU) / 9)],
        0.011,
        cream,
      )
  } else {
    ball(sh, 0, 1.788, 0, 0.619, 0.388, 0.619, '#ef5845')
    for (let i = 0; i < 12; i++) {
      let a = i * 2.4,
        d = 0.4 + 0.168 * Math.sin(i * 4)
      ball(
        sh,
        d * Math.cos(a),
        1.785 + 0.392 * Math.sqrt(1 - (d / 0.62) ** 2),
        d * Math.sin(a),
        0.083,
        0.053,
        0.084,
        cream,
      )
    }
  }
  halo(sh, 0, 1.442, 0.082, 1.116)
  const counter = group(root, 6.953, 0, 0.667, -PI / 2)
  shadow(counter, 0, 0, 2.928, 1.948)
  box(counter, 0, 0.485, 0, 2.39, 0.942, 1.059, wood, 0.087)
  for (const x of [-0.569, 0.569]) {
    box(counter, x, 0.484, 0.503, 1.053, 0.71, 0.126, '#8db586', 0.041)
    ball(counter, x - Math.sign(x) * 0.292, 0.576, 0.602, 0.067, 0.071, 0.065, brass)
  }
  box(counter, 0, 0.972, 0, 2.546, 0.164, 1.186, maple, 0.068)
  const tea = group(counter, 0, 1.075, 0.027, 0.695)
  ball(tea, 0, 0.299, 0, 0.37, 0.31, 0.328, '#f7c458')
  cyl(tea, 0, 0.565, 0, 0.131, 0.253, 0.107, '#e79a4f')
  ball(tea, 0, 0.664, 0, 0.073, 0.061, 0.073, wood)
  ring(tea, 0.36, 0.294, 0, 0.192, 0.047, wood)
  rod(tea, [-0.216, 0.188, 0], [-0.53, 0.453, 0], 0.083, '#f6b843')
  cyl(tea, -0.522, 0.47, 0, 0.112, 0.072, 0.123, maple).rotation.z = 0.57
  mug(counter, 0.584, 1.058, 0.23, '#f9eee2')
  mug(counter, 0.899, 1.058, 0.026, '#ffa6b8')
  plant(counter, -0.763, 1.058, -0.16, 0.836, '#85baad', '#ffd1da')
  hit(6.953, 0.875, 0.667, 1.19, 1.653, 2.55, 'tea', pt('Chamomile tea'))
  for (const [x, z, s, col] of [
    [6.921, 2.59, 1.478, '#ff83ad'],
    [6.167, 2.92, 0.949, '#fff2b0'],
    [-7.014, 3.018, 1.198, '#ffd663'],
  ]) {
    plant(root, x, 0, z, s, '#cf6947', col)
    shadow(root, x, z, s, s)
    hit(x, 0.534, z, 0.775 * s, 1.112 * s, 0.775 * s, 'water', pt('Flower garden'))
  }
  hit(0, 0.068, 0.375, 3.562, 0.086, 3.513, 'dance', pt('Dance floor'))
  hit(0, 1.688, -7.43, 8.689, 3.46, 1.263, 'read', pt('Library'))
  for (const s of [-1, 1]) {
    const planter = group(root, s * 6.887, 0, -2.966)
    plant(
      planter,
      0,
      0,
      0,
      1.58,
      city ? '#af8088' : fire ? '#843056' : '#5baca7',
      s > 0 ? '#ffaca2' : '#ffef7f',
    )
    shadow(planter, 0, 0, 1.35, 1.12)
    for (let i = 0; i < 5; i++) {
      const a = i * 1.256
      bloom(
        planter,
        0.347 * Math.cos(a),
        1.47 + 0.164 * Math.sin(i),
        0.324 * Math.sin(a),
        0.172,
        i % 2 ? '#ffedca' : '#fc8da8',
      )
    }
  }
  // Batch all fixed furnishings by surface type, preserving normals and object colors.
  root.updateMatrixWorld(true)
  const layers = new Map()
  root.traverse((m) => {
    if (
      !materials.has(m.material?.color?.getHexString && '#' + m.material.color.getHexString()) &&
      ![glow, moon].includes(m.material)
    )
      return
    if (!m.isMesh || m.material.map) return
    const k = m.material.isMeshBasicMaterial
      ? 'unlit'
      : m.position.y < 0 && m.parent === root
        ? 'floor'
        : 'surface'
    if (!layers.has(k)) layers.set(k, { positions: [], normals: [], colors: [], indices: [], parts: [] })
    const { positions, normals, colors, indices, parts } = layers.get(k)
    const base = positions.length / 3,
      g = m.geometry,
      { position, normal } = g.attributes
    const norm = new T.Matrix3().getNormalMatrix(m.matrixWorld),
      v = new T.Vector3()
    const { r, g: green, b } = m.material.color
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(m.matrixWorld)
      positions.push(v.x, v.y, v.z)
      v.fromBufferAttribute(normal, i).applyNormalMatrix(norm)
      normals.push(v.x, v.y, v.z)
      colors.push(r, green, b)
    }
    if (g.index) for (const j of g.index.array) indices.push(base + j)
    else for (let i = 0; i < position.count; i++) indices.push(base + i)
    parts.push(m)
  })
  for (const [k, { positions, normals, colors, indices, parts }] of layers) {
    parts.forEach((m) => m.removeFromParent())
    const g = new T.BufferGeometry()
    for (const [n, a] of [
      ['position', positions],
      ['normal', normals],
      ['color', colors],
    ])
      g.setAttribute(n, new T.Float32BufferAttribute(a, 3))
    g.setIndex(indices)
    const m = new T.Mesh(
      g,
      k === 'unlit'
        ? new T.MeshBasicMaterial({ vertexColors: true })
        : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.84 }),
    )
    m.castShadow = k === 'surface'
    m.receiveShadow = k !== 'unlit'
    scene.add(m)
  }
  return { targets, shadowTex, gleam }
}
