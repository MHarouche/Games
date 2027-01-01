import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame, chiara } from '../src/simulation.js'
import { combatStats, levelOf, spellPower, xpGoal, classes } from '../src/realms.js'
import { expedition, dungeons, experience } from '../src/adventure.js'
import {
  purchaseHouse,
  buyPiece,
  place,
  storePiece,
  collections,
  pieces,
  properties,
  item,
} from '../src/decorating.js'

test('Every class grows independently and keeps progress across launches', () => {
  for (const species of Object.keys(classes)) {
    const state = createGame({ profiles: [{ ...chiara, species }] }).state,
      p = state.profiles[0]
    const base = combatStats(p)
    assert.equal(experience(p, xpGoal(p) + 4), 1)
    assert.equal(p.xp, 4)
    assert.equal(experience(p, xpGoal(p)), 1)
    const hero = createGame(JSON.parse(JSON.stringify(state))).state.profiles[0]
    assert.equal(levelOf(hero), 3)
    assert.equal(hero.xp, 4)
    for (const stat of ['mag', 'atk', 'dex']) assert.ok(combatStats(hero)[stat] > base[stat])
    for (const i of [0, 1, 2]) assert.equal(spellPower(hero, i), base.skills[i][4] + 6)
  }
  assert.equal(levelOf(chiara), 1)
})
test('All twelve floors pay once per defeated enemy and restoration never duplicates loot', () => {
  for (const realm of Object.keys(dungeons))
    for (const floor of [0, 1, 2]) {
      const state = createGame().state
      const hero = state.profiles[0],
        actor = state.actors[0]
      actor.realm = realm
      hero.level = 65
      const r = expedition(state, hero, actor, floor)
      assert.equal(r.spell(2), true)
      assert.equal(r.spell(0), false)
      for (let i = 0; i < 2000 && r.status === 'active'; i++) {
        if (r.targetEnemy()) r.target = r.targetEnemy().id
        r.update(0.05)
      }
      assert.equal(r.status, 'clear')
      assert.equal(r.wave, 3)
      assert.equal(r.kills, 6 + 3 * floor)
      assert.equal(r.xp, (32 + 10 * (r.kills - 1)) * (floor + 1))
      r.update(1)
      assert.equal(state.coins, [36, 96, 180][floor])
      assert.equal(actor.realm, realm)
      assert.equal(createGame(state).state.coins, state.coins)
    }
})
test('Failure leaves a living character and previously earned rewards', () => {
  const state = createGame().state,
    a = state.actors[0],
    p = state.profiles[0]
  const r = expedition(state, p, a, 2)
  r.enemies[0].hp = 1
  r.enemies[0].x = r.p.x
  r.enemies[0].z = r.p.z
  for (let i = 0; i < 2000 && r.status === 'active'; i++) r.update(0.05)
  assert.equal(r.status, 'retreat')
  assert.equal(a.hp, 1)
  assert.ok(r.coins > 0)
  assert.equal(expedition(state, p, a, 0), null)
  assert.equal(r.spell(0), false)
})
test('Dungeon spells have separate targeting, recovery, control and resource costs', () => {
  for (const species of Object.keys(classes))
    for (let i = 0; i < 3; i++) {
      const state = createGame().state,
        p = state.profiles[0],
        a = state.actors[0]
      p.species = species
      a.hp = 44
      const r = expedition(state, p, a, 0)
      r.enemies.forEach((m, j) => {
        m.z = 2 - j
        m.x = 0
        m.hp = m.max = 1000
        m.wait = 10
      })
      r.target = r.enemies[0].id
      assert.ok(r.spell(i))
      assert.equal(r.p.sp, 100 - classes[species].skills[i][2])
      assert.ok(r.p.cast.time < 4)
      for (let n = 0; n < 75 && r.p.cast; n++) r.update(0.04)
      assert.equal(r.p.cast, null)
      if (i === 1 && ['sprite', 'fairy'].includes(species)) {
        assert.ok(a.hp > 44)
        assert.ok(r.guard > 0)
      } else assert.ok(r.enemies[0].hp < 1000)
      if (i === 0 && species === 'elf') assert.ok(r.enemies[1].hp < 1000)
      if (i === 1 && species === 'vampire') assert.ok(r.enemies[0].bleed > 0)
    }
})
test('Shared catalog, rotated footprints, layered rugs, storage and separate homes', () => {
  const state = createGame({ coins: 0 }).state
  assert.equal(purchaseHouse(state, 'dardalo'), false)
  assert.equal(buyPiece(state, 'polar/bed'), false)
  state.coins = 9999
  for (const set of Object.keys(collections))
    for (const piece of Object.keys(pieces)) {
      const id = set + '/' + piece,
        before = state.coins
      assert.ok(buyPiece(state, id))
      assert.equal(before - state.coins, item(id).price)
    }
  for (const realm of Object.keys(properties)) {
    assert.ok(purchaseHouse(state, realm))
    assert.equal(purchaseHouse(state, realm), false)
  }
  const p = { id: 'polar/couch', x: 7, z: 4, rot: 0 }
  assert.equal(place(state, 'dardalo', p), false)
  p.rot = 1
  assert.ok(place(state, 'dardalo', p))
  assert.equal(place(state, 'shinoa', p), false)
  assert.equal(place(state, 'dardalo', { ...p, id: 'sage/lamp' }), false)
  assert.ok(place(state, 'dardalo', { ...p, id: 'sage/rug', x: 6 }))
  assert.ok(place(state, 'dardalo', { ...p, x: 2 }, 0))
  assert.ok(storePiece(state, 'dardalo', 0))
  assert.ok(place(state, 'shinoa', p))
  const restored = createGame(JSON.parse(JSON.stringify(state))).state
  assert.deepEqual(restored.houses, state.houses)
  assert.deepEqual(restored.furniture, state.furniture)
  assert.equal(restored.furniture[p.id], 0)
})
test('Local battles require a clear path, preserve positions and stop at 1 HP', () => {
  const game = createGame({ profiles: [chiara, { ...chiara, id: 'rival', name: 'Rival' }] })
  const [p, q] = game.state.actors
  p.realm = q.realm = 'fairylimer'
  assert.ok(!game.startDuel(p.id, q.id, true))
  p.realm = q.realm = 'dardalo'
  p.x = 0
  p.z = 0
  q.x = 1
  q.z = 0
  assert.ok(game.startDuel(p.id, q.id, true))
  assert.equal(p.z, 0)
  assert.equal(q.x, 1)
  game.advance(100)
  assert.ok(game.duel.done)
  assert.equal(Math.min(p.hp, q.hp), 1)
  game.endDuel()
  assert.equal(game.duel, null)
})
