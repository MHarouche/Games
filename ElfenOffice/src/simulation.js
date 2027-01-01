import { commands, letterActions, pt } from './locales/pt-BR.js'
import {
  worlds,
  civil,
  allowed,
  desks,
  booths,
  gates,
  duelStep,
  steer,
  casting,
  conjure,
  skillOf,
  boost,
  purchase,
  winReward,
} from './realms.js'
import { socialTypes, canSocialize, chooseMeeting, dialogue, remember, phrase, names } from './social.js'
export const chiara = {
  id: 'chiara',
  name: 'Chiara',
  species: 'fairy',
  style: 'buns',
  accessory: 'bow',
  hair: '#ef76aa',
  skin: '#ffd4ae',
  outfit: '#a76bed',
}
export const kinds = { fairy: pt('Fairy'), elf: pt('Elf'), sprite: pt('Sprite'), vampire: pt('Vampire') }
export const actions = {
  work: [pt('Work'), pt('Working'), pt('jotted down an idea.'), 'laptop'],
  tea: [pt('Have tea'), pt('Having tea'), pt('took a break for chamomile tea.'), 'cup'],
  read: [pt('Read a book'), pt('Reading'), pt('discovered a story about dragons.'), 'book'],
  water: [pt('Water flowers'), pt('Watering flowers'), pt('watered the flowers on the deck.'), 'flower'],
  dance: [pt('Dance'), pt('Dancing'), pt('invented a dance move.'), 'music'],
  rest: [pt('Rest'), pt('Resting'), pt('listened to the forest birds.'), 'moon'],
  wave: [pt('Wave'), pt('Waving'), pt('waved hello!'), 'hand'],
  talk: [pt('Chat'), pt('Chatting'), '', 'chat'],
  go: [pt('Take a stroll'), pt('Strolling'), pt('went for a stroll.'), 'leaf'],
  idle: [pt('Free time'), pt('At ease'), '', 'leaf'],
  walk: [pt('Walk'), pt('Walking'), '', 'leaf'],
  harvest: [pt('Pick mushrooms'), pt('Picking mushrooms'), pt('found an enchanted mushroom.'), 'leaf'],
  picnic: [pt('Have a picnic'), pt('Having a picnic'), pt('had a picnic with fruit jam.'), 'cup'],
  fish: [pt('Watch the fish'), pt('By the brook'), pt('spotted a goldfish in the brook.'), 'heart'],
  magic: [pt('Cast a spell'), pt('Casting a spell'), pt('lit up the fountain crystals.'), 'star'],
  wish: [pt('Make a wish'), pt('Making a wish'), pt('tied a wish to the Wishing Tree.'), 'heart'],
  fruit: [pt('Pick fruit'), pt('Picking fruit'), pt('picked healing fruit in the orchard.'), 'heart'],
  sit: ['Sit', 'Seated', '', 'book'],
  spin: ['Spin', 'Spinning', '', 'music'],
  duel: [pt('Duel'), pt('Dueling'), '', 'star'],
}
export { commands } from './locales/pt-BR.js'
export const englishCommands = {
  ...Object.fromEntries(socialTypes.map((k) => [k, k])),
  spin: 'spin',
  sit: 'sit',
  work: 'work',
  tea: 'tea',
  read: 'read',
  water: 'water',
  dance: 'dance',
  rest: 'rest',
  wave: 'wave',
  chat: 'talk',
  walk: 'go',
  free: 'idle',
  harvest: 'harvest',
  picnic: 'picnic',
  fish: 'fish',
  magic: 'magic',
  wish: 'wish',
  office: 'office',
  forest: 'woods',
}
export const places = [
  ['office', pt('Office'), 0, 0.72, 'home'],
  ['woods', pt('Fairy Woods'), 0.72, 7, 'leaf'],
  ['harvest', pt('Honey Mushrooms'), -6, 9, 'leaf', 1.65],
  ['picnic', pt('Picnic Meadow'), -5, 16, 'cup', 1.45],
  ['fish', pt('Brook Bridge'), 6, 12, 'heart'],
  ['magic', pt('Crystal Fountain'), 2.5, 17.5, 'star', 1.7],
  ['wish', pt('Wishing Tree'), 13, 10, 'flower', 1.4],
]
places.push(['fruit', pt('Tree of Delights'), -5.8, 24.25, 'heart', 1.84])
englishCommands.fruit = 'fruit'
export const landmarks = places.slice(2)
export const fruits = [
  [pt('Sun apple'), 'Sun apple', 25, '#ff6872'],
  [pt('Jade pear'), 'Jade pear', 35, '#89ca67'],
  [pt('Moon plum'), 'Moon plum', 45, '#b88cf5'],
]
export const ground = (x, z) =>
  z < 4
    ? 0
    : z < 5
      ? -0.42 * (z - 4)
      : x > 6.6 && x < 11
        ? -0.42 + 0.52 * Math.sin((Math.PI * (x - 6.6)) / 4.4)
        : -0.42
