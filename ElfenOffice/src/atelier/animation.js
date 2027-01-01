import * as T from 'three'
import { glyph } from '../magic.js'
import { body } from './tailoring.js'
import { portrait } from './portrait.js'
import { regalia } from './regalia.js'
import { group, palettes, cos, sin, abs, PI, tau, sides } from './craft.js'

export function model(id) {
  const p = palettes[id]
  const root = new T.Group(),
    pivot = group(root)
  const rig = body(pivot, p, id)
  const { chest, hips, arms, legs } = rig
  const face = portrait(chest, p, id)
  const { wings, prop } = regalia(rig, p, id)
  const halo = group(root)
  const seals = [glyph(p.aura), glyph('#ffeab5', true), glyph('#fff8ee')]
  halo.add(...seals)
  const motes = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({ color: p.aura }),
    48,
  )
  const tmp = new T.Object3D()
  halo.add(motes)
  const weight = { walk: 0, spell: 0, spin: 0, fly: 0 }
  let phase = 0,
    twist = 0,
    flight = 0,
    clock = id * 0.48
  function pose(dt, action, lookUp = 0) {
    clock += dt
    const t = clock
    for (const k in weight) weight[k] += ((k === action ? 1 : 0) - weight[k]) * (1 - Math.exp(-dt * 6.3))
    const { walk, spin, spell, fly } = weight
    const idle = 1 - walk - spin - spell - fly
    const slow = sin(t * 2.33),
      sway = sin(t * 1.65),
      step = sin(phase)
    const lift = 0.5 - 0.5 * cos(t * 2.62),
      cast = spell * lift
    phase += dt * 6.81
    flight += dt * (2.9 + fly * 4.3)
    twist += dt * spin * 2.92
    if (action !== 'spin') {
      const normalized = Math.atan2(sin(twist), cos(twist))
      twist -= normalized * (1 - Math.exp(-dt * 5.6))
    }
    pivot.rotation.y = twist
    hips.position.y =
      2.849 +
      0.022 * slow -
      walk * (0.074 + 0.086 * abs(step)) +
      fly * (0.623 + 0.135 * sin(2.86 * t)) +
      0.16 * spin * lift
    hips.position.x = 0.111 * sway * idle + 0.083 * walk * cos(phase)
    hips.rotation.set(
      -0.037 * fly,
      0.1 * walk * step + 0.047 * sway,
      0.034 * sway * idle + 0.044 * walk * cos(phase),
    )
    chest.scale.y = 1 + 0.009 * slow
    chest.rotation.set(
      0.11 * walk - 0.089 * cast + 0.029 * slow,
      -0.225 * walk * step - 0.32 * cast + 0.068 * sway,
      -0.062 * idle * sway + 0.119 * spin * sin(t * 2.92),
    )
    face.head.rotation.set(
      0.028 - lookUp + sin(2.16 * t) * 0.063 + 0.05 * walk - 0.107 * cast,
      0.158 * sin(1.236 * t) - chest.rotation.y * 0.68,
      -0.054 * sin(t * 1.635) - chest.rotation.z * 0.52,
    )
    face.update(t, dt, walk + spin + fly, -2.54 * spin + chest.rotation.y)
    rig.flow(t, dt, spin * 1.52 + 0.22 * walk * step, 0.078 * sway)
    for (let i = 0; i < 2; i++) {
      const s = sides[i],
        { upper, lower, wrist } = arms[i],
        { thigh, calf, foot } = legs[i]
      const stride = step * s,
        flex = Math.max(0, s * cos(phase)) ** 1.35
      thigh.rotation.x =
        -walk * 0.49 * stride -
        0.23 * idle * (i ? 0 : 1) -
        fly * (i ? 0.054 : 0.469) -
        spin * (i ? 0.148 : 0.35)
      thigh.rotation.z = s * (0.053 + 0.026 * idle + 0.108 * spin + 0.095 * spell + 0.054 * fly)
      thigh.rotation.y = s * (0.16 + 0.11 * idle)
      calf.rotation.x =
        0.032 +
        0.242 * idle * (i ? 0 : 1) +
        0.804 * flex * walk +
        fly * (i ? 0.48 : 0.92) +
        spin * (i ? 0.248 : 1.055)
      foot.rotation.x =
        -thigh.rotation.x -
        calf.rotation.x +
        walk * (flex * 0.348) +
        fly * 0.68 +
        spin * (i ? 0.16 : 0.83)
      upper.rotation.order = 'ZXY'
      upper.rotation.z =
        s *
        (0.272 +
          idle * ((i ? 0.149 : 0.047) + 0.047 * sway) +
          spin * (1.107 + 0.218 * slow) +
          fly * (0.468 + 0.12 * slow) +
          spell * (i ? 0.39 + 0.459 * lift : 0.91 + 0.795 * lift))
      upper.rotation.x =
        walk * 0.435 * stride + (i ? -0.155 : -0.013) * idle + 0.167 * fly - 0.33 * spell
      lower.rotation.x =
        -0.205 - 0.18 * walk - 0.18 * fly - 0.65 * cast - 0.127 * idle * (i ? 1.3 + 0.51 * slow : 0.354)
      if (!i) {
        lower.rotation.z = idle * (id === 2 ? 1.036 : -0.294) + 0.12 * sway
        lower.rotation.x -= idle * (id === 2 ? 0.33 : 0.44)
      }
      if (i) upper.rotation.z += 0.093 * idle
      wrist.rotation.z = s * (0.086 + 0.12 * slow + 0.298 * spin)
      if (wings[i]) {
        wings[i].rotation.y = s * (0.289 + 0.172 * sin(flight) + fly * (0.133 + 0.297 * sin(flight)))
        wings[i].rotation.z = s * (0.026 * slow + 0.066 * fly * sin(flight - 0.71))
      }
    }
    // Keep the supporting sole on the floor, even between motion clips.
    hips.updateWorldMatrix(true, true)
    let contact = Infinity
    for (const { foot } of legs) {
      const heel = new T.Vector3(0, -0.311, -0.06).applyMatrix4(foot.matrixWorld)
      const toe = new T.Vector3(0, -0.29, 0.32).applyMatrix4(foot.matrixWorld)
      contact = Math.min(contact, heel.y, toe.y)
    }
    const scale = root.scale.y
    hips.position.y -= ((contact - root.position.y) / scale) * (1 - fly)
    prop.rotation.order = 'ZXY'
    prop.rotation.x = 0.107 + 0.26 * idle + 0.6 * cast
    prop.rotation.z = -0.636 + 0.099 * slow - (0.31 + 0.28 * lift) * spell
    prop.scale.setScalar(Math.max(0.0001, 1 - walk - spin))
    prop.visible = prop.scale.x > 0.01
    halo.visible = spell > 0.02
    if (halo.visible) {
      const scale = spell * (4.7 + 1.6 * lift)
      seals.forEach((g, i) => {
        g.position.y = 0.061 + i * 0.039 + (i === 2 ? lift * 0.82 : 0)
        g.rotation.z = t * (i % 2 ? -0.8 : 0.68)
        g.material.opacity = (i === 2 ? 0.44 : 0.93) * spell
        g.scale.setScalar(scale * (i === 2 ? 0.79 : 1))
      })
      for (let j = 0; j < 48; j++) {
        const u = (t * 0.45 + j * 0.618) % 1,
          a = j * 2.4 + t * 0.821,
          r = 2.33 + 0.322 * sin(j * 4.25)
        tmp.position.set(cos(a) * r, u * 5.5, sin(a) * r)
        tmp.scale.set(0.038, 0.121, 0.034).multiplyScalar(sin(u * PI) * spell)
        tmp.updateMatrix()
        motes.setMatrixAt(j, tmp.matrix)
      }
      motes.instanceMatrix.needsUpdate = true
    }
  }
  pose(0.016, 'idle')
  return { root, pose }
}
