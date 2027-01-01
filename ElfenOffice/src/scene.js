import { pt } from './locales/pt-BR.js'
import { landscape } from './landscapes.js'
import { civil } from './realms.js'
import { glyph } from './magic.js'
import * as T from 'three'
import { createForest } from './forest.js'
import { createStudio } from './office.js'
import { createCharacter, petModel } from './characters.js'
import { aura } from './magic.js'
import { landmarks, ground, walkable } from './simulation.js'

const clamp = (v, a, b) => Math.max(a, Math.min(v, b))
const tmp = new T.Vector3(),
  ray = new T.Raycaster(),
  floor = new T.Plane(new T.Vector3(0, 1, 0), 0)
const v2 = new T.Vector2()
function discard(object) {
  if (!object) return
  object.removeFromParent()
  object.traverse((m) => {
    m.geometry?.dispose()
    m.material?.dispose()
  })
}
function daylight(scene, shadow) {
  const sky = new T.HemisphereLight(0xfff6ed, 0xffd3c2, 1.77)
  const sun = new T.DirectionalLight(0xfff0d5, 2.03)
  sun.position.set(-5.5, 10.8, 5.7)
  const rim = new T.DirectionalLight(0xffebc3, 1.13)
  rim.position.set(2, 5, -6)
  scene.add(sky, sun, rim)
  if (shadow) {
    sun.castShadow = true
    Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 0.1, far: 32 })
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.normalBias = 0.024
    sun.shadow.bias = -0.00021
    sun.shadow.radius = 3
    sun.shadow.autoUpdate = false
    sun.shadow.needsUpdate = true
  }
  return { sky, sun, rim }
}
const dayColor = new T.Color('#fff6ed'),
  nightColor = new T.Color('#a0acff'),
  sunTint = new T.Color('#fff0d5'),
  dusk = new T.Color('#ffad75')
