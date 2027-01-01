import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame, chiara, route, readLetter } from '../src/simulation.js'
import { booths, approach } from '../src/realms.js'
import { socialTypes, bonds } from '../src/social.js'
const team = () =>
  createGame({ profiles: [chiara, { ...chiara, id: 'muse', name: 'Muse', species: 'elf' }] })
function meet(game, type) {
  const [a, b] = game.state.actors
  assert(game.request(a.id, type, { partner: b.id }), type)
  const sample = new Set()
  let bite = false,
    cast = false
  for (let i = 0; i < 450 && a.partner; i++) {
    game.advance(0.1)
    if (a.speech) sample.add(a.words)
    if (b.speech) sample.add(b.words)
    bite ||= !!(a.snack && b.snack)
    cast ||= !!(a.cast || b.cast)
  }
  assert(!a.partner && !b.partner)
  assert(sample.size >= 4, type)
  assert(!game.duel)
  return { sample, bite, cast }
}
test('Each interaction has a complete exchange and respects the safe combat boundary', () => {
  for (const type of socialTypes) {
    const g = team(),
      { bite, cast } = meet(g, type)
    const [a, b] = g.state.actors
    assert.equal(g.state.friends['chiara|muse'], 1)
    assert.equal(a.hp, 100)
    assert.equal(b.hp, 100)
    if (type === 'gather') {
      assert(bite)
      assert.deepEqual(g.state.bag, [2, 2, 2])
    }
    if (type === 'perform') assert(cast)
  }
})
test('Relationships persist, repair a disagreement and remember dates', () => {
  let g = team()
  meet(g, 'argue')
  assert(bonds(g.state, ...g.state.actors).tension)
  g = createGame(JSON.parse(JSON.stringify(g.state)))
  const lines = meet(g, 'hug').sample
  assert(lines.has('I keep thinking about our argument.'))
  assert(!bonds(g.state, ...g.state.actors).tension)
  meet(g, 'date')
  meet(g, 'date')
  assert.equal(bonds(g.state, ...g.state.actors).dates, 2)
})
test('Sit, reserve, stand, change seats and use the clicked computer', () => {
  const g = team(),
    [a, b] = g.state.actors
  for (const s of g.seats(a)) {
    assert(g.request(a.id, 'sit', { seat: s.id }))
    assert(!g.request(b.id, 'sit', { seat: s.id }))
    // Keep the second actor from autonomously reserving the next chair during this check.
    b.until = 10
    g.advance(8)
    assert.equal(a.seat.id, s.id)
    assert(g.request(a.id, 'idle'))
    assert(!a.seat)
  }
  g.request(a.id, 'work', { seat: 'desk3' })
  g.advance(7)
  assert.equal(a.seat.id, 'desk3')
  assert.equal(a.action, 'work')
})
test('All merchants are accessible and have separated approaches', () => {
  const g = team()
  for (const booth of booths) {
    const [x, z] = booth
    assert(route(g.who('chiara'), approach(booth)).length)
    assert(g.request('chiara', 'go', approach(booth)))
    for (let step = 0; step < 300 && g.who('chiara').action === 'walk'; step++) g.advance(0.1)
    assert(Math.hypot(x - g.who('chiara').x, z - g.who('chiara').z) < 2.48)
  }
})
test('An agent eats at harvest and no letter can start a real fight', () => {
  const g = createGame(),
    p = g.who('chiara')
  p.hp = 11
  p.energy = 5
  g.request(p.id, 'fruit')
  for (let i = 0; i < 180 && !p.snack; i++) g.advance(0.1)
  assert(p.snack && p.hp > 35 && p.energy >= 10)
  assert.throws(() => readLetter('{"actions":["duel"]}', 2))
  assert.deepEqual(readLetter('{"actions":["hug","gather","perform","spar"]}', 2).orders, [
    'hug',
    'gather',
    'perform',
    'spar',
  ])
})
test('A social invitation in Fairylimer cannot trigger magic or play combat', () => {
  const g = team()
  for (const p of g.state.actors) g.travel(p.id, 'fairylimer')
  for (const type of ['perform', 'gather', 'spar', 'twirl'])
    assert(!g.request('chiara', type, { partner: 'muse' }))
  meet(g, 'life')
})
