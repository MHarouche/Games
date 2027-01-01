import { escapeHTML as esc } from './icons.js'
import { isEnglish } from './language.js'
import { chamber, furnitureImage } from './chamber.js'
import { classes, combatStats, levelOf, xpGoal } from './realms.js'
import { expedition, dungeons, floors } from './adventure.js'
import { properties, collections, pieces, item, place, storePiece, footprint } from './decorating.js'

const say = (en, pt) => (isEnglish() ? en : pt)
const label = (pair) => say(...pair)
const button = (cmd, title, value = '', disabled = false, cls = 'secondary') =>
  '<button class="' +
  cls +
  '" data-room="' +
  cmd +
  '" data-value="' +
  value +
  '" ' +
  (disabled ? 'disabled' : '') +
  '>' +
  title +
  '</button>'
const progress = (n, max, name, color) =>
  '<div class="gauge" style="--fill:' +
  color +
  '"><i style="width:' +
  (100 * n) / max +
  '%"></i><span>' +
  name +
  ' ' +
  Math.ceil(n) +
  ' / ' +
  max +
  '</span></div>'
export function skillHint(species, i) {
  return label(
    {
      fairy: [
        ['Three seeking petals', 'Três pétalas teleguiadas'],
        ['Heal and shield for 3s', 'Cura e escudo por 3s'],
        ['Starfall in a wide circle', 'Chuva de estrelas em área'],
      ],
      elf: [
        ['Pierces a line of foes', 'Perfura inimigos em linha'],
        ['Interrupt and bind', 'Interrompe e enraíza'],
        ['Volley in a wide fan', 'Rajada em leque'],
      ],
      sprite: [
        ['Knock back nearby foes', 'Empurra inimigos próximos'],
        ['Heal and reflect for 5s', 'Cura e reflete por 5s'],
        ['Meteor stuns on impact', 'Meteoro atordoa no impacto'],
      ],
      vampire: [
        ['Steal life', 'Rouba vida'],
        ['Bind and bleed', 'Prende e causa sangramento'],
        ['Drain nearby foes', 'Drena inimigos próximos'],
      ],
    }[species][i],
  )
}
export function statsCard(profile) {
  const { atk, mag, dex } = combatStats(profile)
  return (
    '<div class="statCard"><b>' +
    esc(profile.name) +
    ' · Lv. ' +
    levelOf(profile) +
    '</b><small>' +
    say('Strength', 'Força') +
    ' ' +
    atk +
    '　' +
    say('Dexterity', 'Destreza') +
    ' ' +
    dex +
    '　' +
    say('Magic', 'Magia') +
    ' ' +
    mag +
    '</small>' +
    progress(profile.xp || 0, xpGoal(profile), 'XP', '#e1b157') +
    '</div>'
  )
}
export function dungeonMenu(profile, actor, listRow) {
  const realm = actor.realm,
    d = dungeons[realm]
  return (
    statsCard(profile) +
    '<p class="note">' +
    (realm === 'fairylimer'
      ? say('Magic is safe below the city. ', 'No subsolo, a magia está liberada. ')
      : '') +
    say(
      'Three waves. Defeat the boss and keep the loot from every monster, even if you retreat.',
      'Três ondas. Derrote o chefe e guarde o saque de cada monstro, mesmo se recuar.',
    ) +
    '</p>' +
    floors
      .map((n, i) =>
        listRow(
          'descend',
          i,
          say('Floor ', 'Andar ') +
            (i + 1) +
            ' · ' +
            label(
              [
                ['Dawn', 'Alvorada'],
                ['Twilight', 'Crepúsculo'],
                ['Midnight', 'Meia-noite'],
              ][i],
            ),
          say('Suggested level ', 'Nível sugerido ') + n + ' · ' + say(d[4], d[5]),
          '✦ ' + [36, 96, 180][i],
          actor.hp <= 1,
        ),
      )
      .join('') +
    '<p class="smallprint">' +
    (actor.hp <= 1
      ? say('Recover HP before entering.', 'Recupere HP antes de entrar.')
      : say(
          'WASD to dodge · click an enemy to pursue · 1–3 to cast',
          'WASD para desviar · clique no alvo para perseguir · 1–3 para conjurar',
        )) +
    '</p>'
  )
}
export const propertyName = (id) => label(properties[id])
export const dungeonName = (id) => label(dungeons[id])
export function housingMenu(state, realm, keybtn) {
  const price = properties[realm][2],
    owned = state.houses[realm]
  return (
    '<div class="statCard"><b>' +
    propertyName(realm) +
    '</b><small>' +
    (owned
      ? say('Furnished with ', 'Itens na casa ') + owned.length
      : say('Shared property · 8 × 6 tiles', 'Propriedade compartilhada · 8 × 6 espaços')) +
    '</small></div>' +
    '<p class="note">' +
    say(
      'Every character can visit. The furniture inventory is shared across all four properties.',
      'Todos os personagens podem visitar. Os móveis guardados ficam disponíveis nas quatro casas.',
    ) +
    '</p>' +
    '<div class="row">' +
    (owned
      ? keybtn('enterHouse', say('Enter & decorate', 'Entrar e decorar'), '', 'primary')
      : keybtn(
          'buyHouse',
          say('Buy for ', 'Comprar por ') + '✦ ' + price,
          '',
          'primary',
          price > state.coins ? 'disabled' : '',
        )) +
    keybtn('catalog', say('Furniture', 'Mobília'), '', 'secondary') +
    '</div>' +
    '<p class="smallprint">✦ ' +
    state.coins +
    ' · ' +
    say('Properties', 'Propriedades') +
    ' ' +
    Object.keys(state.houses).length +
    ' / 4</p>'
  )
}
export function catalog(state, set, renderer, keybtn) {
  return (
    '<div class="shopTabs collections">' +
    Object.keys(collections)
      .map((s) => keybtn('collection', label(collections[s]), s, set === s ? 'primary' : 'secondary'))
      .join('') +
    '</div><p class="note">' +
    say('Click to buy for your inventory.', 'Clique para comprar e guardar no inventário.') +
    '　✦ ' +
    state.coins +
    '</p><div class="showroom">' +
    Object.keys(pieces)
      .map((k) => {
        const id = set + '/' + k,
          { price } = item(id)
        return (
          '<button data-do="buyFurniture" data-value="' +
          id +
          '" ' +
          (price > state.coins ? 'disabled' : '') +
          '>' +
          furnitureImage(renderer, id) +
          '<b>' +
          label(pieces[k]) +
          '</b><small>✦ ' +
          price +
          '　× ' +
          (state.furniture[id] || 0) +
          '</small></button>'
        )
      })
      .join('') +
    '</div><footer>' +
    keybtn('housing', say('Property', 'Imóvel'), '', 'secondary') +
    '</footer>'
  )
}
const directions = (keys) => [
  Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft')),
  Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup')),
]
export function enterRoom({ renderer, profile, actor, state, save, exit, floor, keys }) {
  const home = floor == null,
    realm = actor.realm,
    room = state.houses[realm]
  const run = home ? null : expedition(state, profile, actor, floor, save)
  if (home ? !room : !run) return null
  const view = chamber(renderer, realm, profile, run)
  const layer = document.createElement('section')
  layer.id = 'interior'
  layer.className = home ? 'home' : 'dungeon'
  document.body.classList.add('inside')
  document.body.append(layer)
  const p = run?.p || { x: 0, z: 2.5, angle: 0.31 }
  const skills = classes[profile.species].skills
  const find = (s) => layer.querySelector(s)
  const title = home ? propertyName(realm) : dungeonName(realm)
  layer.innerHTML =
    '<div class="roomHead"><div class="chapter"><b>' +
    title +
    '</b><small></small></div>' +
    button('exit', '×　' + say('Leave', 'Sair')) +
    '</div><div class="floating"></div><div class="roomBody"></div><div class="roomTip"></div>'
  const body = find('.roomBody'),
    tip = find('.roomTip'),
    subtitle = find('.chapter small')
  let edit = null,
    t = 0,
    lastUpdate = -1,
    ended = false,
    paused = false,
    seated = false
  function inventory() {
    subtitle.textContent = '✦ ' + state.coins + '　·　' + room.length + ' ' + say('placed', 'na casa')
    const entries = Object.keys(state.furniture).filter((id) => state.furniture[id] > 0 && item(id))
    body.innerHTML =
      '<aside class="inventory"><h3>' +
      say('Furniture', 'Mobília') +
      '</h3>' +
      (edit
        ? '<div class="selectedItem">' +
          furnitureImage(renderer, edit.piece.id) +
          '<b>' +
          label(pieces[item(edit.piece.id).key]) +
          '</b></div>' +
          button('rotate', say('Rotate', 'Girar') + ' · R') +
          button('cancel', say('Cancel', 'Cancelar')) +
          (edit.index >= 0 ? button('store', say('Store', 'Guardar')) : '')
        : button('shop', say('Visit shop', 'Ver loja'), '', false, 'primary') +
          (!entries.length
            ? '<p>' +
              say(
                'Buy furniture or click a placed item to move it.',
                'Compre móveis ou clique numa peça da casa para mover.',
              ) +
              '</p>'
            : '') +
          entries
            .map((id) =>
              button(
                'place',
                furnitureImage(renderer, id) +
                  '<span>' +
                  label(pieces[item(id).key]) +
                  '<small>' +
                  label(collections[item(id).set]) +
                  ' ×' +
                  state.furniture[id] +
                  '</small></span>',
                id,
                false,
                'stockItem',
              ),
            )
            .join('')) +
      '</aside>'
    tip.textContent = edit
      ? say(
          'Click a green tile to place · R rotates · Esc cancels',
          'Clique numa posição verde para colocar · R gira · Esc cancela',
        )
      : say(
          'WASD to walk · Click furniture to move, rotate or sit',
          'WASD para andar · Clique na mobília para mover, girar ou sentar',
        )
    view.preview(room, edit)
  }
  function select(index) {
    const data = room[index]
    if (!data) return
    const key = item(data.id).key
    body.innerHTML =
      '<aside class="inventory"><h3>' +
      label(pieces[key]) +
      '</h3>' +
      (['bed', 'couch', 'chair'].includes(key)
        ? button('sit', say('Sit', 'Sentar'), index, false, 'primary')
        : '') +
      button('move', say('Move or rotate', 'Mover ou girar'), index) +
      button('putAway', say('Store', 'Guardar'), index) +
      button('cancel', say('Back', 'Voltar')) +
      '</aside>'
  }
  function refresh() {
    edit = null
    seated = false
    save()
    view.furnish(room)
    inventory()
  }
  function rotate() {
    if (!edit) return
    edit.piece.rot = (edit.piece.rot + 1) % 4
    view.preview(room, edit)
  }
  function battle() {
    body.innerHTML =
      '<div class="vitals"></div><div class="spellKeys">' +
      skills
        .map((sk, i) =>
          button(
            'spell',
            '<strong>' +
              (i + 1) +
              '</strong><span>' +
              say(sk[1], sk[0]) +
              '<small>' +
              sk[2] +
              ' SP · ' +
              sk[3] +
              's</small></span>',
            i,
            false,
            'skillKey',
          ),
        )
        .join('') +
      button('pause', 'Ⅱ') +
      '</div><div class="outcome" hidden></div>'
    body.querySelectorAll('.skillKey').forEach((el, i) => (el.title = skillHint(profile.species, i)))
    tip.textContent = say(
      'WASD to dodge · click a target · basic attacks are automatic',
      'WASD para desviar · clique no alvo · ataques básicos automáticos',
    )
  }
  function gauges() {
    const d = dungeons[realm]
    const target = run.targetEnemy()
    subtitle.textContent =
      say('Floor ', 'Andar ') +
      (floor + 1) +
      '　•　' +
      say('Wave ', 'Onda ') +
      run.wave +
      '/3　•　✦ ' +
      run.coins +
      '　+' +
      run.xp +
      ' XP'
    find('.vitals').innerHTML =
      '<b>' +
      esc(profile.name) +
      '　Lv. ' +
      levelOf(profile) +
      '</b>' +
      progress(p.hp, 100, 'HP', '#d74569') +
      progress(p.sp, 100, 'SP', '#4998bb') +
      progress(profile.xp || 0, xpGoal(profile), 'XP', '#bf8936') +
      (p.cast
        ? progress(Math.round(p.cast.phase * 100), 100, '✧', '#b085db')
        : run.guard > 0
          ? '<small>✧ ' + Math.ceil(run.guard) + 's</small>'
          : '')
    body.querySelectorAll('.skillKey').forEach((el, i) => {
      el.disabled = !!p.cast || p.sp < skills[i][2] || ended || paused
    })
    const labels = run.enemies.map((m) => {
      const [x, y] = view.project(m.x, m.boss ? 3.5 : 2.02, m.z)
      return (
        '<div class="monsterLabel ' +
        (m === target ? 'locked' : '') +
        '" style="left:' +
        x +
        'px;top:' +
        y +
        'px">' +
        (m.boss ? '♛ ' + say(d[4], d[5]) : say(d[2], d[3])) +
        '<i style="width:' +
        (100 * m.hp) / m.max +
        '%"></i></div>'
      )
    })
    for (const n of run.notices) {
      const [x, y] = view.project(n.x, 2.8 + (1.2 - n.ttl) * 1.61, n.z)
      labels.push(
        '<b style="left:' +
          x +
          'px;top:' +
          y +
          'px;color:' +
          n.color +
          ';opacity:' +
          Math.min(1, n.ttl * 2) +
          '">' +
          n.text +
          '</b>',
      )
    }
    find('.floating').innerHTML = labels.join('')
    if (!ended && run.status !== 'active') {
      ended = true
      const result = find('.outcome')
      result.hidden = false
      result.innerHTML =
        '<h2>' +
        (run.status === 'clear'
          ? say('Dungeon cleared', 'Vitória na dungeon')
          : say('Safe retreat', 'Retirada em segurança')) +
        '</h2>' +
        statsCard(profile) +
        '<p>+' +
        run.xp +
        ' XP　✦ +' +
        run.coins +
        '</p>' +
        button('exit', say('Return', 'Voltar')) +
        button('again', say('Choose floor', 'Escolher andar'), '', false, 'primary')
    }
  }
  if (home) {
    view.furnish(room)
    inventory()
  } else battle()
  function command(cmd, value) {
    if (cmd === 'exit' || cmd === 'again' || cmd === 'shop') {
      exit(cmd)
      return
    }
    if (!home) {
      if (cmd === 'spell' && !paused) run.spell(Number(value))
      if (cmd === 'pause' && !ended) {
        paused = !paused
        find('[data-room=pause]').textContent = paused ? '▶' : 'Ⅱ'
      }
      return
    }
    if (cmd === 'place' || cmd === 'move') {
      const index = cmd === 'move' ? Number(value) : -1
      edit = { index, piece: index < 0 ? { id: value, x: 3, z: 2, rot: 0 } : { ...room[index] } }
      inventory()
    } else if (cmd === 'sit') {
      const obj = room[value],
        { cx, cz } = footprint(obj)
      p.x = cx
      p.z = cz
      p.angle = (obj.rot * Math.PI) / 2
      seated = true
      inventory()
    } else if (cmd === 'rotate') rotate()
    else if (cmd === 'store' || cmd === 'putAway') {
      storePiece(state, realm, edit?.index ?? Number(value))
      refresh()
    } else if (cmd === 'cancel') {
      edit = null
      inventory()
    }
  }
  layer.onclick = (e) => {
    const b = e.target.closest('[data-room]')
    if (b) {
      command(b.dataset.room, b.dataset.value)
      return
    }
    if (e.target !== layer) return
    const hit = view.pick(e)
    if (home) {
      if (edit) {
        Object.assign(edit.piece, { x: hit.x, z: hit.z })
        if (place(state, realm, edit.piece, edit.index)) refresh()
        else {
          tip.textContent = say(
            'Choose a free space inside the room.',
            'Escolha um espaço livre dentro da casa.',
          )
          view.preview(room, edit)
        }
      } else if (hit.index != null) select(hit.index)
      else inventory()
    } else if (!paused && !ended) {
      const enemy = run.enemies.find(
        (m) => m.id === hit.id || Math.hypot(m.x - hit.x, m.z - hit.z) < 0.78,
      )
      run.target = enemy?.id
      run.destination = enemy ? null : hit
    }
  }
  layer.onpointermove = (e) => {
    if (edit && e.target === layer) {
      const { x, z } = view.pick(e)
      Object.assign(edit.piece, { x, z })
      view.preview(room, edit)
    }
  }
  function frame(dt) {
    if (paused || ended) {
      if (view.resized()) view.render(t, p, false, 'idle')
      return
    }
    t += dt
    const [x, z] = directions(keys)
    if (home) {
      if (x || z) {
        seated = false
        p.angle = Math.atan2(x, z) + 0.19
        const nx = Math.max(-5.9, Math.min(5.9, p.x + dt * 4.4 * Math.sin(p.angle)))
        const nz = Math.max(-4.25, Math.min(4.25, p.z + dt * 4.4 * Math.cos(p.angle)))
        const blocked = (x, z) =>
          room.some((piece) => {
            if (item(piece.id).key === 'rug') return false
            const a = footprint(piece)
            return (
              Math.abs(x - a.cx) < (a.right - a.x) * 0.79 && Math.abs(z - a.cz) < (a.bottom - a.z) * 0.79
            )
          })
        if (blocked(p.x, p.z)) {
          p.x = nx
          p.z = nz
        } else {
          if (!blocked(nx, p.z)) p.x = nx
          if (!blocked(p.x, nz)) p.z = nz
        }
      }
      view.render(t, p, x || z, seated ? 'sit' : 'idle')
    } else {
      run.update(dt, x, z)
      view.render(t, p, run.fighter.stride, 'duel')
      if (t - lastUpdate > 0.048 || run.status !== 'active') {
        gauges()
        lastUpdate = t
      }
    }
  }
  function key(k) {
    if (k === 'escape') command(edit ? 'cancel' : 'exit')
    if (k === 'r') rotate()
    if (!home && ['1', '2', '3'].includes(k)) command('spell', Number(k) - 1)
    if (!home && k === ' ') command('pause')
  }
  function destroy() {
    view.dispose()
    layer.remove()
    document.body.classList.remove('inside')
  }
  frame(0)
  return { frame, key, destroy }
}