export const defaultView = { yaw: 0.385, pitch: 0.586, zoom: 1, x: 0, z: 0 }
export function createScene(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-10, 10, 6, -6, 0.1, 88)
  scene.background = new T.Color('#8fd9bb')
  scene.fog = new T.FogExp2(0xace5c9, 0.0165)
  const { sky, sun, rim } = daylight(scene, true)
  const grove = new T.Group()
  scene.add(grove)
  const forest = createForest(grove)
  let realm = '',
    deskCount = 0,
    area,
    targets = [],
    gleam,
    updateArea
  const shadows = new T.Group()
  const warnings = [glyph('#ff4474'), glyph('#ff4474')]
  scene.add(shadows, ...warnings)
  function changeMap(id, size) {
    if (area) {
      area.traverse((o) => {
        if (o.material?.map && !o.userData.seal) o.material.map.dispose()
        if (o.isInstancedMesh) o.dispose()
      })
      discard(area)
    }
    realm = id
    deskCount = size
    grove.visible = id === 'dardalo'
    area = new T.Group()
    scene.add(area)
    const studio = createStudio(area, id, size)
    targets = studio.targets
    gleam = studio.gleam
    actorShadow.map = studio.shadowTex
    actorShadow.needsUpdate = true
    updateArea = landscape(area, id, targets)
    sun.shadow.needsUpdate = true
    const bg = { dardalo: '#a8dfae', shinoa: '#b4dbff', krypta: '#f69b7b', fairylimer: '#baceff' }[id]
    scene.background.set(bg)
    scene.fog.color.set(bg)
    if (!civil(realm))
      for (const [action, name, x, z, , r] of landmarks) {
        const obj = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ visible: false }))
        const h =
          action === 'fruit'
            ? 6
            : action === 'wish'
              ? 4.55
              : action === 'fish'
                ? 0.27
                : action === 'picnic'
                  ? 0.94
                  : 2.23
        obj.position.set(action === 'fish' ? 8.77 : x, h / 2 - 0.42, z)
        obj.scale.set(action === 'fish' ? 4.51 : 1.9 * r, h, action === 'fish' ? 2.3 : 1.9 * r)
        obj.userData = { action, name }
        area.add(obj)
        targets.push(obj)
      }
  }
  const view = { ...defaultView },
    actors = new Map()
  const actorShadow = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    color: '#612918',
    opacity: 0.52,
  })
  const actorPlane = new T.PlaneGeometry(1.43, 1.06)
  const portraitScene = new T.Scene(),
    portraitCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 30)
  daylight(portraitScene, false)
  const art = document.createElement('canvas'),
    ctx = art.getContext('2d')
  function portrait(profile, full = false, angle = 0.11) {
    const ch = profile.previewPet ? petModel(profile.previewPet) : createCharacter(profile)
    // Render the very same model, without the forest, for the character controls.
    ch.userData.animate?.(1.1, 'idle', 0)
    portraitScene.add(ch)
    ch.rotation.y = angle
    const h = profile.previewPet
        ? 0.498
        : full
          ? ['phoenix', 'dragonfly', 'swan', 'frost'].includes(profile.wings) && !profile.human
            ? 1.68
            : 1.31
          : 0.624,
      center = profile.previewPet ? 0.39 : full ? 1.126 : 1.684
    Object.assign(portraitCamera, { left: -h, right: h, bottom: -h, top: h })
    portraitCamera.position.set(0, center + 2.21, 8)
    portraitCamera.lookAt(0, center, 0)
    portraitCamera.updateProjectionMatrix()
    const sz = full ? 470 : 192
    const target = new T.WebGLRenderTarget(sz, sz, { samples: 4 })
    target.texture.colorSpace = T.SRGBColorSpace
    renderer.setRenderTarget(target)
    renderer.render(portraitScene, portraitCamera)
    const rgba = new Uint8Array(sz * sz * 4)
    renderer.readRenderTargetPixels(target, 0, 0, sz, sz, rgba)
    renderer.setRenderTarget(null)
    target.dispose()
    discard(ch)
    art.width = art.height = sz
    const pixels = ctx.createImageData(sz, sz)
    for (let y = 0; y < sz; y++)
      pixels.data.set(rgba.subarray(y * sz * 4, (y + 1) * sz * 4), (sz - y - 1) * sz * 4)
    ctx.putImageData(pixels, 0, 0)
    return art.toDataURL()
  }
  function sync(people) {
    for (const [id, a] of actors)
      if (!people.some((p) => p.id === id && JSON.stringify(p) === a.hash)) {
        discard(a.pet)
        discard(a.model)
        a.shadow.removeFromParent()
        actors.delete(id)
      }
    for (const p of people) {
      if (actors.has(p.id)) continue
      const model = createCharacter(p),
        shadow = new T.Mesh(actorPlane, actorShadow)
      model.scale.setScalar(1.12)
      shadow.rotation.x = -Math.PI / 2
      model.traverse((o) => {
        o.castShadow = false
      })
      scene.add(model, shadow)
      const pet = p.pet && !p.human ? petModel(p.pet) : null
      if (pet) {
        pet.userData.type = p.pet
        scene.add(pet)
      }
      actors.set(p.id, { model, pet, shadow, hash: JSON.stringify(p), fx: aura(model, p) })
    }
  }
  const count = 100,
    dust = new Float32Array(count * 3),
    initial = []
  for (let i = 0; i < count; i++)
    initial.push([(Math.random() - 0.5) * 22, 0.4 + Math.random() * 4.9, (Math.random() - 0.52) * 15])
  const fluff = new T.BufferGeometry()
  fluff.setAttribute('position', new T.BufferAttribute(dust, 3))
  const disc = document.createElement('canvas')
  disc.width = disc.height = 32
  const pen = disc.getContext('2d'),
    g = pen.createRadialGradient(16, 16, 0, 16, 16, 16)
  g.addColorStop(0, '#fff')
  g.addColorStop(1, '#fff0')
  pen.fillStyle = g
  pen.fillRect(0, 0, 32, 32)
  const shadowTex = new T.CanvasTexture(disc)
  const fireflies = new T.Points(
    fluff,
    new T.PointsMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      size: 0.09,
      color: 0xfff5a2,
      blending: T.AdditiveBlending,
    }),
  )
  fireflies.frustumCulled = false
  scene.add(fireflies)
  let w,
    h,
    dpr,
    scale = 1,
    worldH = 0,
    worldW = 0
  function resize() {
    if (!canvas.clientWidth || !canvas.clientHeight) return
    w = canvas.clientWidth
    h = canvas.clientHeight
    dpr = Math.min(devicePixelRatio, 1.65, Math.sqrt(2700000 / (w * h)))
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
  }
  resize()
  const pos = (x, y, z) => {
    tmp.set(x, y, z).project(camera)
    return { x: (w * (1 + tmp.x)) / 2, y: (h * (1 - tmp.y)) / 2 }
  }
  function point(x, y) {
    v2.set((x / w) * 2 - 1, 1 - (y / h) * 2)
    ray.setFromCamera(v2, camera)
    floor.constant = 0
    const pt = ray.ray.intersectPlane(floor, tmp)
    if (pt && pt.z > 4) {
      floor.constant = -ground(pt.x, pt.z)
      ray.ray.intersectPlane(floor, tmp)
    }
    return pt ? { x: pt.x, z: pt.z } : null
  }
  function hit(x, y) {
    const floorHit = point(x, y)
    const visible = Array.from(actors.values())
      .filter((a) => a.model.visible)
      .sort((a, b) => b.model.position.z - a.model.position.z)
    for (const a of visible) {
      const p = a.model.position,
        loc = pos(p.x, p.y + 1.28, p.z)
      if (((x - loc.x) / (0.711 * scale)) ** 2 + ((y - loc.y) / (1.23 * scale)) ** 2 <= 1)
        return { agent: a.model.userData.id }
    }
    for (const target of targets) {
      const cmd = target.userData.action
      if (!['shop', 'arcade', 'portal', 'housing', 'dungeon'].includes(cmd)) continue
      const loc = pos(target.position.x, cmd === 'portal' ? 2.27 : 2.83, target.position.z)
      if (Math.abs(loc.x - x) < 1.08 * scale && Math.abs(loc.y - y) < 0.25 * scale)
        return target.userData
    }
    let o = ray.intersectObjects(targets, false)[0]?.object
    if (o) return { ...o.userData, x: o.position.x, z: o.position.z }
    if (floorHit && walkable(floorHit.x, floorHit.z))
      return { ...floorHit, action: 'go', name: pt('Walk here') }
    return null
  }
  function reset() {
    Object.assign(view, defaultView)
  }
  function zoom(d, x = w / 2, y = h / 2) {
    const origin = point(x, y)
    view.zoom = clamp(view.zoom * d, 0.85, 1.8)
    aim()
    const end = point(x, y)
    if (origin && end) {
      view.x += origin.x - end.x
      view.z += origin.z - end.z
    }
  }
  function aim() {
    view.yaw = clamp(view.yaw, -0.576, 0.873)
    view.pitch = clamp(view.pitch, 0.49, 0.84)
    const { yaw, pitch, zoom } = view
    const maxOffset = Math.max(0, zoom - 1) * 5.8
    view.x = clamp(view.x, -maxOffset, maxOffset)
    view.z = clamp(view.z, -maxOffset * 0.62, maxOffset * 0.62)
    worldH = arena ? Math.max(7.97, (11.1 * h) / w) : Math.max(13.65, (20.62 * h) / w) / zoom
    worldW = (worldH * w) / h
    scale = h / worldH
    const y = 1.01 - 0.7 * clamp(followZ / 6, 0, 1)
    camera.position.set(
      view.x + followX + 25 * Math.sin(yaw) * Math.cos(pitch),
      y + 25 * Math.sin(pitch),
      view.z + followZ + 25 * Math.cos(yaw) * Math.cos(pitch),
    )
    camera.lookAt(view.x + followX, y, view.z + followZ)
    Object.assign(camera, { left: -worldW / 2, right: worldW / 2, top: worldH / 2, bottom: -worldH / 2 })
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  let followZ = 0,
    followX = 0,
    arena = false
  const poses = {
    harvest: 'wave',
    fish: 'idle',
    magic: 'dance',
    wish: 'wave',
    picnic: 'tea',
    fruit: 'wave',
  }
  function render(
    t,
    players,
    night = 0,
    focus = players[0],
    delta = 0.016,
    moving = false,
    duel = null,
  ) {
    arena = !!duel && !duel.field
    const size = Math.max(
      4,
      players.filter((p) => p.realm === focus.realm && p.id !== 'training').length,
    )
    const switched = realm !== focus.realm
    if (switched || size !== deskCount) changeMap(focus.realm, size)
    warnings.forEach((v, i) => {
      const f = duel?.fighters[i],
        c = f?.p.cast || f?.attack
      v.visible = c?.effect === 'nova' || c?.skill?.[5] === 'nova'
      if (v.visible) {
        v.position.set(c.x, duel.field ? ground(c.x, c.z) + 0.04 : -0.16, c.z)
        v.rotation.z = t * 1.7
        v.scale.setScalar(3.52)
      }
    })
    const speed = switched || delta === 0 ? 1 : 1 - Math.exp(-Math.min(delta, 1) * 5.51),
      amount = clamp((focus.z - 2.27) / 2.46, 0, 1)
    const tracked = Math.max(amount, 0.34, clamp((view.zoom - 1) * 1.63, 0, 0.84))
    followX += (clamp(focus.x, -8, 12) * tracked - followX) * speed
    const orchard = clamp((focus.z - 21.2) / 2.35, 0, 1) * clamp((-0.2 - focus.x) / 3, 0, 1)
    followZ +=
      ((clamp(focus.z, -4, 28.4) - orchard * 3.45) * tracked - 1.95 * (1 - tracked) - followZ) * speed
    if (arena) {
      followX = 1.48
      followZ = 25.12
      Object.assign(view, defaultView, { pitch: 0.428, yaw: 0.04 })
    }
    aim()
    if (grove.visible) forest.update(t, camera, focus)
    updateArea(t, focus)
    fireflies.visible = !civil(realm)
    sky.color.copy(dayColor).lerp(nightColor, night)
    sky.intensity = 1.77 - 0.78 * night
    sun.color.copy(sunTint).lerp(dusk, night)
    sun.intensity = 2.03 - 0.91 * night
    rim.intensity = 1.13 - 0.61 * night
    if (realm === 'krypta') sun.color.set('#ffc196')
    if (realm === 'shinoa') sun.color.set('#d3ecff')
    gleam.opacity = 0.5 + 0.43 * night
    scene.fog.density = 0.0085
    fireflies.material.size = 0.092 + night * 0.062
    for (let i = 0; i < count; i++) {
      dust[3 * i] = initial[i][0] + 0.46 * Math.sin(t * 0.45 + i)
      dust[3 * i + 1] = initial[i][1] + 0.281 * Math.cos(t * 0.89 + i * 2.8)
      dust[3 * i] += followX
      dust[3 * i + 2] = initial[i][2] + 0.26 * Math.cos(t * 0.41 + i * 0.36) + followZ
    }
    fluff.attributes.position.needsUpdate = true
    for (const p of players) {
      const a = actors.get(p.id)
      if (!a) continue
      const f = duel?.fighters.find((v) => v.p.id === p.id)
      a.shadow.visible = a.model.visible = p.realm === focus.realm && (!arena || !!f)
      if (a.pet) a.pet.visible = a.model.visible && !arena
      if (!a.model.visible) continue
      const y =
        (civil(realm) && p.z >= 5 ? -0.42 : ground(p.x, p.z)) +
        (p.z > 5 ? 0.065 : 0) +
        (arena && !grove.visible ? 0.106 : 0)
      a.model.position.set(p.seat?.seatX ?? p.x, y + 0.033 + (p.alt || 0), p.seat?.seatZ ?? p.z)
      if (p.seat) a.model.rotation.y = p.seat.angle
      const r = p.angle - a.model.rotation.y
      a.model.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, delta * 15)
      if (a.pet?.visible) {
        const fly = ['macaw', 'samara'].includes(a.pet.userData.type)
        const x = p.x - 0.87 * Math.cos(p.angle) - 0.5 * Math.sin(p.angle),
          z = p.z + 0.87 * Math.sin(p.angle) - 0.5 * Math.cos(p.angle)
        tmp.set(x, y + (fly ? 0.93 + 0.19 * Math.sin(t * 3) : 0.07 * Math.abs(Math.sin(t * 6))), z)
        a.pet.position.lerp(tmp, a.pet.position.distanceTo(tmp) > 4 ? 1 : speed * 0.75)
        a.pet.rotation.y = a.model.rotation.y
      }
      a.model.userData.id = p.id
      a.shadow.position.set(p.x, y + 0.03, p.z)
      const walk = f?.stride > 0 || p.action === 'walk' || (moving && p === focus)
      a.model.userData.animate(
        t,
        p.cast
          ? 'cast'
          : walk
            ? 'walk'
            : p.snack > 0
              ? 'snack'
              : p.action === 'talk' && p.social
                ? p.social
                : poses[p.action] || p.action,
        walk ? 1 : 0,
        duel?.done ? null : f,
        p,
      )
      a.fx(t, p, duel?.done ? null : f)
    }
    renderer.render(scene, camera)
  }
  return {
    renderer,
    sync,
    portrait,
    view,
    hit,
    reset,
    resize,
    zoom,
    render,
    pos,
    point,
    get scale() {
      return scale
    },
    get stats() {
      return renderer.info.render
    },
  }
}
