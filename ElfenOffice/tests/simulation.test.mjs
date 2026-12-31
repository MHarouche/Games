import test from 'node:test'
import assert from 'node:assert/strict'
import {
  actions,
  activities,
  chiara,
  commands,
  createGame,
  ground,
  landmarks,
  outdoors,
  readLetter,
  route,
  timeText,
  walkable,
} from '../src/simulation.js'

function seed(t, value = 7441) {
  const original = Math.random
  t.after(() => {
    Math.random = original
  })
  Math.random = () => (value = (Math.imul(1664525, value) + 1013904223) >>> 0) / 4294967296
}

function party(...positions) {
  const profiles = [chiara, { id: 'muse', name: 'Muse' }, { id: 'dori', name: 'Dori' }]
    .slice(0, positions.length)
    .map((p) => ({ ...p }))
  const actors = positions.map(([x, z], i) => ({ id: profiles[i].id, x, z }))
  return createGame({ profiles, actors })
}

function until(game, done, seconds = 35) {
  for (let step = 0; !done() && step < seconds * 10; step++) {
    game.advance(0.1)
    for (const { x, z } of game.state.actors) assert.ok(walkable(x, z), `Left the path at ${x}, ${z}`)
  }
  assert.ok(done(), 'Action timed out')
}

function perform(game, type, target) {
  const p = game.who('chiara')
  assert.ok(game.request(p.id, type, target), type)
  until(game, () => p.action !== 'walk')
  assert.equal(p.action, ['go', 'office', 'woods'].includes(type) ? 'idle' : type)
  assert.equal(p.plan.length, 0)
  return p
}

test('Desks, rivers, landmarks and map edges block movement', () => {
  const game = createGame()
  for (const [x, z] of [
    [-4.97, 0.72],
    [2, -5],
    [6.3, 3],
    [1.3, 4],
    [9, 10],
    [13, 7],
    [-11, 10],
    [0, 21],
    [0, undefined],
    [null, 0],
    [NaN, 0],
    [0, Infinity],
    ...landmarks.filter((place) => place[5]).map(([, , x, z]) => [x, z]),
  ]) {
    assert.equal(walkable(x, z), false)
    assert.deepEqual(route({ x: 0, z: 0 }, { x, z }), [])
    assert.equal(game.request('chiara', 'go', { x, z }), false)
  }
  assert.equal(ground(0, 0), 0)
  assert.equal(ground(0, 4.5), -0.21)
  assert.equal(ground(0, 6), -0.42)
  assert.ok(ground(8.8, 12) > 0)
  assert.equal(walkable(8.8, 12), true)
})

test('Routes pass desks and cross stairs and bridges without cutting corners', () => {
  const points = [
    [0, 0.75],
    [-3.14, -0.54],
    [-2.031, 1.293],
    [-3.5, 3.15],
    [3.55, 0.78],
    [0, 5.93],
    [2.45, 7.2],
    [-6.94, 7.35],
    [-4.9, 17.71],
    [2.51, 19.42],
    [7.91, 12.59],
    [11.39, 10.12],
    [14.25, 11],
  ].map(([x, z]) => ({ x, z }))
  for (const a of points)
    for (const b of points) {
      const path = route(a, b)
      assert.deepEqual(path.at(-1), b)
      let p = a
      for (const q of path) {
        const count = Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) * 150)
        for (let i = 1; i <= count; i++) {
          const x = p.x + ((q.x - p.x) * i) / count,
            z = p.z + ((q.z - p.z) * i) / count
          if (!walkable(x, z)) assert.fail(`Path crossed an obstacle at ${x}, ${z}`)
        }
        p = q
      }
    }
})

test('Manual movement crosses the bridge in both directions', () => {
  const game = party([6.5, 8])
  const p = game.who('chiara')
  game.drive(p.id, 1, 0, 0.12)
  assert.ok(p.x <= 6.6)
  perform(game, 'go', { x: 6.1, z: 12 })
  for (const dx of [1, -1]) {
    for (let i = 0; i < 12; i++) {
      game.drive(p.id, dx, 0, 0.12)
      assert.ok(walkable(p.x, p.z))
    }
    assert.ok(dx > 0 ? p.x > 11 : p.x < 6.6)
  }
})

test('Activities and locations reward a single discovery each day', (t) => {
  seed(t)
  const flowers = [],
    stars = []
  const game = createGame(
    {},
    { flower: (type) => flowers.push(type), discovery: (type) => stars.push(type) },
  )
  for (const type of [...activities, ...activities, 'wave', 'go', 'idle']) perform(game, type)
  assert.deepEqual(flowers, activities)
  assert.deepEqual(game.state.collection, activities)
  assert.equal(outdoors(perform(game, 'woods')), true)
  const visits = landmarks.map(([key]) => key)
  for (const type of [...visits, ...visits]) assert.ok(outdoors(perform(game, type)))
  assert.deepEqual(stars, visits)
  assert.equal(game.state.total, visits.length)
  assert.equal(outdoors(perform(game, 'office')), false)
  game.state.minutes = 1439.8
  game.advance(0.2)
  assert.equal(timeText(game.state.minutes), '00:00')
  assert.equal(game.day(), 2)
  assert.deepEqual(game.state.stars, [])
  assert.deepEqual(game.state.collection, [])
  perform(game, 'wish')
  assert.equal(game.state.total, visits.length + 1)
  assert.equal(stars.at(-1), 'wish')
})

test('Characters finish using the stairs before waving or dancing', (t) => {
  seed(t)
  for (const z of [3.9, 4.81])
    for (const type of ['wave', 'dance']) {
      const p = perform(party([0.1, z]), type)
      assert.ok(z < 4.55 ? p.z <= 3.185 : p.z >= 5.5)
    }
})

