import { places } from './simulation.js'
import { icon as I, escapeHTML as esc } from './icons.js'

// Illustrated atlas of the same places used by the simulation.
export function atlas(p, progress) {
  const width = 440,
    height = 390
  const at = (x, z) => [168 + x * 15.8, 41 + z * 12.05]
  const dist = (x, z, a, b) => Math.hypot(x - a, z - b)
  let trees = '',
    flowers = ''
  for (let j = 0; j < 13; j++) {
    for (let i = 0; i < 15; i++) {
      const x = -6 + i * 32 + 13 * Math.sin(j * 2 + i),
        y = 2 + j * 33 + 9 * Math.sin(i * j)
      if (((x < 68 || y < 119 || x > 264 || y > 327) && x < 294) || x > 333) {
        if (dist(x, y, 168, 85) < 113 || dist(x, y, 376, 219) < 69) continue
        const k = Math.floor(Math.abs(Math.sin(i * 31 + j * 52)) * 4)
        trees += `<use href="#t" fill="${['#609b6b', '#82b862', '#589a7c', '#72ab5d'][k]}" x="${x}" y="${y}"/>`
      } else if (Math.cos(i * 17 + j * 13) > 0)
        flowers += `<use href="#fl" x="${x}" y="${y}" fill="${i % 2 ? '#fff4cc' : '#f6a0a2'}"/>`
    }
  }
  const [x, y] = at(p.x, p.z)
  return `<div class="atlas">
 <svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
 <defs>
 <g id="t" stroke="#397752" stroke-width="1.2"><path fill="#99603e" d="M-3 6h6v12h-6z"/><path d="M0-21Q-8-21-10-15T-19-4Q-24 9-14 13Q0 20 14 13Q24 9 19-4Q17-11 10-14T0-21Z"/><path d="M-11-3q1-8 8-10M6-9q4 1 5 5" stroke="#cfe58a" stroke-linecap="round" opacity=".76" stroke-width="4" fill="none"/></g>
 <g id="fl"><circle cx="3.3" r="3.5"/><circle cx="-3.3" r="3.5"/><circle cy="3.3" r="3.5"/><circle cy="-3.3" r="3.5"/><circle r="2.8" fill="#f3b341"/></g></defs>
 <rect width="440" height="390" fill="#b2d78e"/>
 <path d="M50 250Q140 117 172 124Q236 123 280 211Q299 354 158 382Q43 378 50 250" fill="#cee28c"/>
 <path d="M322-35Q287 53 315 125T302 249Q287 290 313 340T322 430" stroke="#84cfb6" fill="none" stroke-width="57"/>
 <path d="M322-35Q287 53 315 125T302 249Q287 290 313 340T322 430" stroke="#57bfc1" fill="none" stroke-width="43"/>
 <path d="M322-35Q287 53 315 125T302 249Q287 290 313 340T322 430" stroke="#a1e4d4" fill="none" stroke-width="4" stroke-dasharray="20 23"/>
 ${trees}${flowers}
 <g fill="none" stroke="#ffecb7" stroke-width="13" stroke-linejoin="round" stroke-linecap="round">
 <path d="M165 55Q145 91 178 125Q105 116 72 149T89 234Q135 254 208 252Q263 261 265 185Q227 177 178 125Q152 156 156 196T208 252M266 185H340L374 162M146 242L132 324L76 333"/>
 </g>
 <path d="M0 295Q145 310 310 294" stroke="#65cfd1" stroke-width="17" fill="none"/><rect x="118" y="283" width="25" height="37" rx="5" fill="#e4a263" stroke="#956143" stroke-width="3"/><circle cx="76" cy="333" r="36" fill="#77bc5d" stroke="#558c44" stroke-width="3"/><circle cx="47" cy="320" r="7" fill="#ff5b7c"/><circle cx="95" cy="309" r="7" fill="#a544c8"/><circle cx="88" cy="359" r="7" fill="#ffbc51"/><g transform="translate(0 -54)" stroke="#986a41" stroke-width="3"><rect x="269" y="225" width="75" height="27" rx="5" fill="#ecb576"/><path d="M283 226v24m12-24v24m12-24v24m12-24v24m12-24v24M266 222h81m-81 33h81"/></g>
 <path d="m108 54 60-44 58 44v49H108Z" fill="#fff4c8" stroke="#955c3e" stroke-width="3"/>
 <path d="M92 53 168 5 244 53 237 65 168 22 99 65Z" fill="#dc805e" stroke="#945c46" stroke-width="3"/>
 <g fill="#67c1b3" stroke="#aa7044" stroke-width="3"><rect x="117" y="60" width="17" height="24" rx="7"/><rect x="200" y="60" width="17" height="24" rx="7"/></g>
 <g transform="translate(0 -45)" fill="#ea8f9d" stroke="#c0657a" stroke-width="2"><circle cx="372" cy="173" r="34"/><circle cx="402" cy="187" r="24"/><circle cx="354" cy="193" r="26"/></g>
 <g fill="#fff0ca"><use href="#fl" x="391" y="115"/><use href="#fl" x="365" y="109"/></g>
 <circle cx="208" cy="252" r="32" fill="#7cd7d2" stroke="#f7faf8" stroke-width="5"/>
 <circle cx="208" cy="252" r="26" fill="#65c1c3" stroke="#418f95" stroke-width="2"/>
 </svg>
 ${places
   .map(([code, name, px, pz, sym]) => {
     const [x, y] = at(px, pz)
     return (
       '<button data-do="act" data-value="' +
       code +
       '" class="pin' +
       (progress.includes(code) ? ' found' : '') +
       '" title="' +
       esc(name) +
       '" aria-label="' +
       esc(name) +
       '" style="left:' +
       (x / width) * 100 +
       '%;top:' +
       (y / height) * 100 +
       '%">' +
       I(sym, 21) +
       '</button>'
     )
   })
   .join('')}
 <i class="you" style="left:'+Math.min(95,Math.max(5,x/width*100))+'%;top:'+Math.min(95,Math.max(5,y/height*100))+'%"></i></div>`
}
