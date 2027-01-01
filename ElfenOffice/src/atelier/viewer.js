import { controls } from './controls.js'
import * as T from 'three'
import { model } from './animation.js'
import { palettes, sin, cos, tau } from './craft.js'
import { glyph } from '../magic.js'
import { createStudio } from '../office.js'
import { createForest } from '../forest.js'
const canvas = document.querySelector('canvas')
const renderer = new T.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
  powerPreference: 'high-performance',
})
const camera = new T.OrthographicCamera(-5, 5, 4, -4, 0.02, 95)
const scene = new T.Scene()
const stage = new T.Group()
scene.add(stage)
const people = palettes.map((p, i) => model(i))
for (const { root } of people) scene.add(root)
const state = { selected: 0, mode: 'body', action: 'idle', playing: true }
let yaw = 0.256,
  pitch = 0.056,
  last = 0,
  zoom = 1,
  time = 0,
  office,
  forest,
  drag = null
const garden = new T.Color('#9bce90')
let lift = 0,
  travel = 0,
  stepTime = 0
const floor = glyph('#ffd692')
floor.position.y = 0.003
floor.scale.setScalar(6.31)
floor.material.opacity = 0.54
stage.add(floor)
const sun = new T.DirectionalLight('#ffe1cd', 2)
sun.position.set(-5, 9, 5)
scene.add(sun, new T.HemisphereLight('#fff8ef', '#efbcac', 1.84))
const sky = new T.Group()
stage.add(sky)
for (let j = 0; j < 3; j++) {
  const orbit = new T.Mesh(
    new T.TorusGeometry(2.85 + j * 0.117, 0.004 + (j === 1 ? 0.004 : 0), 5, 168),
    new T.MeshBasicMaterial({ transparent: true, opacity: j === 1 ? 0.34 : 0.19, color: '#f9d9ab' }),
  )
  sky.add(orbit)
}
const stars = new T.InstancedMesh(
  new T.OctahedronGeometry(1),
  new T.MeshBasicMaterial({ color: '#ffe6c8', transparent: true, opacity: 0.83 }),
  320,
)
stars.frustumCulled = false
sky.add(stars)
const tmp = new T.Object3D()
function sparkle(t) {
  for (let i = 0; i < stars.count; i++) {
    const mark = i < 48,
      a = mark ? (i * tau) / 48 : t * 0.036 + i * 2.394
    const r = mark ? 2.965 : 2.8 + (i % 36) * 0.183
    const size = mark ? (i % 4 ? 0.013 : 0.032) : 0.009 + 0.009 * sin(t * 1.5 + i)
    tmp.position.set(sin(a) * r, cos(a) * r, 0)
    tmp.rotation.z = -a
    tmp.scale.set(size, size * (mark && i % 4 === 0 ? 3.16 : 1.8), size)
    tmp.updateMatrix()
    stars.setMatrixAt(i, tmp.matrix)
  }
  stars.instanceMatrix.needsUpdate = true
}
const shadows = people.map(() => {
  const plane = new T.Mesh(
    new T.CircleGeometry(1, 48),
    new T.MeshBasicMaterial({ color: '#33172b', transparent: true, opacity: 0.27, depthWrite: false }),
  )
  plane.rotation.x = -Math.PI / 2
  scene.add(plane)
  return plane
})
function reset() {
  const field = state.mode === 'office'
  yaw = field ? 0.347 : 0.149
  pitch = field ? 0.573 : 0.075
  zoom = 1
}
function select(k) {
  if (['body', 'office', 'face'].includes(k)) {
    state.mode = k
    reset()
    if (k === 'office' && !office) {
      office = new T.Group()
      scene.add(office)
      createStudio(office)
      forest = createForest(office)
    }
  } else if (['0', '1', '2'].includes(k)) {
    state.selected = Number(k)
    if (k === '1' && state.action === 'fly') state.action = 'idle'
  } else if (k === 'reset') reset()
  else if (k === 'pause' || k === 'play') state.playing = !state.playing
  else {
    state.action = k
    state.playing = true
  }
}
controls(state, select)
canvas.onpointerdown = (e) => {
  drag = { x: e.clientX, y: e.clientY, yaw, pitch }
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove = (e) => {
  if (!drag) return
  yaw = drag.yaw - (e.clientX - drag.x) * 0.008
  pitch = T.MathUtils.clamp(
    drag.pitch + (e.clientY - drag.y) * 0.005,
    state.mode === 'office' ? 0.34 : -0.16,
    1.09,
  )
  if (state.mode === 'office') yaw = T.MathUtils.clamp(yaw, -0.78, 0.92)
}
canvas.onlostpointercapture = () => (drag = null)
canvas.onwheel = (e) => {
  e.preventDefault()
  zoom = T.MathUtils.clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.71, 2.42)
}
canvas.ondblclick = reset
function resize() {
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.setSize(innerWidth, innerHeight, false)
}
addEventListener('resize', resize)
resize()
function render(now) {
  requestAnimationFrame(render)
  const { mode, action, selected, playing } = state
  const dt = playing ? Math.min(0.1, (now - last) / 1000) : 0
  last = now
  time += dt
  const face = mode === 'face',
    room = mode === 'office',
    aspect = innerWidth / innerHeight
  lift += ((action === 'fly' ? 0.56 : 0) - lift) * (1 - Math.exp(-dt * 6.3))
  travel += ((action === 'walk' && room ? 1 : 0) - travel) * (1 - Math.exp(-dt * 4.3))
  stepTime += dt * travel * 1.365
  const height =
    (room
      ? Math.max(11.93, 17.6 / aspect)
      : face
        ? Math.max(2.72, 3.37 / aspect)
        : Math.max(8.53 + lift, 8.2 / aspect)) / zoom
  camera.top = height / 2
  camera.bottom = -height / 2
  camera.right = (height * aspect) / 2
  camera.left = -camera.right
  camera.updateProjectionMatrix()
  const y = room ? 1.14 : face ? 5.039 + lift : 3.045 + lift * 0.61,
    z = room ? -0.88 : 0
  camera.position.set(sin(yaw) * cos(pitch) * 24, y + 24 * sin(pitch), z + cos(yaw) * cos(pitch) * 24)
  camera.lookAt(0, y, z)
  camera.updateMatrixWorld()
  stage.visible = !room
  if (office) office.visible = room
  scene.background = room ? garden : null
  if (room) forest.update(time, camera, { x: 0, z: 0 })
  else {
    sky.position.set(-sin(yaw) * cos(pitch) * 4, y - 4 * sin(pitch), -cos(yaw) * cos(pitch) * 4)
    sky.quaternion.copy(camera.quaternion)
    sky.scale.setScalar(face ? 0.476 : 1)
    floor.rotation.z = time * 0.038
    sparkle(time)
  }
  for (const [i, { root, pose }] of people.entries()) {
    const position = [
      [0, 0.96],
      [2.84, -0.104],
      [-2.775, 0.227],
    ][i]
    const walking = room && i === selected ? travel : 0
    const x = room ? position[0] - walking * 1.04 * sin(stepTime) : 0,
      z = room ? position[1] + walking * 0.884 * cos(stepTime) : 0
    root.visible = room || i === selected
    const size = room ? 0.434 : 1
    root.scale.setScalar(size * (i === 2 ? 1.042 : 1))
    root.position.set(x, room ? 0.048 : 0.012, z)
    const heading = room ? [0.333, -0.018, 0.72][i] : 0
    const turn = walking > 0.4 ? -stepTime - Math.PI / 2 : heading
    const delta = turn - root.rotation.y
    root.rotation.y += Math.atan2(sin(delta), cos(delta)) * (1 - Math.exp(-dt * 9.3))
    const shadow = shadows[i]
    shadow.visible = root.visible
    shadow.scale.set(0.814 * size, 0.39 * size, 1)
    shadow.position.set(x, room ? 0.044 : 0.006, z)
    if (root.visible && dt > 0) {
      const n = Math.ceil(dt / 0.04)
      for (let j = 0; j < n; j++) pose(dt / n, i === selected ? action : 'idle', room ? pitch * 0.5 : 0)
    }
  }
  renderer.render(scene, camera)
  if (!document.body.dataset.ready) document.body.dataset.ready = 'yes'
}
requestAnimationFrame(render)