test('Agents take available spots at the fish and the tree', () => {
  for (const [type, positions] of [
    [
      'fish',
      [
        [5.86, 13.45],
        [6.09, 11.2],
        [7.91, 12.59],
      ],
    ],
    [
      'wish',
      [
        [14.32, 11.65],
        [12.47, 11.94],
        [11.54, 11.61],
      ],
    ],
  ]) {
    const game = party([0, 7], [-2, 10], [5, 14])
    for (const [i, p] of game.state.actors.entries()) {
      assert.ok(game.request(p.id, type, { x: positions[2][0], z: positions[2][1] }))
      assert.deepEqual([p.destination.x, p.destination.z], positions[i])
    }
    until(game, () => game.state.actors.every((p) => p.action === type))
  }
})

test('Friends meet, chat and gain friendship once', (t) => {
  seed(t)
  for (const z of [0.706, 7.23]) {
    const game = party([0.46, z], [-0.46, z])
    const [a, b] = game.state.actors
    assert.equal(game.request(a.id, 'talk', { partner: a.id }), false)
    assert.ok(game.request(a.id, 'talk', { partner: b.id }))
    until(game, () => a.action === 'talk' && b.action === 'talk' && a.speech > 0)
    assert.equal(a.partner, b.id)
    assert.equal(b.partner, a.id)
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.9)
    assert.ok(a.words)
    until(game, () => b.speech > 0)
    assert.ok(b.words)
    assert.notEqual(a.words, b.words)
    until(game, () => !a.partner && !b.partner)
    assert.equal(game.state.friends['chiara|muse'], 1)
    assert.equal(game.state.journal.filter((entry) => entry.type === 'heart').length, 1)
  }
})

test('Changing plans or leaving ends a conversation', () => {
  const game = party([0, 0.75], [2, 1])
  const [a, b] = game.state.actors
  assert.ok(game.request(a.id, 'talk', { partner: b.id }))
  game.request(b.id, 'wave')
  assert.equal(a.partner, null)
  assert.ok(game.request(a.id, 'talk', { partner: b.id }))
  game.state.profiles.pop()
  game.updateProfiles()
  assert.equal(a.partner, null)
  assert.equal(a.action, 'idle')
  assert.deepEqual(game.state.friends, {})
})

test('Letters accept raw or fenced JSON and reject unknown commands', () => {
  assert.deepEqual(readLetter('{"acao":"trabalhar"}'), { id: '', orders: ['work'] })
  const fenced = ['```json', '{"id":"  m01 ","acoes":["magia","conversar"]}', '```'].join('\n')
  assert.deepEqual(readLetter(fenced, 2), { id: 'm01', orders: ['magic', 'talk'] })
  assert.throws(() => readLetter(fenced, 1))
  for (const [acao, order] of Object.entries(commands)) {
    assert.deepEqual(readLetter(JSON.stringify({ acao }), 2).orders, [order])
  }
  for (const invalid of [
    'oi',
    '[]',
    '{}',
    'null',
    '{"acao":"constructor"}',
    '{"acao":"__proto__"}',
    '{"acoes":[]}',
    '{"acoes":"ler"}',
    '{"acoes":["ler",null]}',
    '{"acao":"brigar"}',
    JSON.stringify({ acoes: Array(9).fill('ler') }),
  ])
    assert.throws(() => readLetter(invalid, 2))
  assert.equal(readLetter(JSON.stringify({ acoes: Array(8).fill('ler') })).orders.length, 8)
})

test('Queued actions run in order and accept interruptions', (t) => {
  seed(t)
  const game = createGame(),
    p = game.who('chiara')
  const { orders } = readLetter('{"acoes":["trabalhar","colher","desejo","regar","acenar"]}')
  game.letter(p.id, orders)
  assert.equal(game.state.journal[0].type, 'mail')
  for (const type of orders) until(game, () => p.action === type, 52)
  assert.deepEqual(p.queue, [])
  assert.equal(orders.length, 5)
  game.letter(p.id, orders)
  game.request(p.id, 'idle')
  assert.deepEqual(p.queue, [])
  assert.equal(p.autonomy, true)
})

test('Ninety autonomous days keep paths, friendships and needs valid', (t) => {
  seed(t)
  const game = party([0, 7], [-2, 10], [5, 14])
  const seen = game.state.actors.map(() => new Set())
  const walks = [0, 0, 0],
    chats = [0, 0, 0]

  for (let i = 0; i < Math.ceil((90 * 1440) / 1.55 / 0.9); i++) {
    game.advance(0.9)
    for (const [j, p] of game.state.actors.entries()) {
      seen[j].add(p.action)
      assert.ok(Object.hasOwn(actions, p.action))
      assert.ok(walkable(p.x, p.z))
      assert.ok(Number.isFinite(p.angle))
      assert.ok(p.energy >= 0 && p.energy <= 100 && p.happy >= 0 && p.happy <= 100)
      if (p.partner) assert.equal(game.who(p.partner).partner, p.id)
      walks[j] = p.action === 'walk' ? walks[j] + 0.9 : 0
      chats[j] = p.action === 'talk' ? chats[j] + 0.9 : 0
      if (walks[j] > 45 || chats[j] > 45)
        assert.fail(`${p.id} got stuck in ${p.action} on day ${game.day()}`)
    }
  }
  assert.equal(game.day(), 91)
  assert.ok(game.state.journal.length <= 70)
  assert.ok(game.state.total > 90)
  for (const current of seen) assert.ok(current.size > 5 && current.has('talk'))
  assert.equal(Object.keys(game.state.friends).length, 3)
})
