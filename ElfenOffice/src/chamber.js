import * as T from 'three'
import { createCharacter } from './characters.js'
import { aura } from './magic.js'
import { environment, monster, furniture } from './chamber-art.js'
import { footprint, fits, item } from './decorating.js'

function dispose(root) {
  root.removeFromParent()
  root.traverse((obj) => {
    if (obj.isInstancedMesh) obj.dispose()
    obj.geometry?.dispose()
    obj.material?.dispose()
  })
}
function disc(color, opacity, ring = false) {
  const shape = ring ? new T.RingGeometry(0.91, 1, 56) : new T.CircleGeometry(1, 40)
  const mesh = new T.Mesh(
    shape,
    new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }),
  )
  mesh.rotation.x = -Math.PI / 2
  return mesh
}
export function chamber(renderer, realm, profile, run) {
  const home = !run,
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-10, 10, 6, -6, 0.01, 100)
  const { group, sky, glow, bud } = environment(realm, home)
  scene.background = new T.Color(sky)
  scene.fog = new T.Fog(sky, 34, 51)
  const sun = new T.DirectionalLight('#fff4e1', 2.23)
  sun.position.set(-6, 12, 6)
  const rim = new T.DirectionalLight(glow, 1.7)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 0.25, far: 40 })
  sun.shadow.normalBias = 0.027
  sun.shadow.bias = -0.0004
  sun.shadow.radius = 3
  group.traverse((o) => {
    if (o.isMesh && !o.material.transparent) {
      o.receiveShadow = true
      o.castShadow = true
    }
  })
  rim.position.set(1, 3, -8)
  scene.add(group, sun, rim, new T.HemisphereLight('#fff4fe', '#efc1b9', 1.78))
  const avatar = createCharacter({ ...profile, human: home && realm === 'fairylimer' })
  const fx = home ? null : aura(avatar, profile)
  const shadow = disc('#210e35', 0.34),
    heroCircle = disc('#afffea', 0.97, true)
  heroCircle.visible = !home
  scene.add(avatar, shadow, heroCircle)
  shadow.scale.set(0.66, 0.46, 1)
  const origin = new T.Vector3(0, home ? 0.89 : 0.94, 0)
  camera.position.set(home ? 4.2 : 0, home ? 20 : 18.4, 22)
  camera.lookAt(origin)
  const marks = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({ color: glow }),
    85,
  )
  marks.frustumCulled = false
  scene.add(marks)
  const scratch = new T.Object3D(),
    tmp = new T.Vector3(),
    ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0))
  const enemies = new Map(),
    props = new T.Group()
  scene.add(props)
  const grid = new T.Group()
  scene.add(grid)
  if (home) {
    const mat = new T.LineBasicMaterial({
      color: '#fff7d3',
      transparent: true,
      opacity: 0.58,
      depthTest: false,
    })
    for (let i = 0; i < 16; i++) {
      const x = (i - 4) * 1.6,
        z = (i - 12) * 1.6
      const ends =
        i < 9
          ? [
              [x, 0.134, -4.8],
              [x, 0.134, 4.8],
            ]
          : [
              [-6.4, 0.134, z],
              [6.4, 0.134, z],
            ]
      grid.add(
        new T.Line(new T.BufferGeometry().setFromPoints(ends.map((p) => new T.Vector3(...p))), mat),
      )
    }
  }
  const footprintMark = new T.Mesh(
    new T.BoxGeometry(1, 0.018, 1),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.53, depthWrite: false }),
  )
  scene.add(footprintMark)
  grid.visible = footprintMark.visible = false
  let ghost = null,
    prevWidth,
    prevHeight
  function furnish(room) {
    for (const obj of [...props.children]) dispose(obj)
    for (const [index, p] of room.entries()) {
      const mesh = furniture(p.id)
      mesh.traverse((o) => {
        if (o.isMesh) o.castShadow = o.receiveShadow = true
      })
      mesh.userData.index = index
      locate(mesh, p)
      props.add(mesh)
    }
  }
  function locate(mesh, p) {
    const { cx, cz } = footprint(p)
    mesh.position.set(cx, item(p.id).key === 'rug' ? 0 : 0.093, cz)
    mesh.rotation.y = (p.rot * Math.PI) / 2
  }
  function preview(room, edit) {
    grid.visible = footprintMark.visible = !!edit
    if (ghost && edit?.piece.id !== ghost.name) {
      dispose(ghost)
      ghost = null
    }
    for (const obj of props.children) obj.visible = obj.userData.index !== edit?.index
    if (!edit) return
    const p = edit.piece
    if (!ghost) {
      ghost = furniture(p.id)
      ghost.name = p.id
      ghost.traverse((m) => {
        if (m.material) {
          m.material.transparent = true
          m.material.opacity = 0.69
        }
      })
      scene.add(ghost)
    }
    locate(ghost, p)
    const a = footprint(p)
    footprintMark.position.set(a.cx, 0.145, a.cz)
    footprintMark.scale.set((a.right - a.x) * 1.6, 1, (a.bottom - a.z) * 1.6)
    footprintMark.material.color.set(fits(room, p, edit.index) ? '#71ffe5' : '#ff3758')
  }
  function project(x, y, z) {
    tmp.set(x, y, z).project(camera)
    return [Math.round(((1 + tmp.x) * innerWidth) / 2), Math.round(((1 - tmp.y) * innerHeight) / 2)]
  }
  function pick(event) {
    ray.setFromCamera(
      { x: (2 * event.clientX) / innerWidth - 1, y: 1 - (2 * event.clientY) / innerHeight },
      camera,
    )
    const { x, z } = ray.ray.intersectPlane(plane, tmp)
    if (!home) {
      const id = ray.intersectObjects(
        [...enemies.values()].map((m) => m.mesh),
        true,
      )[0]?.object.parent.userData.id
      return { x, z, id }
    }
    const index = ray.intersectObjects(props.children, true)[0]?.object.parent.userData.index
    return { x: Math.floor(x / 1.6 + 4), z: Math.floor(z / 1.6 + 3), index }
  }
  function render(t, p, walking, action) {
    if (innerWidth !== prevWidth || innerHeight !== prevHeight) {
      prevWidth = innerWidth
      prevHeight = innerHeight
      const aspect = innerWidth / innerHeight
      const height = home ? Math.max(13.7, 19.5 / aspect) : Math.max(15.3, 20.2 / aspect)
      camera.top = height / 2
      camera.bottom = -height / 2
      camera.left = -height * aspect * 0.5
      camera.right = -camera.left
      if (home && innerWidth > 810) {
        camera.left += 1.45
        camera.right += 1.45
      }
      camera.updateProjectionMatrix()
    }
    for (let i = 0; i < marks.count; i++) {
      const f = (i * 0.618 + t * 0.14) % 1
      scratch.position.set(9 * Math.sin(i * 20.18 + t * 0.077), 4 * f, 5.7 * Math.cos(i * 8.064))
      scratch.scale.set(0.024, 0.053 * Math.sin(Math.PI * f), 0.024)
      scratch.updateMatrix()
      marks.setMatrixAt(i, scratch.matrix)
    }
    marks.instanceMatrix.needsUpdate = true
    avatar.position.set(p.x, home ? 0.109 : 0.04, p.z)
    const turn = p.angle - avatar.rotation.y
    avatar.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * 0.39
    avatar.userData.animate(
      t,
      p.cast ? 'cast' : walking ? 'walk' : action,
      walking ? 1 : 0,
      run?.fighter,
      p,
    )
    fx?.(t, p, run.fighter)
    shadow.position.set(p.x, home ? 0.118 : 0.064, p.z)
    heroCircle.position.set(p.x, 0.068, p.z)
    heroCircle.scale.setScalar(run?.guard > 0 ? 1 : 0.69)
    if (run) {
      for (const [id, parts] of enemies)
        if (!run.enemies.some((e) => e.id === id)) {
          Object.values(parts).forEach(dispose)
          enemies.delete(id)
        }
      for (const m of run.enemies) {
        if (!enemies.has(m.id)) {
          const mesh = monster(realm, m.boss, m.ranged),
            ring = disc('#ff315a', 0.96, true),
            fill = disc('#fa2649', 0.46),
            base = disc('#1b102d', 0.42),
            lock = disc('#ffe471', 0.95, true)
          mesh.userData.id = m.id
          const parts = { mesh, ring, fill, base, lock }
          scene.add(...Object.values(parts))
          enemies.set(m.id, parts)
        }
        const { mesh, ring, fill, base, lock } = enemies.get(m.id)
        mesh.position.set(m.x, 0.18 + 0.095 * Math.sin(t * 4 + m.id) + m.flash, m.z)
        mesh.rotation.set(0, Math.atan2(p.x - m.x, p.z - m.z), m.flash + 0.066 * Math.sin(t * 3 + m.id))
        mesh.children.forEach((obj) =>
          obj.material.emissive?.set(m.root > 0 ? '#067555' : m.bleed > 0 ? '#880939' : '#000000'),
        )
        base.position.set(m.x, 0.06, m.z)
        base.scale.setScalar(m.boss ? 1 : 0.61)
        lock.position.set(m.x, 0.084, m.z)
        lock.visible = run.targetEnemy() === m
        lock.scale.setScalar(m.boss ? 1.24 : 0.84)
        const w = m.warning
        ring.visible = fill.visible = !!w
        if (w) {
          ring.position.set(w.x, 0.082, w.z)
          fill.position.set(w.x, 0.08, w.z)
          ring.scale.setScalar(w.radius)
          fill.scale.setScalar(w.radius * (1 - w.remaining / w.total))
        }
      }
    }
    renderer.render(scene, camera)
  }
  return {
    pick,
    project,
    render,
    furnish,
    preview,
    resized: () => prevWidth !== innerWidth || prevHeight !== innerHeight,
    dispose: () => {
      sun.shadow.dispose()
      dispose(scene)
    },
  }
}
const previews = new Map()
export function furnitureImage(renderer, id) {
  if (!previews.has(id)) {
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-2.35, 2.35, 2.35, -2.35, 0.1, 18)
    const obj = furniture(id),
      sun = new T.DirectionalLight('#fff3cc', 2.3)
    sun.position.set(-4, 5, 4)
    scene.add(new T.HemisphereLight('#fff8fd', '#eceaff', 2), sun, obj)
    const center = new T.Box3().setFromObject(obj).getCenter(new T.Vector3())
    camera.position.set(3.5, 5, 7)
    camera.lookAt(center)
    const viewport = renderer.getRenderTarget(),
      buffer = new T.WebGLRenderTarget(128, 128, { samples: 4 })
    buffer.texture.colorSpace = T.SRGBColorSpace
    const target = document.createElement('canvas')
    target.width = target.height = 128
    renderer.setRenderTarget(buffer)
    try {
      renderer.render(scene, camera)
      const ctx = target.getContext('2d'),
        data = ctx.createImageData(128, 128)
      const pixels = new Uint8Array(128 * 128 * 4)
      renderer.readRenderTargetPixels(buffer, 0, 0, 128, 128, pixels)
      for (let j = 0; j < 128; j++)
        data.data.set(pixels.subarray(j * 512, (j + 1) * 512), (127 - j) * 512)
      ctx.putImageData(data, 0, 0)
      previews.set(id, target.toDataURL())
    } finally {
      renderer.setRenderTarget(viewport)
      buffer.dispose()
      dispose(scene)
    }
  }
  return '<img alt="" src="' + previews.get(id) + '">'
}
