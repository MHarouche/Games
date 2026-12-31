import test from 'node:test'
import assert from 'node:assert/strict'
import { chiara, createGame, readLetter, route, walkable } from '../src/simulation.js'
import { createCharacter } from '../src/characters.js'
const muse = { ...chiara, id: 'muse', name: 'Muse', species: 'elf' }
test('Codex activity sends Chiara to work until the turn ends', () => {
  const g = createGame({ actors: [{ id: 'chiara', x: -4.75, z: 26.72 }] })
  g.setWork(true)
  const p = g.who('chiara')
  assert.equal(g.duty, true)
  assert.equal(p.action, 'walk')
  g.advance(36)
  assert.equal(p.action, 'work')
  g.advance(44)
  assert.equal(p.action, 'work')
  g.setWork(false)
  assert.equal(p.action, 'idle')
  assert(!g.duty)
  g.advance(4)
  assert.notEqual(p.action, 'duel')
})
test('Manual actions can interrupt work', () => {
  const g = createGame()
  g.setWork(true)
  g.request('chiara', 'tea')
  g.advance(4)
  assert.equal(g.who('chiara').action, 'tea')
  assert(!g.duty)
})
test('Letters stay separate and cannot start fights', () => {
  const g = createGame({ profiles: [chiara, muse] })
  for (const recipient of ['muse', 'chiara']) {
    assert.throws(() => readLetter('{"actions":["duel"]}', 2))
    assert.throws(() => readLetter('{"acoes":["fight"]}', 2))
    assert.equal(g.request(recipient, 'duel'), false)
  }
  g.letter('muse', readLetter('{"actions":["wave","tea"]}').orders)
  g.letter('chiara', readLetter('{"acoes":["trabalhar"]}').orders)
  g.advance(2)
  assert.equal(g.who('muse').action, 'wave')
  assert.equal(g.who('chiara').action, 'work')
  assert(!g.duel)
})
test('The orchard bridge is accessible and healing is capped at 100', () => {
  assert(!walkable(0, 21))
  assert(walkable(-2.5, 21))
  assert(route({ x: 0, z: 0.75 }, { x: -4.75, z: 26.72 }).length > 1)
  const g = createGame()
  g.request('chiara', 'fruit')
  g.advance(10)
  assert.equal(g.who('chiara').action, 'fruit')
  assert.deepEqual(g.state.bag, [1, 1, 1])
  g.who('chiara').hp = 21
  assert(g.eat('chiara', 0))
  assert.equal(g.who('chiara').hp, 46)
  assert(g.eat('chiara', 1))
  assert.equal(g.who('chiara').hp, 81)
  assert(g.eat('chiara', 2))
  assert.equal(g.who('chiara').hp, 100)
  assert(!g.eat('chiara', 2))
})
test('Duels end safely and do not resume after loading', () => {
  for (const species of ['fairy', 'elf', 'sprite']) {
    const g = createGame({ profiles: [{ ...chiara, species }, muse] })
    assert(g.startDuel('chiara', 'muse'))
    g.advance(9)
    assert(g.power())
    g.advance(48)
    assert(g.duel.done)
    const loser = g.state.actors.find((p) => p.hp === 1)
    assert(loser)
    const reloaded = createGame(JSON.parse(JSON.stringify(g.state)))
    assert.equal(reloaded.duel, null)
    assert(reloaded.state.actors.every((p) => p.action === 'idle'))
    g.endDuel()
    g.advance(6)
    assert(loser.hp > 1)
    assert(g.startDuel('chiara', 'training'))
    const hp = g.who('chiara').hp
    g.endDuel()
    g.advance(80)
    assert(g.who('chiara').hp >= hp)
    assert.equal(g.state.actors.length, 2)
  }
})
test('Every character mesh has finite normals and positions', () => {
  for (const species of ['fairy', 'elf', 'sprite'])
    for (const style of ['waves', 'buns', 'braid', 'short']) {
      const model = createCharacter({ ...chiara, species, style })
      for (const action of ['work', 'walk', 'tea', 'duel'])
        model.userData.animate(3, action, 1, action === 'duel' ? { attack: { phase: 0.42 } } : null)
      model.updateMatrixWorld(true)
      model.traverse((m) => {
        assert(m.matrixWorld.elements.every(Number.isFinite))
        if (m.geometry)
          for (const a of ['normal', 'position'])
            assert(m.geometry.attributes[a].array.every(Number.isFinite))
      })
    }
})
