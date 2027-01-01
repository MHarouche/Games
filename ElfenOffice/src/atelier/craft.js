import * as T from 'three'
import { Sculpture } from '../characters.js'
export const { sin, cos, PI, pow, abs } = Math
export const tau = 2 * PI,
  sides = [-1, 1],
  gold = '#efaf58',
  light = '#fff0b6',
  milk = '#fffaed',
  ink = '#362037'
export const blend = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t)
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
export const palettes = [
  {
    name: 'Chiara',
    hair: '#ec648c',
    shaded: '#992955',
    silk: '#ffabc2',
    root: '#b82f62',
    skin: '#ffe0cf',
    iris: '#ae297c',
    glint: '#ffacd1',
    dress: '#623267',
    dark: '#341f4d',
    trim: '#b84579',
    cloth: '#fff0ec',
    jewel: '#ff3472',
    aura: '#ff8ede',
  },
  {
    name: 'Muse',
    hair: '#214b56',
    shaded: '#12182f',
    silk: '#65a6a4',
    root: '#1a2c3d',
    skin: '#ffd5b8',
    iris: '#b44c11',
    glint: '#ffe85c',
    dress: '#097262',
    dark: '#123540',
    trim: '#25a38c',
    cloth: '#fff1d9',
    jewel: '#1df8b3',
    aura: '#65ffe6',
  },
  {
    name: 'Noctis',
    hair: '#ecedff',
    shaded: '#8d819e',
    silk: '#ffffff',
    root: '#c0b2cd',
    skin: '#ffdfd5',
    iris: '#b51442',
    glint: '#ff8f6c',
    dress: '#413148',
    dark: '#1a1b30',
    trim: '#852b48',
    cloth: '#fbeded',
    jewel: '#cf1348',
    aura: '#ff4c7d',
  },
]
const vs = `
varying vec3 tint;
varying vec3 n;
varying vec3 worldNormal;
varying vec3 local;
void main(){
  tint=color;
  local=position;
  n=normalize(normalMatrix*normal);
  worldNormal=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fs = `
varying vec3 tint;
varying vec3 n;
varying vec3 worldNormal;
varying vec3 local;
uniform float kind;
void main(){
 vec3 norm=normalize(n);
 vec3 lit=normalize(worldNormal);
 float diffuse=dot(lit,normalize(vec3(-.42,.72,.66)));
 float key=.32*smoothstep(-.18,.37,diffuse)+.68*smoothstep(-.06,.006,diffuse);
 float rim=pow(1.-abs(norm.z),3.);
 float spec=pow(max(dot(norm,normalize(vec3(-.37,.64,.8))),0.),22.);
 vec3 ambient=mix(vec3(.58,.46,.65),vec3(.98,.97,1.02),key);
 vec3 color=tint*ambient+rim*vec3(.18,.104,.10)*smoothstep(-.1,.36,lit.y);
 if(kind==1.){
   color+=spec*vec3(.087,.049,.055)+rim*tint*vec3(.24,.17,.35);
 }else if(kind==2.){
   color+=spec*.54+pow(max(lit.y,0.),9.)*vec3(.31,.24,.13);
 }else if(kind==3.){
   color=tint*mix(vec3(.87,.65,.72),vec3(1.,.99,.96),smoothstep(-.5,.21,diffuse));
 }
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}`
export const mats = Array.from(
  { length: 4 },
  (_, kind) =>
    new T.ShaderMaterial({
      uniforms: { kind: { value: kind } },
      vertexColors: true,
      vertexShader: vs,
      fragmentShader: fs,
      side: T.DoubleSide,
    }),
)
const edge = new T.ShaderMaterial({
  side: T.BackSide,
  uniforms: {},
  vertexShader: `
 void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 vec3 dir=normalize(normalMatrix*normal);
 p.xy+=.006*dir.xy;
 p.z-=.004;
 gl_Position=projectionMatrix*p;
 }`,
  fragmentShader: `void main(){gl_FragColor=vec4(.209,.097,.19,1.);}`,
})
export class Craft extends Sculpture {
  bead(color, x, y, z, r) {
    this.oval(color, x, y, z, r, r, r, 0, 0, 0, 8)
  }
  gem(color, x, y, z, r) {
    this.oval(gold, x, y, z, r * 1.2, r * 1.49, r * 0.72, 0, 0, 0, 6)
    this.oval(color, x, y, z + r * 0.35, r, r * 1.24, r * 0.75, 0, 0, 0, 6)
    this.oval(milk, x - r * 0.22, y + r * 0.47, z + r, 0.18 * r, 0.26 * r, 0.12 * r)
  }
  flower(x, y, z, r, color) {
    for (let j = 0; j < 5; j++) {
      const a = (tau * j) / 5
      this.oval(
        color,
        x + sin(a) * r * 0.61,
        y + cos(a) * r * 0.61,
        z,
        0.342 * r,
        0.597 * r,
        0.23 * r,
        -a,
        0.21,
        0,
        9,
      )
    }
    this.bead(gold, x, y, z + r * 0.11, r * 0.39)
    this.bead(light, x, y + r * 0.05, z + r * 0.39, r * 0.183)
  }
  piping(color, r, ...points) {
    this.sweep(
      color,
      points.map((p) => [...p, r]),
      6,
    )
  }
  lathe(color, path, n = 32) {
    this.rings(
      n,
      path.length - 1,
      (a, t, i) => {
        const [y, w, d, z = 0] = path[i]
        return [w * sin(a), y, d * cos(a) + z]
      },
      color,
      true,
    )
  }
  mount(parent, kind = 0, outline = true) {
    if (!this.xyz.length) return
    const obj = this.make(parent, mats[kind])
    if (outline) {
      const line = new T.Mesh(obj.geometry, edge)
      obj.add(line)
    }
    return obj
  }
}
// A flexible panel follows the motion of its support. A damped pivot drives the tips.
export function spring(mesh, stiffness = 55) {
  const position = mesh.geometry.attributes.position,
    rest = position.array.slice()
  let minY = Infinity,
    maxY = -Infinity
  for (let j = 1; j < rest.length; j += 3) {
    minY = Math.min(minY, rest[j])
    maxY = Math.max(maxY, rest[j])
  }
  const span = Math.max(0.1, maxY - minY)
  let tilt = 0,
    speed = 0
  return (t, dt, angle, drift) => {
    speed += (stiffness * (angle - tilt) - Math.sqrt(stiffness) * 1.42 * speed) * dt
    tilt += speed * dt
    for (let i = 0; i < rest.length; i += 3) {
      const u = (maxY - rest[i + 1]) / span
      const x = rest[i],
        z = rest[i + 2]
      const v = tilt * u * u,
        co = cos(v),
        si = sin(v)
      position.array[i] = x * co + z * si + drift * u * u
      position.array[i + 2] = z * co - x * si + sin(t * 2.6 - u * 3.65) * 0.08 * u * u
    }
    position.needsUpdate = true
  }
}