export const outdoors = (p) => p.z > 4.55
export const flowers = ['#f18573', '#e3ab37', '#bb89de', '#69bbad', '#e478aa', '#7195d1']
export const activities = Object.keys(actions).slice(0, 6)
export const caption = {
  work: pt('Time to create!'),
  tea: pt('Time for tea.'),
  read: pt('Just one more page...'),
  water: pt('Grow, little flowers!'),
  dance: pt('La, la, la!'),
  rest: pt('So peaceful!'),
  wave: pt('Hi, good to see you!'),
  go: pt("Let's go for a walk!"),
  idle: pt('What a lovely day!'),
}
const spots = {
  fruit: [
    [-4.75, 26.72, 0.32],
    [-3.34, 24.94, -0.72],
    [-6.45, 26.74, 0.5],
  ],
  office: [
    [0, 0.74],
    [1.48, 0.42],
    [-1.48, 0.42],
    [0, 2.43],
  ],
  woods: [
    [0.45, 7.33],
    [-0.86, 6.37],
    [2.45, 7.2],
    [0.7, 8.91],
  ],
  harvest: [
    [-5.63, 10.82, -0.75],
    [-4.1, 9.02, -1.25],
    [-6.94, 7.35, 0.44],
  ],
  picnic: [
    [-4.9, 17.71, 0.78],
    [-3.24, 16, 0.32],
    [-5.95, 14.58, 0.5],
  ],
  fish: [
    [5.86, 13.45, 1.56],
    [6.09, 11.2, 1.64],
    [7.91, 12.59, 0.06],
  ],
  magic: [
    [2.51, 19.42, 0.39],
    [0.61, 17.53, 1.33],
    [4.39, 17.62, -1.35],
  ],
  wish: [
    [14.32, 11.65, -0.46],
    [12.47, 11.94, 0.38],
    [11.54, 11.61, 0.64],
  ],
  work: [
    [-3.14, -0.54, 0.124 + Math.PI],
    [3.15, -0.54, Math.PI - 0.124],
  ],
  tea: [
    [5.43, 0.78, 1.105],
    [5.42, 1.82, 1.14],
  ],
  read: [
    [-3.78, 0.686, -1.48],
    [0.17, -3.83, 0.32],
    [-1.165, -3.676, 0.7],
  ],
  water: [
    [5.11, 2.653, 1.41],
    [-5.161, 2.973, -1.27],
    [4.056, 2.948, 0.54],
  ],
  dance: [
    [0, 0.65, 0.4],
    [-1.43, 0.81, 0.74],
    [1.72, 1.55, -0.2],
  ],
  rest: [
    [-5.418, -0.475, 0.74],
    [-5.155, 1.984, 0.383],
    [1.06, 2.28, 0.051],
  ],
  go: [
    [1.87, 0.27],
    [0.115, 2.51],
    [-1.44, 0.664],
    [0.382, -0.408],
    [-2.269, 0.137],
    [2.475, 1.921],
  ],
  wave: [
    [0, 1.229],
    [1.83, 2.317],
    [-1.45, 0.195],
  ],
}
const starts = [
  [0, -0.47],
  [2.51, -0.74],
  [-2.13, -0.767],
  [1.57, 1.66],
  [-1.26, 1.93],
  [0.115, -2.27],
]
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const choose = (a) => a[Math.floor(Math.random() * a.length)]
const clamp = (v) => Math.max(0, Math.min(100, v))
export const nextId = () => Date.now().toString(36) + Math.random().toString(36).slice(-4)
const stairs = [3.185, 5.5],
  bridge = [6.6, 11],
  brook = [20, 22.55]
const onStairs = (p) => p.z > stairs[0] && p.z < stairs[1]
const stalls = [...booths.map(([x, z]) => [x, z, 1.29]), ...gates.map(([x, z]) => [x, z, 0.89])]
const obstacles = [
  ...stalls,
  [5.58, 6.39, 1.18],
  [5.58, 19.24, 1.18],
  [-4.97, 0.72, 0.98],
  ...landmarks.filter((place) => place[5]).map(([, , x, z, , r]) => [x, z, r]),
]
export function walkable(x, z) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false
  if (z > stairs[0]) {
    if (z < stairs[1]) return Math.abs(x) < 1.2
    if (z > 29.5 || x < -10 || x > 15) return false
    if (z > 20 && z < 22.55) return Math.abs(x + 2.48) < 1.12
    if (z > 20 && x > 6.6) return false
    if (x > bridge[0] && x < bridge[1]) return Math.abs(z - 12) < 0.91
    if (x >= bridge[1] && (z < 8 || z > 17)) return false
  } else {
    if (Math.abs(x) > 6.43 || z < -4.146) return false
    if (z > -3.43 && Math.abs(x) > 5.72) return false
    if (x > 5.19 && z > 2.236) return false
  }
  for (const [cx, cz, r] of obstacles) if ((x - cx) ** 2 + (z - cz) ** 2 < r * r) return false
  return true
}

function fits(a, b, u, v, [lo, hi], center, width) {
  if (a === b || Math.max(a, b) <= lo || Math.min(a, b) >= hi) return true
  const slope = (v - u) / (b - a)
  for (const edge of [lo, hi]) {
    const offset = (edge - a) / (b - a)
    if (offset >= 0 && offset <= 1 && Math.abs(u + (edge - a) * slope - center) >= width) return false
  }
  return true
}
function segment(a, b) {
  if (!fits(a.z, b.z, a.x, b.x, brook, -2.48, 1.12)) return false
  if (!fits(a.z, b.z, a.x, b.x, stairs, 0, 1.2) || !fits(a.x, b.x, a.z, b.z, bridge, 12, 0.91))
    return false
  const dx = b.x - a.x,
    dz = b.z - a.z,
    length2 = dx * dx + dz * dz
  if (!length2) return true

  const minZ = Math.min(a.z, b.z),
    maxZ = Math.max(a.z, b.z)
  if (minZ <= -3.43 && maxZ > -3.43 && Math.abs(a.x + (dx * (-3.43 - a.z)) / dz) > 5.72) return false
  if (minZ <= 2.236 && maxZ > 2.236 && a.x + (dx * (2.236 - a.z)) / dz > 5.19) return false

  for (const [x, z, r] of obstacles) {
    const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / length2))
    if ((a.x + dx * t - x) ** 2 + (a.z + dz * t - z) ** 2 < r * r) return false
  }
  return true
}

