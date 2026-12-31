import * as T from 'three'
const hues = { fairy: 0xff77e6, elf: 0x39ffe2, sprite: 0xffad42, vampire: 0xff2964 }
const tau = Math.PI * 2
const shard = new T.OctahedronGeometry(1),
  circle = new T.TorusGeometry(1, 0.012, 4, 56)
const glowMap = () => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const c = canvas.getContext('2d'),
    g = c.createRadialGradient(48, 48, 0, 48, 48, 48)
  for (const [r, color] of [
    [0, '#ffffff'],
    [0.18, '#ffffffbe'],
    [0.52, '#ffffff45'],
    [1, '#ffffff00'],
  ])
    g.addColorStop(r, color)
  c.fillStyle = g
  c.fillRect(0, 0, 96, 96)
  return new T.CanvasTexture(canvas)
}
// Two independently rotating, hand-drawn seals. Cached canvases keep the
// many fine arcs, spokes and star points down to one draw call per layer.
let map
const seals = []
export function seal(inner = false) {
  const index = Number(inner)
  if (seals[index]) return seals[index]
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d')
  c.translate(512, 512)
  c.strokeStyle = 'white'
  c.fillStyle = 'white'
  c.shadowColor = '#fbfaff'
  c.shadowBlur = 9
  const line = (path, w = 4, fill = false) => {
    c.beginPath()
    path.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
    c.closePath()
    c.lineWidth = w
    c.stroke()
    if (fill) c.fill()
  }
  const circle = (r, w = 4) => {
    c.lineWidth = w
    c.beginPath()
    c.arc(0, 0, r, 0, tau)
    c.stroke()
  }
  const star = (n, step, r, w) =>
    line(
      Array.from({ length: n }, (_, i) => [
        Math.sin((tau * i * step) / n) * r,
        Math.cos((tau * i * step) / n) * r,
      ]),
      w,
    )
  for (const r of inner ? [68, 84, 220, 235, 318] : [348, 354, 405, 421, 444, 486, 495])
    circle(r, r === 421 ? 9 : 3)
  if (inner) {
    star(7, 3, 315, 6)
    star(7, 2, 306, 3)
    star(5, 2, 66, 5)
    for (let i = 0; i < 7; i++) {
      c.rotate(tau / 7)
      c.save()
      c.translate(0, 270)
      circle(34)
      star(4, 1, 24, 4)
      c.restore()
      c.beginPath()
      c.ellipse(0, 149, 34, 73, 0, 0, tau)
      c.stroke()
    }
  } else {
    for (let i = 0; i < 96; i++) {
      c.rotate(tau / 96)
      if (i % 8 === 0) {
        line(
          [
            [-22, 395],
            [0, 327],
            [22, 395],
            [0, 440],
          ],
          5,
        )
        line(
          [
            [-8, 391],
            [0, 357],
            [8, 391],
            [0, 420],
          ],
          2,
          true,
        )
        c.save()
        c.translate(0, 465)
        circle(18)
        star(5, 2, 13, 2)
        c.restore()
      } else {
        line(
          [
            [-7, 452],
            [-8, 471],
            [0, 462 + (i % 10)],
            [9, 476],
            [8, 449 + (i % 7)],
          ],
          2.6,
        )
        if (i % 2 === 0)
          line(
            [
              [0, 371],
              [-6, 392],
              [0, 386],
              [6, 392],
            ],
            2,
            true,
          )
      }
    }
  }
  const texture = new T.CanvasTexture(canvas)
  texture.anisotropy = 4
  return (seals[index] = texture)
}
export function glyph(color, inner = false) {
  const m = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: seal(inner),
      color,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    }),
  )
  m.userData.seal = true
  m.rotation.x = -Math.PI / 2
  return m
}
export function aura(model, profile) {
  map ??= glowMap()
  const root = new T.Group()
  model.add(root)
  const hue = hues[profile.species],
    tint = new T.Color(hue)
  const lit = new T.MeshBasicMaterial({
    color: hue,
    transparent: true,
    depthWrite: false,
    opacity: 0.88,
  })
  const white = new T.MeshBasicMaterial({ color: '#ffffce', transparent: true })
  const hoop = new T.Mesh(circle, lit)
  root.add(hoop)
  hoop.rotation.x = Math.PI / 2
  const dust = new T.InstancedMesh(shard, lit, 22)
  root.add(dust)
  dust.frustumCulled = false
  const star = new T.Object3D()
  const mist = new T.Sprite(
    new T.SpriteMaterial({
      color: hue,
      map,
      transparent: true,
      opacity: 0.53,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  root.add(mist)
  const orb = new T.Group()
  root.add(orb)
  const rays = new T.InstancedMesh(shard, white, 15)
  orb.add(rays)
  rays.frustumCulled = false
  const flare = mist.clone()
  flare.material = mist.material.clone()
  flare.material.opacity = 0.96
  orb.add(flare)
  const corona = new T.Group()
  root.add(corona)
  const gleams = new T.InstancedMesh(
    shard,
    new T.MeshBasicMaterial({ color: '#fffbbc', transparent: true, depthWrite: false, opacity: 0.87 }),
    64,
  )
  const lances = new T.InstancedMesh(
    shard,
    new T.MeshBasicMaterial({ color: hue, transparent: true, depthWrite: false, opacity: 0.54 }),
    16,
  )
  gleams.frustumCulled = lances.frustumCulled = false
  corona.add(gleams, lances)
  const veil = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color: hue,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  veil.position.y = 0.46
  veil.scale.setScalar(4.9)
  corona.add(veil)
  const wheel = new T.Group()
  root.add(wheel)
  wheel.position.y = 0.028
  const layers = [glyph(hue), glyph('#fff1c6', true), glyph('#fffcca'), glyph(hue)]
  wheel.add(...layers)
  layers[1].position.y = 0.008
  return (t, p, f) => {
    root.visible = !profile.human
    if (!root.visible) return
    const healing = p.heal > 0
    const cast = p.cast,
      mode = !!cast || p.burst > 0 || p.action === 'magic' || !!(f?.attack && !f.attack.physical)
    wheel.visible = mode
    corona.visible = !!cast || p.burst > 0
    if (corona.visible) {
      const id = cast?.i ?? p.lastCast ?? 0
      const progress = cast?.phase ?? 1,
        expansion = cast ? 0 : 1 - p.burst / 1.15
      const mul = 1 + 0.19 * id,
        rad = (0.54 + 0.76 * progress + expansion * 1.2) * mul
      veil.material.opacity = cast ? 0.31 * progress : 0.64 * (1 - expansion)
      lances.material.opacity = cast ? 0.41 : Math.max(0, 0.69 * (1 - expansion))
      for (let i = 0; i < 16; i++) {
        const a = (tau * i) / 16 + t * 0.54,
          h = (0.079 + progress * (i % 2 ? 0.56 : 0.27) + expansion * 0.85) * mul
        star.position.set(Math.cos(a) * rad, h * 0.58, Math.sin(a) * rad)
        star.scale.set(0.022 + 0.014 * id, h, 0.056)
        star.rotation.set(0, -a, 0.19 + 0.28 * expansion, 'YXZ')
        star.updateMatrix()
        lances.setMatrixAt(i, star.matrix)
      }
      for (let j = 0; j < 32; j++) {
        const h = (j * 0.7548 + t * 0.41) % 1,
          angle = t * (j % 2 ? 0.82 : -0.88) + j * 2.4
        const r = rad * (0.61 + h * 0.45),
          shine =
            (0.035 + 0.069 * Math.abs(Math.sin(t * 4 + j))) *
            Math.sin(h * Math.PI) *
            (1 - expansion) *
            mul
        star.position.set(Math.cos(angle) * r, 0.18 + 2.36 * h + expansion * 0.86, Math.sin(angle) * r)
        for (let a = 0; a < 2; a++) {
          star.rotation.set(0, -p.angle + 0.21, (a * Math.PI) / 2, 'YXZ')
          star.scale.set(0.23 * shine, shine * (a ? 0.84 : 1.52), 0.24 * shine)
          star.updateMatrix()
          gleams.setMatrixAt(2 * j + a, star.matrix)
        }
      }
      gleams.instanceMatrix.needsUpdate = lances.instanceMatrix.needsUpdate = true
    }
    if (mode) {
      const k = cast?.phase ?? (p.burst > 0 ? 1 : p.action === 'magic' ? 0.84 : 0.52)
      const a = p.burst > 0 ? Math.min(1, p.burst * 2) : 1
      wheel.rotation.y = t * 0.72
      wheel.scale.setScalar((2.27 + 1.85 * k + 0.09 * Math.sin(t * 5)) * a)
      layers[1].rotation.z = -t * 1.93
      layers[2].rotation.z = -t * 1.02
      layers[2].position.y = 0.16 + 0.35 * k + 0.064 * Math.sin(t * 5)
      layers[2].material.opacity = 0.36
      layers[3].material.opacity = 0.94
      layers[3].rotation.z = t * 0.51
      layers[3].position.set(0, 0.39, 0)
      layers[3].rotation.y = -wheel.rotation.y - p.angle + 0.23
      layers[3].scale.setScalar(0.87)
      layers[3].visible = !!cast || p.burst > 0
      for (const g of layers) if (g !== layers[2]) g.material.color.set(g === layers[1] ? 0xfffbb8 : hue)
    }
    const active =
      mode || healing || f || p.action === 'magic' || p.action === 'wish' || p.action === 'fruit'
    lit.color.copy(tint)
    if (healing) lit.color.set(0x8cff86)
    mist.material.color.copy(lit.color)
    hoop.visible = !!active
    hoop.scale.setScalar(0.62 + 0.06 * Math.sin(t * 3))
    mist.position.set(0, 1, -0.04)
    mist.scale.setScalar(active ? 2.75 : 1.98)
    mist.material.opacity = active ? 0.55 : 0.255
    const n = active ? 22 : 9
    dust.count = n
    for (let i = 0; i < n; i++) {
      const h = (i * 0.618 + t * (active ? 0.55 : 0.23)) % 1,
        a = i * 2.4 + t * (active ? 2.8 : 0.77)
      const k = active ? 0.68 : 0.53 + 0.1 * Math.sin(i + t)
      const size = (active ? 0.052 : 0.031) * Math.sin(h * Math.PI)
      star.position.set(Math.cos(a) * k, 0.09 + h * (active ? 2.31 : 1.65), Math.sin(a) * k)
      star.scale.set(size, size * 2.1, size)
      star.rotation.y = a
      star.updateMatrix()
      dust.setMatrixAt(i, star.matrix)
    }
    dust.instanceMatrix.needsUpdate = true
    orb.visible = !!f?.attack
    if (f?.attack?.physical) {
      orb.visible = false
      return
    }
    if (!orb.visible) return
    const { phase, special } = f.attack
    const v = Math.min(1, Math.max(0, (phase - 0.19) / 0.52)),
      end = phase > 0.71 ? (phase - 0.71) / 0.29 : 0
    const dist = 0.54 + v * Math.max(0, (f.attack.distance || 4.24) / 1.12 - 0.54)
    const size = (special ? 1.8 : 1) * Math.min(1, phase * 6) * (1 - end)
    orb.position.set(0, 1.16 + 0.49 * Math.sin(v * Math.PI), dist)
    orb.scale.setScalar(size)
    flare.scale.setScalar(1.55 + end * 1.75)
    for (let i = 0; i < 15; i++) {
      const b = (tau * i) / 15,
        r = (0.14 + end * 0.95) * (0.78 + 0.21 * Math.sin(t * 11 + i))
      star.position.set(Math.sin(b) * r, Math.cos(b) * r, -0.03 * i * (1 - end))
      star.rotation.set(0.5, 0.19, -b)
      star.scale.set(0.028, 0.108 + 0.153 * end, 0.038)
      star.updateMatrix()
      rays.setMatrixAt(i, star.matrix)
    }
    rays.instanceMatrix.needsUpdate = true
  }
}
