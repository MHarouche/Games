const lines = {
  dungeon: 'M4 21V11a8 8 0 0 1 16 0v10H4ZM9 21v-9a3 3 0 0 1 6 0v9M4 12h5m6 0h5M12 3v6M6 6l4 4m8-4-4 4',
  house: 'm2 11 10-8 10 8M5 9v12h14V9M10 21v-7h4v7',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  x: 'M6 6l12 12M6 18 18 6',
  check: 'm4 12 5 5L20 6',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  down: 'M4 17h16M8 9l4 4 4-4m-4 4V3',
  closeApp: 'M12 3v8m5-6a9 9 0 1 1-10 0',
  speaker: 'M15.5 8a6 6 0 0 1 0 8M18.5 5a10 10 0 0 1 0 14M3 9h4l5-4v14l-5-4H3z',
  mute: 'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
  gear: 'M9 5 10 2h4l1 3 2 1 3-.5 2 3.5-2 2v2l2 2-2 3.5-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5L2 15l2-2v-2L2 9l2-3.5 3 .5z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
  leaf: 'M4 21 14 11M7 18C-1 5 16 7 20 3c1 10-2 19-13 15Z',
  laptop: 'M5 16V6q0-2 2-2h10q2 0 2 2v10M2 16h20l-2 3H4zM11 12l3-3',
  cup: 'M4 10h13v4q0 7-6.5 7T4 14zM17 10q5 0 4 3t-5 3M7 3Q5 5 7 7m5-5q-2 2 0 4',
  moon: 'M20 15A9 9 0 0 1 9 3a9.3 9.3 0 1 0 11 12ZM18 3v6m-3-3h6',
  mail: 'M3 6q0-2 2-2h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2zM4 6l8 7 8-7',
  flower:
    'M12 8c-5-11-14 2-6 4-9 4 1 14 6 5 5 9 15-1 6-5 8-2-1-15-6-4ZM14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  music: 'M9 17V6l11-3v12m-11 2a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0m11-2a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0',
  hand: 'M6 12V6q2-3 3 0v5-8q1.5-2 3 0v8-8q2-2 3 1v7-5q2-2 3 0v8l2-3q3-1 2 2l-4 6q-2 3-6 3t-6-3L2 12q0-2 2-2Z',
  chat: 'M5 17Q1 13 3 8t10-5q8 0 8 8t-10 8l-7 2zM8 10.8h.1m3.9 0h.1m3.9 0h.1',
  heart: 'M12 20 4 12C-2 5 7 0 12 7 17 0 26 5 20 12Z',
  book: 'M12 6Q9 3 2.5 4v14q6-1 9.5 2 3.5-3 9.5-2V4Q15 3 12 6v14',
  back: 'm10 5-7 7 7 7M3 12h18',
  copy: 'M8 8h13v13H8zM4 16H3V3h13v1',
  external: 'M14 3h7v7m0-7L10 14m0-10H4v16h16v-6',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  dice: 'm3 7 14-4 4 14-14 4ZM9 10h.1m5-1h.1M10 15h.1m5-1h.1',
  home: 'm2 11 10-8 10 8m-17-1v10h5v-6h4v6h5V10',
  hanger: 'M9 6a3 3 0 1 1 4 2l-1 1v1L3 16q-2 2 1 2h16q3 0 1-2l-9-6',
  left: 'm15 5-7 7 7 7',
  right: 'm9 5 7 7-7 7',
  link: 'M13 6l2-2a4 4 0 0 1 6 6l-4 4q-3 3-6 0M11 18l-2 2a4 4 0 1 1-6-6l4-4q3-3 6 0m-2 5 6-6',
}
const solid = {
  play: 'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
  pause: 'M5 5q0-2 2-2h1q2 0 2 2v14q0 2-2 2H7q-2 0-2-2ZM14 5q0-2 2-2h1q2 0 2 2v14q0 2-2 2h-1q-2 0-2-2Z',
  fast: 'M2 5Q2 3 4 4l8 6V5q0-2 2-1l9 7q1 1 0 2l-9 7q-2 1-2-1v-5l-8 6q-2 1-2-1Z',
  star: 'M12 0Q14 10 24 12 14 14 12 24 10 14 0 12 10 10 12 0',
}
export const icon = (name, size = 21) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${solid[name] ? 'currentColor' : 'none'}" stroke="${solid[name] ? 'none' : 'currentColor'}" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"><path d="${solid[name] || lines[name] || lines.leaf}"/></svg>`
const art = {
  logo: `<path fill="#78af5b" d="M32 55Q6 59 3 38q15-1 29 17ZM37 54Q46 31 61 32q-2 24-24 22Z"/>
 <path d="M28 53 14 46m28 4 9-8" stroke="#517540"/><path fill="#fff0c0" d="M25 29q4 6-1 13-9 15 6 16 21 2 11-15-3-6-1-13Z"/>
 <path fill="#e6ac68" stroke="none" d="M26 32h13v8l-14 1z"/>
 <path fill="#ed7342" d="M8 29Q19 3 35 6q16 2 21 23 3 12-26 7Q3 36 8 29Z"/>
 <path fill="#ff9c57" stroke="none" d="M12 26Q26 3 38 10 18 15 12 26Z"/>
 <g fill="#fff0c0" stroke="none"><ellipse cx="21" cy="23" rx="5" ry="4" transform="rotate(-32 21 23)"/><circle cx="33" cy="15" r="4"/><circle cx="44" cy="26" r="5"/><circle cx="31" cy="29" r="2.8"/></g>
 <path fill="#ffcc50" stroke="#a35d2c" stroke-width="1.6" d="m53 3 2.5 6L61 12l-5.5 2L53 20l-2-6-6-2 6-3Z"/>`,
  sun: `<g stroke="#df9137" stroke-width="4.5"><path d="M32 5v6m0 42v6M5 32h6m42 0h6M13 13l4 4m30 30 4 4M13 51l4-4m30-30 4-4"/></g><circle fill="#ffce51" stroke="#df9137" stroke-width="3" cx="32" cy="32" r="15"/><path d="M23 30q1-5 6-6" stroke="#fff2b2" stroke-width="4"/>`,
  mail: `<g transform="rotate(-10 32 32)"><rect x="6" y="15" width="51" height="36" rx="5" fill="#ffd189"/><path d="m8 48 19-17h9l19 17" fill="#ffe2ad"/><path d="m8 18 23 19 24-19" fill="#fff2cd"/><path d="M32 44Q12 31 26 27q4 0 6 4 6-8 11-1 3 6-11 14Z" fill="#ed7367"/></g><path d="m50 5 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" stroke="#ba762b" fill="#ffce50"/>`,
  book: `<g transform="rotate(10 32 32)"><rect x="10" y="8" width="42" height="49" rx="6" fill="#c17446"/><rect x="11" y="45" width="41" height="10" rx="5" fill="#fff2c9"/><path d="M16 50h35" stroke="#dfac65" stroke-width="1.6"/><path d="M17 6h33q4 0 4 4v35H16q-4 0-6 3V13q0-7 7-7Z" fill="#83b679"/><path d="M19 7v37" stroke="#466846"/><path fill="#fff0bc" d="M29 33Q22 19 46 15q1 20-17 18Z"/><path d="m27 37 12-13"/><path d="M34 49h10v12l-5-4-5 4Z" fill="#eb8654"/></g>`,
  hanger: `<path d="M27 12a6 6 0 1 1 10 5l-5 4v7" stroke-width="4" fill="none"/><path d="M29 24 6 42q-4 5 2 7h48q6-2 2-7L35 24q-3-2-6 0Zm3 7 15 12H17Z" fill-rule="evenodd" fill="#e3a163"/><path d="M32 27q-8-12-15-8-4 5 0 15 6 2 15-5 10 8 15 5 3-10 0-15-6-3-15 8Z" fill="#f28492"/><circle cx="32" cy="28" r="5" fill="#ffb09f"/><path d="m51 5 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#ffcf4c" stroke="#b47327"/>`,
}
export const drawing = (name, size = 46) =>
  `<svg viewBox="0 0 64 64" fill="none" stroke="#754329" stroke-width="2.85" stroke-linecap="round" stroke-linejoin="round" width="${size}" height="${size}" aria-hidden="true">${art[name]}</svg>`
export const escapeHTML = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[s],
  )