const waypoints = [
  [-5.47, -3.8],
  [5.47, -3.8],
  [-4.73, -0.596],
  [-3.69, 0.51],
  [-3.68, 2],
  [-5.46, 2.043],
  [-3.15, 3.1],
  [-1.33, -0.387],
  [1.33, -0.387],
  [0, 0.512],
  [4.85, 1.819],
].map(([x, z]) => ({ x, z }))
for (const [x, z] of [
  [0, 2.68],
  [0, 5.93],
  [6.2, 12],
  [11.25, 12],
  [11.35, 11.64],
  [11.25, 8.55],
  [14.81, 8.27],
  [14.8, 11.69],
  [-2, 11.76],
  [0, 15.34],
  [0, 19.78],
  [5.84, 19.7],
  [5.61, 15.67],
  [-7.68, 6.41],
  [-8.81, 13.37],
  [-8.58, 19.2],
  [-2.21, 19.24],
  [-2.46, 6.53],
])
  waypoints.push({ x, z })
for (const [, , x, z, , r] of landmarks)
  if (r)
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        point = { x: x + Math.sin(a) * (r + 0.39), z: z + Math.cos(a) * (r + 0.39) }
      if (walkable(point.x, point.z)) waypoints.push(point)
    }
for (const [x, z] of [
  [-2.48, 19.47],
  [-2.48, 22.98],
  [-3.02, 26.51],
  [-8.57, 22.71],
  [-8.19, 27.6],
  [0.5, 25.3],
])
  waypoints.push({ x, z })
for (const [cx, cz, r] of stalls)
  for (let i = 0; i < 10; i++) {
    const x = cx + (r + 0.23) * Math.sin((i * Math.PI) / 5),
      z = cz + (r + 0.23) * Math.cos((i * Math.PI) / 5)
    if (walkable(x, z)) waypoints.push({ x, z })
  }
