import test from 'node:test'
import assert from 'node:assert/strict'
import { chiara, createGame, walkable } from '../src/simulation.js'
import { classes, realms, terminals, rewards, stock } from '../src/realms.js'
import { round } from '../src/arcade.js'
import { petModel, createCharacter } from '../src/characters.js'
const profiles = Array.from({ length: 6 }, (_, i) => ({
  ...chiara,
  id: i ? 'c' + i : 'chiara',
  name: 'A' + i,
}))
test('Four base desks expand to six and reassign after departure', () => {
  const g = createGame({ profiles })
  for (const p of g.state.actors) assert(g.request(p.id, 'work'))
  g.advance(8)
  g.state.actors.forEach((p, i) => {
    assert.equal(p.action, 'work')
    assert.deepEqual([p.x, p.z], terminals[i])
  })
  g.state.profiles.splice(2, 1)
  g.updateProfiles()
  g.advance(6)
  assert.equal(g.state.actors.length, 5)
  assert.equal(g.who('c5').x, terminals[4][0])
  g.travel('c5', 'shinoa')
  assert.equal(g.request('c5', 'talk', { partner: 'chiara' }), false)
  assert.equal(g.startDuel('c5', 'chiara'), false)
})
test('Travel is temporary and Fairylimer disables powers and magic items', () => {
  const g = createGame({ profiles: [{ ...chiara, home: 'krypta' }], coins: 500, bag: [1, 2, 0] })
  const p = g.who('chiara')
  assert.equal(p.realm, 'krypta')
  assert(g.travel(p.id, 'fairylimer'))
  assert(!g.fly(p.id))
  assert(!g.startDuel(p.id, 'training'))
  assert(!g.spell(p.id, 0))
  assert(!g.request(p.id, 'magic'))
  assert(!g.buy(p.id, 'haste'))
  p.hp = 56
  assert(!g.eat(p.id, 1))
  g.letter(p.id, ['magic', 'fruit', 'work'])
  assert.deepEqual(p.queue, ['work'])
  g.advance(6)
  assert.equal(p.action, 'work')
  for (let i = 0; i < 100; i++) {
    g.advance(1)
    assert(['work', 'idle', 'wave', 'walk'].includes(p.action))
  }
  const next = createGame(JSON.parse(JSON.stringify(g.state)))
  assert.equal(next.who(p.id).realm, 'krypta')
  assert(next.who(p.id).z < 3)
})
test('Flying crosses rivers and landing keeps a safe path', () => {
  const g = createGame(),
    p = g.who('chiara')
  Object.assign(p, { x: 5.66, z: 9.44 })
  g.fly(p.id)
  g.advance(0.5)
  for (let i = 0; i < 3; i++) g.drive(p.id, 1, 0, 0.08)
  assert(!walkable(p.x, p.z))
  g.request(p.id, 'idle')
  assert(walkable(p.x, p.z))
  g.fly(p.id)
  g.advance(0.5)
  for (let i = 0; i < 7; i++) g.drive(p.id, 1, 0, 0.08)
  assert(p.x >= 11)
  g.request(p.id, 'idle')
  assert(walkable(p.x, p.z))
})
test('Fountains restore health and SP and spells respect cost and cast time', () => {
  for (const realm of realms.slice(0, 3)) {
    const g = createGame(),
      p = g.who('chiara')
    g.travel(p.id, realm)
    p.hp = p.sp = 1
    assert(!g.spell(p.id, 0))
    assert(g.request(p.id, 'magic'))
    g.advance(14)
    assert.equal(p.hp, 100)
    assert.equal(p.sp, 100)
  }
  for (const [species, c] of Object.entries(classes)) {
    assert.equal(c.skills.length, 3)
    for (const [i, sk] of c.skills.entries()) {
      const g = createGame({ profiles: [{ ...chiara, species }] }),
        p = g.who('chiara')
      assert(g.spell(p.id, i))
      assert.equal(p.sp, 100 - sk[2])
      assert(p.cast.time > 0 && p.cast.time < 4)
      assert(!g.spell(p.id, 0))
      g.advance(sk[3] + 0.1)
      assert(!p.cast && p.burst > 0)
      assert.equal(p.hp, 100)
    }
  }
})
test('Mobile duels support ranged and melee combat without fatalities', () => {
  for (const species of Object.keys(classes)) {
    const g = createGame({ profiles: [{ ...chiara, species }] }),
      p = g.who('chiara')
    assert(g.startDuel(p.id, 'training'))
    const start = p.x
    g.drive(p.id, 1, 0, 0.09)
    assert(p.x > start)
    const f = g.duel.fighters[0]
    for (let i = 0; i < 200 && !f.attack; i++) g.advance(0.04)
    assert.equal(f.attack?.physical, species === 'sprite')
    assert(g.power(1))
    g.advance(2.1)
    assert(p.sp < 100)
    g.advance(60)
    assert(g.duel.done)
    assert(g.duel.fighters.every((f) => f.p.hp >= 1))
    g.endDuel()
    assert(!p.cast && !p.fighting)
  }
})
test('Inventory, buffs, 3D models and progression', () => {
  const g = createGame({ coins: 500 }),
    p = g.who('chiara')
  assert(!g.buy(p.id, 'elf'))
  assert(g.buy(p.id, 'fairy'))
  assert.equal(g.state.coins, 440)
  assert(g.buy(p.id, 'samara'))
  assert.equal(g.state.coins, 345)
  assert(g.buy(p.id, 'samara'))
  assert.equal(g.state.coins, 345)
  assert(!g.profile(p.id).pet)
  assert(g.buy(p.id, 'might'))
  assert.equal(p.duration, 180)
  g.advance(181)
  assert.equal(p.duration, 0)
  const models = stock.filter((r) => r[4] === 'pet').map((r) => petModel(r[0]))
  for (const human of [false, true])
    models.push(createCharacter({ ...chiara, human, species: 'vampire' }))
  for (const m of models)
    m.traverse((o) => {
      if (o.geometry) assert(o.geometry.attributes.position.array.every(Number.isFinite))
    })
})
test('Quests pay once and victories pay by difficulty', () => {
  const g = createGame()
  for (let j = 0; j < 2; j++)
    for (const action of ['harvest', 'fruit', 'picnic']) {
      g.request('chiara', action)
      g.advance(10)
    }
  assert.equal(g.state.coins, 20)
  for (const realm of realms)
    for (const [l, coins] of rewards.entries()) {
      assert.equal(g.award(realm, l, true), coins)
      assert.equal(g.award(realm, l, false), 2)
    }
  const saved = createGame(JSON.parse(JSON.stringify(g.state)))
  assert.equal(saved.state.coins, 20 + 4 * (15 + 35 + 100 + 6))
  assert.deepEqual(saved.state.wins, { dardalo: 3, shinoa: 3, krypta: 3, fairylimer: 3 })
})
for (const level of [0, 1, 2])
  test('Every arcade game can be won or lost at difficulty ' + (level + 1), () => {
    for (const realm of realms)
      for (const victory of [false, true]) {
        const m = round(realm, level, () => 0.44),
          a = m.a
        m.move('start')
        for (let j = 0; j < 1600 && a.won === null; j++) {
          if (realm === 'dardalo') m.move(!victory ? '2' : a.threat >= 13 ? '2' : a.charge ? '3' : '1')
          if (realm === 'krypta' && victory && a.gems >= 3)
            m.move('2341514326'[a.towers.reduce((n, o) => n + o.level, 0)])
          if (realm === 'shinoa' && victory) {
            const next = a.rocks.find((v) => !v.passed)
            if (next && next.y > 60 && [next.lane, next.second].includes(a.x))
              m.move(
                a.x > [0, 1, 2].find((x) => ![next.lane, next.second].includes(x)) ? 'left' : 'right',
              )
          }
          if (
            realm === 'fairylimer' &&
            victory &&
            !a.cars.some((car) => car.y === a.y - 1 && Math.abs(car.x - 370) < 66)
          )
            m.move('up')
          m.step(0.05)
        }
        assert.equal(a.won, victory, realm + ' ' + level + ' ' + victory)
        const hp = a.hp
        m.move('up')
        m.step(4)
        assert.equal(a.hp, hp)
      }
  })