const connections = new Map(waypoints.map((a) => [a, waypoints.filter((b) => b !== a && segment(a, b))]))
export function route(a, b) {
  if (!a || !b || !walkable(a.x, a.z) || !walkable(b.x, b.z)) return []
  if (segment(a, b)) return [b]
  const costs = new Map([[a, 0]]),
    from = new Map(),
    pending = new Set([a])
  const rank = (p) => costs.get(p) + distance(p, b)
  while (pending.size) {
    let node
    for (const p of pending) if (!node || rank(node) > rank(p)) node = p
    if (segment(node, b)) {
      const out = [b]
      while (node !== a) {
        out.unshift(node)
        node = from.get(node)
      }
      return out
    }
    pending.delete(node)
    for (const next of connections.get(node) || waypoints.filter((w) => segment(a, w))) {
      const cost = costs.get(node) + distance(node, next)
      if (cost < (costs.get(next) ?? Infinity)) {
        costs.set(next, cost)
        from.set(next, node)
        pending.add(next)
      }
    }
  }
  return []
}
export function timeText(minutes) {
  const t = Math.floor(minutes) % 1440
  return [Math.floor(t / 60), t % 60].map((x) => String(x).padStart(2, '0')).join(':')
}
export function readLetter(input, partySize = 1) {
  let data
  try {
    data = JSON.parse(
      input
        .trim()
        .replace(/^\x60\x60\x60(?:json)?\s*/i, '')
        .replace(/\s*\x60\x60\x60$/, ''),
    )
  } catch {
    throw Error(pt('Paste the JSON reply, including the { and } braces.'))
  }
  if (!data || typeof data !== 'object' || Array.isArray(data))
    throw Error(pt('This letter needs a list of actions.'))
  const list = letterActions(data)
  if (!Array.isArray(list) || !list.length || list.length > 8) throw Error(pt('Choose 1 to 8 actions.'))
  const orders = list.map((key) => {
    const cmd =
      typeof key === 'string' &&
      (Object.hasOwn(commands, key)
        ? commands[key]
        : Object.hasOwn(englishCommands, key) && englishCommands[key])
    if (!cmd) throw Error(pt('One of these actions is not available in the game.'))
    if (socialTypes.includes(cmd) && partySize < 2) throw Error(pt('Add a friend to chat with first.'))
    return cmd
  })
  const id = typeof data.id === 'string' ? data.id.trim().slice(0, 80) : ''
  return { id, orders }
}
export function createGame(save = {}, events = {}) {
  const state = {
    profiles: (save.profiles?.length ? save.profiles : [chiara]).map((p) => ({
      suit: '#334565',
      cut: 'blazer',
      ...p,
      species: p.species || 'fairy',
      home: worlds[p.home] ? p.home : 'dardalo',
    })),
    houses: save.houses || {},
    furniture: save.furniture || {},
    coins: save.coins ?? 0,
    owned: save.owned || [],
    quests: save.quests || {},
    wins: save.wins || {},
    minutes: save.minutes ?? 540,
    journal: save.journal || [],
    collection: save.collection || [],
    bonds: save.bonds || {},
    friends: save.friends || {},
    actors: [],
    focus: save.focus || 'chiara',
    lastMuseLetter: save.lastMuseLetter || '',
    lastGrokLetter: save.lastGrokLetter || '',
    lastClaudeLetter: save.lastClaudeLetter || '',
    lastLetter: save.lastLetter || '',
    collectedDay: save.collectedDay || 1,
    stars: save.stars || [],
    total: save.total || 0,
    bag: save.bag || [0, 0, 0],
  }
  function spawn(profile, i) {
    const old = save.actors?.find((a) => a.id === profile.id)
    const pos = old && !old.realm && walkable(old.x, old.z) ? [old.x, old.z] : starts[i]
    return {
      id: profile.id,
      realm: profile.home || 'dardalo',
      sp: old?.sp ?? 100,
      buff: old?.buff,
      duration: old?.duration || 0,
      alt: 0,
      x: pos[0],
      z: pos[1],
      hp: old?.hp ?? 100,
      energy: old?.energy ?? 83,
      happy: old?.happy ?? 92,
      angle: 0.39,
      action: 'idle',
      until: i ? 4 + i * 3 : 12,
      plan: [],
      queue: old?.queue || [],
      partner: null,
      destination: null,
      words: '',
      speech: 0,
      last: old?.last || '',
      autonomy: true,
    }
  }
  const who = (id) => state.actors.find((a) => a.id === id)
  const profile = (id) => state.profiles.find((p) => p.id === id)
  const day = () => Math.floor(state.minutes / 1440) + 1
  let sync = false,
    duty = false,
    duel = null,
    pending = null
  function setWork(value) {
    if (value === sync) return
    sync = value
    const p = who('chiara')
    if (duel) return
    if (!value) {
      if (duty) release(p)
      duty = false
      return
    }
    if (p.queue.length || (!p.autonomy && p.action !== 'idle')) return
    duty = order(p, 'work', { x: -3.14, z: -0.54 })
  }
  function eat(id, index) {
    const p = who(id)
    if (!p || civil(p.realm) || !fruits[index] || !state.bag[index] || p.hp >= 100) return false
    state.bag[index]--
    p.hp = clamp(p.hp + fruits[index][2])
    p.energy = clamp(p.energy + 12)
    p.snack = 2.5
    p.flavor = index
    p.heal = 1.3
    speak(p, pt('Delicious!'), 1.6)
    return true
  }
  const log = (text, type = 'leaf') => {
    state.journal.unshift({ text, type, time: timeText(state.minutes), day: day() })
    state.journal.length = Math.min(70, state.journal.length)
    events.log?.()
  }
  function updateProfiles() {
    for (const a of state.profiles) {
      a.home ??= 'dardalo'
      a.suit ??= '#334565'
      a.cut ??= 'blazer'
    }
    state.actors = state.profiles.map((p, i) => who(p.id) || spawn(p, i))
    for (const p of state.actors) {
      if ((p.seat || p.destination?.id) && p.action !== 'work' && p.intent !== 'work') free(p)
      if (profile(p.id).species !== 'fairy') land(p)
      if (p.action === 'work' || (p.action === 'walk' && p.intent === 'work'))
        order(p, 'work', null, p.autonomy)
    }
    for (const p of state.actors) if (p.partner && !who(p.partner)) free(p)
    if (!who(state.focus)) state.focus = state.actors[0].id
  }
  updateProfiles()
  if (!state.journal.length) log(pt('Chiara arrived in ElfenOffice.'), 'flower')
  function speak(p, text, seconds = 3.75) {
    p.words = text
    p.speech = seconds
  }
  function free(p) {
    p.action = 'idle'
    p.intent = ''
    p.plan = []
    p.until = 2.35
    p.destination = null
    p.partner = null
    p.social = null
    p.lead = false
    p.seat = null
    p.snack = 0
    p.speech = 0
    p.face = 0.389
  }
  function release(p) {
    if (p.partner && who(p.partner)) free(who(p.partner))
    free(p)
  }
  function start(p, type, goal) {
    p.plan = route(p, goal)
    if (!p.plan.length) return false
    p.action = 'walk'
    p.destination = goal
    p.intent = type
    p.face = goal.angle ?? 0.385
    p.until = 0
    return true
  }
  function open(point, ignore, minGap = 1.025) {
    return state.actors.every(
      (o) =>
        ignore.includes(o) ||
        o.realm !== ignore[0].realm ||
        distance(o.destination || o, point) > minGap,
    )
  }
  function seats(p) {
    const peers = state.actors.filter((a) => a.realm === p.realm)
    return [
      ...desks(peers.length).map(([x, z], i) => ({ id: 'desk' + i, x, z, angle: Math.PI })),
      ...[-1, 1].map((s, i) => ({
        id: 'sofa' + i,
        x: -5.68,
        z: i ? 1.77 : -0.36,
        angle: Math.PI / 2,
        seatX: -6.62,
        seatZ: 0.41 + s * 0.58,
      })),
    ]
  }
  function vacant(p, seat) {
    return state.actors.every(
      (q) => q === p || q.realm !== p.realm || (q.seat?.id || q.destination?.id) !== seat.id,
    )
  }
  function talk(p, otherId, kind = 'talk', spontaneous = false) {
    const q = otherId
      ? who(otherId)
      : choose(
          state.actors.filter(
            (a) =>
              a.realm === p.realm &&
              a !== p &&
              !a.partner &&
              !a.queue.length &&
              a.autonomy &&
              !a.fighting &&
              !a.fly &&
              !a.cast &&
              !(duty && a.id === 'chiara') &&
              a.action !== 'walk' &&
              (a.action === 'idle' || a.until < 5.3),
          ),
        )
    if (!q || q.realm !== p.realm || q.fly || q.cast || q === p || q.partner || q.fighting) return false
    if (spontaneous) kind = chooseMeeting(state, p, q)
    if (!canSocialize(p.realm, kind)) return false
    if (q.id === 'chiara') duty = false
    function pair(left, right) {
      if (!open(left, [p, q], 0.96) || !open(right, [p, q], 0.96)) return false
      if (!route(p, left).length || !route(q, right).length) return false
      release(q)
      if (!spontaneous) q.queue = []
      start(p, 'talk', left)
      start(q, 'talk', right)
      p.partner = q.id
      q.partner = p.id
      p.social = q.social = kind
      p.meetingTime = q.meetingTime = 0
      p.lead = true
      q.lead = false
      p.conversation = dialogue(state, p, q, kind)
      p.spoke = 0
      return true
    }
    if (kind === 'gather') {
      const pairSpots = spots.fruit
        .map(([x, z, angle]) => ({ x, z, angle }))
        .filter((pt) => open(pt, [p, q], 0.96))
      return pairSpots.length >= 2 && pair(pairSpots[0], pairSpots[1])
    }
    for (const [x, z] of outdoors(p)
      ? [
          [0, 7.23],
          [2, 10.6],
          [-2, 12.8],
          [1.985, 13.575],
        ]
      : [
          [0, 0.706],
          [0.877, 1.955],
          [-0.17, -0.329],
          [-0.856, 2.196],
          [1.985, 0.575],
        ]) {
      const gap = kind === 'hug' ? 0.73 : kind === 'date' ? 0.65 : kind === 'spar' ? 1.06 : 0.868
      const left = { x: x - gap, z, angle: 1.47 },
        right = { x: x + gap, z, angle: -1.47 }
      const swap = distance(p, right) + distance(q, left) < distance(p, left) + distance(q, right)
      if (pair(swap ? right : left, swap ? left : right)) return true
    }
    return false
  }
  function order(p, type, target = null, auto = false) {
    if (!p || !allowed(p.realm, type)) return false
    if (
      type === 'sit' &&
      target?.seat?.startsWith('desk') &&
      !seats(p).some((s) => s.id === target.seat)
    )
      return false
    if (type !== 'go' || !walkable(p.x, p.z)) land(p)
    release(p)
    p.autonomy = auto
    if (type === 'idle') {
      p.autonomy = true
      p.until = 2
      return true
    }
    if (type === 'work' || type === 'sit') {
      const spots = seats(p),
        personal = spots[state.actors.filter((a) => a.realm === p.realm).indexOf(p)]
      const desired = target?.seat
        ? spots.find((s) => s.id === target.seat)
        : type === 'sit'
          ? spots.find((s) => s.id.startsWith('sofa') && vacant(p, s))
          : personal
      const choice =
        desired && vacant(p, desired)
          ? desired
          : target?.seat
            ? null
            : spots.find((s) => vacant(p, s) && (type === 'sit' || s.id.startsWith('desk')))
      return !!choice && start(p, type, choice)
    }
    if (socialTypes.includes(type)) return talk(p, target?.partner, type, auto)
    if (type === 'spin' && !onStairs(p)) {
      begin(p, type)
      return true
    }
    if (type === 'go' && target) {
      if (walkable(target.x, target.z) && open(target, [p], 0.86)) return start(p, type, target)
      return false
    }
    if (
      type === 'wave' ||
      type === 'spin' ||
      (outdoors(p) && ['dance', 'rest', 'tea', 'read'].includes(type) && !target)
    ) {
      if (!onStairs(p)) {
        begin(p, type)
        return true
      }
      const landing = (outdoors(p) ? spots.woods : spots.wave)
        .map(([x, z]) => ({ x, z }))
        .filter((point) => open(point, [p]))
        .sort((a, b) => distance(p, a) - distance(p, b))[0]
      return !!landing && start(p, type, landing)
    }
    if (type === 'go' && outdoors(p)) {
      const available = [
        { x: -3, z: 7.11 },
        { x: 0.9, z: 11.91 },
        { x: -2, z: 15.42 },
        { x: 5, z: 15.01 },
      ].filter((point) => open(point, [p]))
      return !!available.length && start(p, type, choose(available))
    }
    const ordered = type === 'fish' || type === 'wish' || type === 'fruit'
    const options = (spots[type] || [])
      .map(([x, z, angle]) => ({ x, z, angle }))
      .filter((point) => open(point, [p], type === 'wish' ? 0.96 : 1.006))
    if (target && !ordered) options.sort((a, b) => distance(a, target) - distance(b, target))
    const goal = target || ordered ? options[0] : choose(options)
    return !!goal && start(p, type, goal)
  }
  function request(id, type, target) {
    const p = who(id)
    if (!p || p.fighting || type === 'duel' || !allowed(p.realm, type)) return false
    if (target?.seat && !seats(p).some((s) => s.id === target.seat && vacant(p, s))) return false
    if (id === 'chiara') duty = false
    p.queue = []
    return order(p, type, target)
  }
  function letter(id, orders) {
    const p = who(id)
    if (!p) return
    if (p.fighting) {
      pending = { id, orders }
      return
    }
    if (id === 'chiara') duty = false
    release(p)
    land(p)
    p.queue = orders.filter((type) => allowed(p.realm, type))
    p.until = 0
    log(
      profile(id).name +
        pt(' received a letter with ') +
        orders.length +
        (orders.length === 1 ? pt(' action.') : pt(' actions.')),
      'mail',
    )
  }
  function decide(p) {
    if (p.queue.length && order(p, p.queue.shift())) return
    const deck = civil(p.realm)
      ? ['go', 'wave', 'work', 'work']
      : p.energy < 26
        ? ['rest', 'tea', 'rest']
        : outdoors(p)
          ? ['dance', 'go', 'fish', 'fruit', 'harvest', 'picnic', 'wish', 'magic', 'read']
          : ['work', 'work', 'go', 'read', 'water', 'tea', 'rest', 'dance', 'wave']
    if (!civil(p.realm)) deck.push('spin', outdoors(p) ? 'office' : 'woods')
    if (!outdoors(p) && !civil(p.realm)) deck.push('sit')
    if (state.actors.length > 1) deck.push('talk', 'talk', 'talk', 'talk', 'talk', 'talk')
    const options = deck.filter((x) => x !== p.last)
    for (let i = 0; i < 6; i++) if (order(p, choose(options), null, true)) return
    free(p)
  }
  function begin(p, type) {
    progress(p, type)
    if (type === 'office' || type === 'woods') type = 'go'
    if (type === 'work' || type === 'sit') {
      p.seat = p.destination
      p.angle = p.destination.angle
    }
    p.action = type === 'go' ? 'idle' : type
    p.face = p.destination?.angle ?? 0.389
    p.last = type
    p.until =
      type === 'go'
        ? 4
        : type === 'wave'
          ? 4.55
          : type === 'work'
            ? 18 + Math.random() * 6
            : type === 'talk'
              ? 10
              : 9 + Math.random() * 4
    if (type === 'spin') p.until = 4.5
    if (type === 'sit' && !p.autonomy) p.until = 60
    if (type !== 'talk') {
      if (type === 'fruit') {
        pickFruit(p)
      }
      const note = actions[type]?.[2]
      if (note) log(profile(p.id).name + ' ' + note, actions[type][3])
      if ((!p.autonomy || Math.random() < 0.48) && caption[type] && type !== 'go')
        speak(p, caption[type])
      if (landmarks.some(([key]) => type === key)) {
        speak(
          p,
          {
            fruit: pt('One of each color!'),
            harvest: pt('Smells like honey!'),
            picnic: pt('I brought strawberries!'),
            fish: pt('Look, a goldfish!'),
            magic: pt('Shine, little star!'),
            wish: pt("I'll keep it a secret!"),
          }[type],
          4,
        )
        p.happy = clamp(p.happy + 9)
        if (!state.stars.includes(type)) {
          state.stars.push(type)
          state.total++
          events.discovery?.(type)
        }
      }
      if (activities.includes(type) && !state.collection.includes(type)) {
        state.collection.push(type)
        events.flower?.(type)
      }
    }
    p.destination = null
  }
  function pickFruit(p) {
    // Eat one fresh fruit on the spot and keep the three varieties for later.
    const index = Math.floor(Math.random() * 3)
    p.snack = 2.7
    p.flavor = index
    p.hp = clamp(p.hp + fruits[index][2])
    p.energy = clamp(p.energy + 12)
    p.heal = 1.6
    for (let i = 0; i < 3; i++) state.bag[i] = Math.min(99, state.bag[i] + 1)
    events.fruit?.(p.id)
  }
  function updateChat(p) {
    const q = who(p.partner)
    if (!q) {
      free(p)
      return
    }
    if (q.action !== 'talk' || !p.lead) return
    const kind = p.social
    p.meetingTime = q.meetingTime = 10 - p.until
    if (p.spoke < 4 && p.until <= 10.001 - p.spoke * 2.23) {
      const n = p.spoke++,
        speaker = n % 2 ? q : p
      speak(speaker, phrase(p.conversation[n]), 2.21)
      if (kind === 'perform' && (n === 0 || n === 2)) {
        const mage = n ? q : p
        const i = choose([0, 1, 2].filter((i) => skillOf(profile(mage.id), i)[2] <= mage.sp))
        if (i !== undefined) conjure(mage, profile(mage.id), i)
      }
      if (kind === 'gather' && n === 2) {
        for (const a of [p, q]) {
          pickFruit(a)
          progress(a, 'fruit')
        }
        if (!state.stars.includes('fruit')) {
          state.stars.push('fruit')
          state.total++
          events.discovery?.('fruit')
        }
      }
    }
    if (p.until <= 1.05 && p.spoke === 4) {
      remember(state, p, q)
      const text = profile(p.id).name + ' & ' + profile(q.id).name + ' · ' + phrase(names[kind])
      log(text, kind === 'argue' ? 'chat' : 'heart')
      p.spoke = 5
      for (const a of [p, q]) {
        a.happy = clamp(a.happy + (kind === 'argue' ? -18 : 4))
        speak(a, kind === 'argue' ? '…' : '♥', 1)
      }
    }
    if (p.until <= 0) {
      const followup =
        p.autonomy &&
        q.autonomy &&
        !p.queue.length &&
        !q.queue.length &&
        !civil(p.realm) &&
        Math.random() < 0.47
      release(p)
      if (followup) {
        const next = {
          date: 'tea',
          talk: 'tea',
          life: 'sit',
          spar: 'rest',
          gather: 'picnic',
          twirl: 'dance',
          perform: 'wave',
        }[kind]
        if (next) {
          order(p, next, null, true)
          order(q, next, null, true)
        }
      }
    }
  }
  function step(dt) {
    if (duel) advanceDuel(dt)
    state.minutes += dt * 1.55
    if (day() !== state.collectedDay) {
      state.collection = []
      state.stars = []
      state.collectedDay = day()
      log(pt('A new day dawned in ElfenOffice.'), 'sun')
    }
    for (const p of state.actors) {
      p.snack = Math.max(0, (p.snack || 0) - dt)
      p.heal = Math.max(0, (p.heal || 0) - dt)
      p.burst = Math.max(0, (p.burst || 0) - dt)
      p.duration = Math.max(0, p.duration - dt)
      if (p.fighting) continue
      if (casting(p, dt)) progress(p, 'cast')
      const fountain = !civil(p.realm) && Math.hypot(p.x - 2.5, p.z - 17.5) < 2.46
      if (fountain) {
        p.hp = clamp(p.hp + dt * 13)
        p.heal = 0.4
      }
      p.sp = clamp(p.sp + dt * (fountain ? 18 : 3.4))
      p.alt += ((p.fly ? p.height : 0) - p.alt) * Math.min(1, dt * 5.4)
      if (p.fly || (p.cast && p.action !== 'talk')) p.until = 4
      p.hp = Math.min(100, p.hp + dt * 0.82)
      p.speech = Math.max(0, p.speech - dt)
      let face = p.face ?? 0.39
      if (p.action === 'walk') {
        while (p.plan.length > 1 && segment(p, p.plan[1])) p.plan.shift()
        const dest = p.plan[0],
          d = distance(p, dest)
        face = Math.atan2(dest.x - p.x, dest.z - p.z)
        const r = Math.min(1, (dt * boost(p) * (outdoors(p) ? 5.18 : 2.94)) / Math.max(d, 0.00001))
        p.x += (dest.x - p.x) * r
        p.z += (dest.z - p.z) * r
        if (r === 1) {
          p.plan.shift()
          if (!p.plan.length) begin(p, p.intent)
        }
      } else {
        if (p.action !== 'talk' || who(p.partner)?.action === 'talk') p.until -= dt
        p.energy = clamp(
          p.energy +
            dt * ({ work: -0.92, tea: 1.39, dance: -1.06, rest: 2.37, read: 0.247 }[p.action] ?? -0.166),
        )
        p.happy = clamp(
          p.happy +
            dt *
              ({ dance: 1.57, talk: 1.695, read: 0.612, water: 0.39, tea: 0.397, work: -0.37 }[
                p.action
              ] ?? -0.081),
        )
        if (duty && p.id === 'chiara' && p.action === 'work') p.until = 1
        if (p.action === 'talk') updateChat(p)
        else if (p.until <= 0) decide(p)
      }
      p.angle += Math.atan2(Math.sin(face - p.angle), Math.cos(face - p.angle)) * Math.min(1, dt * 7.85)
    }

    for (let i = 0; i < state.actors.length; i++)
      for (let j = i + 1; j < state.actors.length; j++) {
        const a = state.actors[i],
          b = state.actors[j],
          d = distance(a, b)
        if (
          a.partner === b.id ||
          a.fly ||
          b.fly ||
          a.realm !== b.realm ||
          a.fighting ||
          b.fighting ||
          d >= 0.92
        )
          continue
        const dx = d ? (a.x - b.x) / d : 1,
          dz = d ? (a.z - b.z) / d : 0
        const shared = a.plan.length > 1 && a.plan[0] === b.plan[0]
        for (const [p, k] of [
          [a, 1],
          [b, -1],
        ]) {
          if (p.fighting || p.seat || p.action === 'talk' || (shared && k === 1)) continue
          const next = p.plan[0],
            approaching = next && ((next.x - p.x) * dx + (next.z - p.z) * dz) * k < 0

          const side = approaching ? Math.min(0.16, dt * 1.35) : 0
          const x = p.x + k * (dx * (0.92 - d) * 0.5 + dz * side),
            z = p.z + k * (dz * (0.92 - d) * 0.5 - dx * side)
          if (walkable(x, z) && (!next || segment({ x, z }, next))) {
            p.x = x
            p.z = z
          }
        }
      }
  }
  function advance(seconds) {
    while (seconds > 1e-6) {
      const dt = Math.min(duel?.done === false ? 0.04 : 0.15, seconds)
      step(dt)
      seconds -= dt
    }
  }
  function drive(id, dx, dz, dt) {
    const p = who(id)
    if (!p) return
    if (p.fighting) {
      if (!duel.done && duel.fighters[0].p === p) {
        steer(duel.fighters[0], dx, dz, dt)
        duel.fighters[0].control = duel.time
      }
      return
    }
    if (id === 'chiara') duty = false
    release(p)
    p.queue = []
    const d = Math.min(dt, 0.12) * boost(p) * (p.fly ? 10.9 : outdoors(p) ? 7.92 : 4.26),
      a = Math.atan2(dx, dz)
    for (const off of [0, 0.38, -0.38, 0.75, -0.75]) {
      const x = p.x + Math.sin(a + off) * d,
        z = p.z + Math.cos(a + off) * d
      const overWater =
        p.fly &&
        p.alt > 0.58 &&
        z >= 5.5 &&
        z <= 29.5 &&
        x >= -10 &&
        x <= 15 &&
        (x <= 6.6 || (z >= 8 && z <= 17)) &&
        obstacles.every(([cx, cz, r]) => Math.hypot(cx - x, cz - z) >= r)
      if ((overWater || (walkable(x, z) && segment(p, { x, z }))) && open({ x, z }, [p], 0.84)) {
        if (p.fly && walkable(x, z)) p.landing = { x, z }
        p.x = x
        p.z = z
        p.angle = a + off
        break
      }
    }
    p.until = 6
  }

  function startDuel(id, other, field = false) {
    const first = who(id),
      guest = other === 'training'
    const opponent = guest ? { ...spawn({ id: 'training' }, 0), hp: 100 } : who(other)
    if (
      duel ||
      !first ||
      !opponent ||
      first === opponent ||
      civil(first.realm) ||
      first.hp <= 1 ||
      opponent.hp <= 1
    )
      return false
    if (
      field &&
      (guest || !segment(first, opponent) || Math.hypot(first.x - opponent.x, first.z - opponent.z) > 7)
    )
      return false
    if (guest) opponent.realm = first.realm
    if (first.realm !== opponent.realm) return false
    const visitor = {
      ...chiara,
      id: 'training',
      name: 'Íris',
      species: profile(id).species === 'elf' ? 'sprite' : 'elf',
      style: 'waves',
      accessory: 'leaf',
      outfit: '#259a81',
      hair: '#ffe590',
    }
    const fighters = [first, opponent].map((p, i) => {
      release(p)
      p.queue = []
      p.cast = null
      p.fly = false
      p.alt = 0
      p.fighting = true
      p.action = 'duel'
      if (!field) {
        p.x = i ? 3.83 : -0.87
        p.z = 25.58
      }
      p.angle = i ? -1.28 : 1.28
      p.face = p.angle
      const spec = profile(p.id) || visitor
      return {
        p,
        spec,
        attack: null,
        flash: 0,
        delay: i ? 5 : 0,
        rotation: 0,
        control: -5,
        stride: 0,
        root: 0,
        next: i ? 2.25 : 1.12,
        travel: field
          ? (dest) =>
              walkable(dest.x, dest.z) &&
              segment(p, dest) &&
              segment(dest, i ? first : opponent) &&
              Math.hypot(dest.x - (i ? first : opponent).x, dest.z - (i ? first : opponent).z) < 7.5
          : null,
      }
    })
    duty = false
    state.focus = id
    duel = { fighters, field, visitor: guest ? visitor : null, time: 0, done: false, winner: null }
    return true
  }
  function advanceDuel(dt) {
    duelStep(duel, dt, (name) => log(name + pt(' won the practice duel.'), 'star'))
  }
  function power(i = 0) {
    if (!duel || duel.done) return false
    const f = duel.fighters[0],
      skill = skillOf(f.spec, i)
    if (!skill || f.p.sp < skill[2] || f.p.cast || f.queued != null || f.delay > 0) return false
    f.queued = i
    return true
  }
  function progress(p, type) {
    const tasks = worlds[p.realm].tasks,
      done = (state.quests[p.realm] ??= [])
    if (!tasks.includes(type) || done.includes(type)) return
    done.push(type)
    if (done.length === tasks.length) {
      state.coins += 20
      events.quest?.(p.realm)
    }
  }
  function travel(id, realm, home = false) {
    const p = who(id)
    if (!p || duel || !Object.hasOwn(worlds, realm)) return false
    release(p)
    p.queue = []
    p.realm = realm
    p.fly = false
    p.alt = 0
    p.cast = null
    p.burst = 0
    p.heal = 0
    if (id === 'chiara') duty = false
    const candidates = home
      ? starts
      : [
          [0, 7.2],
          [-1.4, 7.2],
          [1.4, 7.2],
          [0, 8.7],
          [-1.4, 8.7],
          [1.4, 8.7],
        ]
    ;[p.x, p.z] = candidates.find(([x, z]) => open({ x, z }, [p])) || candidates[0]
    p.until = 8
    p.angle = 0.39
    for (const o of state.actors)
      if (o !== p && (o.action === 'work' || (o.action === 'walk' && o.intent === 'work')))
        order(o, 'work', null, o.autonomy)
    return true
  }
  function land(p) {
    if (p.fly && !walkable(p.x, p.z) && p.landing) Object.assign(p, p.landing)
    p.fly = false
  }
  function fly(id) {
    const p = who(id)
    if (!p || duel || civil(p.realm) || profile(id).species !== 'fairy') return false
    request(id, 'idle')
    p.landing = { x: p.x, z: p.z }
    p.fly = true
    p.height = 1.45
    return true
  }
  function spell(id, i) {
    const p = who(id)
    if (!p || duel || !conjure(p, profile(id), i)) return false
    if (id === 'chiara') duty = false
    release(p)
    p.queue = []
    p.until = 5
    return true
  }
  function award(realm, level, won) {
    const result = winReward(state, realm, level, won)
    if (result && won) progress({ realm }, 'win')
    return result
  }
  function buy(id, item) {
    return purchase(state, profile(id), who(id), item)
  }
  function endDuel() {
    if (!duel) return
    for (const { p } of duel.fighters) {
      p.fighting = false
      p.cast = null
      free(p)
      p.until = 5
      p.heal = 0
    }
    duel = null
    if (pending) {
      letter(pending.id, pending.orders)
      pending = null
    } else if (sync) {
      sync = false
      setWork(true)
    }
  }
  return {
    state,
    seats,
    vacant,
    travel,
    fly,
    spell,
    buy,
    award,
    day,
    profile,
    who,
    updateProfiles,
    request,
    letter,
    advance,
    log,
    drive,
    eat,
    setWork,
    startDuel,
    endDuel,
    power,
    get duty() {
      return duty
    },
    get duel() {
      return duel
    },
  }
}
