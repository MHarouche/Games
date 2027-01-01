import {
  enterRoom,
  dungeonMenu,
  dungeonName,
  housingMenu,
  catalog,
  statsCard,
  skillHint,
} from './adventure-ui.js'
import { purchaseHouse, buyPiece, collections } from './decorating.js'
import { levelOf, spellPower } from './realms.js'
import { instructionsPT, pt } from './locales/pt-BR.js'
import { socialTypes, phrase, names, bonds, canSocialize } from './social.js'
import {
  classes,
  booths,
  approach,
  realms,
  worlds,
  stock,
  civil,
  allowed as permitted,
  rewards,
} from './realms.js'
import { vendor } from './landscapes.js'
import { round, rules, drawArcade } from './arcade.js'
import { createScene } from './scene.js'
import { atlas } from './atlas.js'
import { language, isEnglish, localize, tr } from './language.js'
import { englishCommands, fruits } from './simulation.js'
import {
  actions,
  activities,
  caption,
  chiara,
  commands,
  createGame,
  flowers,
  ground,
  kinds,
  landmarks,
  nextId,
  outdoors,
  places,
  readLetter,
  timeText,
} from './simulation.js'
import { icon as I, drawing as D, escapeHTML as esc } from './icons.js'

const $ = (s) => document.querySelector(s)
const canvas = $('#world'),
  hud = $('#hud'),
  markers = $('#markers'),
  modal = $('#dialog'),
  tip = $('#tip'),
  audio = $('#ambience')
const host = window.chrome?.webview
const send = (message) => host?.postMessage(message)
const link = 'https://chatgpt.com/'
let saved = {},
  key = 'elfenoffice.v1',
  t = 0,
  last = performance.now(),
  lastSave = 0,
  lastPoll = 0,
  pausedForDialog = false,
  hidden = false,
  toastTimer,
  letterPath = '',
  folderError = '',
  clockDirty = true
try {
  saved = JSON.parse(localStorage.getItem(key)) || {}
} catch {}
// First launch of a legacy save also starts each agent at their home.
for (const actor of saved.state?.actors || []) actor.realm ??= 'dardalo'
const opts = {
  speed: 1,
  sound: false,
  labels: true,
  post: false,
  musePost: false,
  grokPost: true,
  claudePost: true,
  workSync: true,
  lang: 'en',
  ...saved.settings,
}
const L = (pt, en) => (isEnglish() ? en : pt)
const translate = (key) => (isEnglish() ? key : pt(key))
let mailboxId = 'chiara',
  syncMode = 'window'
const muse = {
  ...chiara,
  id: 'muse',
  name: 'Muse',
  species: 'elf',
  style: 'waves',
  hair: '#50283f',
  outfit: '#278e93',
  accessory: 'leaf',
}
const gear = {
  vampire: [pt('Ruby scythe'), 'Ruby scythe', pt('Blood moon'), 'Blood moon'],
  fairy: [pt('Dawn Staff'), 'Dawn Staff', pt('Shooting star'), 'Shooting star'],
  elf: [pt('Jade Bow'), 'Jade Bow', pt('Moon arrow'), 'Moon arrow'],
  sprite: [pt('Sun Hammer'), 'Sun Hammer', pt('Meteor'), 'Meteor'],
}
function applyLanguage() {
  language(opts.lang)
  send(isEnglish() ? 'lang-en' : 'lang-pt')
  if ($('#start span'))
    $('#start span').textContent = isEnglish() ? 'Lighting the lanterns…' : pt('Lighting the lanterns…')
}
applyLanguage()
const choose = (a) => a[Math.floor(Math.random() * a.length)]
const portraits = new Map(),
  keys = new Set()
let interior = null,
  collection = 'blossom'
let scene,
  facade = '',
  drag,
  shown = '',
  draft,
  turn = 0,
  cameraDirty = true
function toast(message) {
  clearTimeout(toastTimer)
  $('#toast').textContent = tr(message)
  $('#toast').classList.add('show')
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 3000)
}
const game = createGame(saved.state, {
  quest: (id) => {
    if (!hidden) toast(translate('Quest complete! ') + worlds[id].name + ' · +20 ✦')
  },
  discovery: () => {
    if (!hidden)
      toast(
        state.stars.length === landmarks.length
          ? pt('You explored the whole forest today!')
          : translate('A star for your journal! ') + state.stars.length + '/' + landmarks.length,
      )
  },
  fruit: (id) => {
    if (!hidden && id === state.focus)
      setTimeout(() => toast(phrase('One bite now, three fruits for later!')), 420)
  },
  flower: () => {
    if (!hidden && state.collection.length === 6) toast(pt("Today's bouquet is complete!"))
  },
})
const state = game.state,
  focused = () => game.who(state.focus),
  current = () => game.profile(state.focus)
const mailboxes = {
  chiara: {
    label: 'Chiara',
    opt: 'post',
    cache: 'lastLetter',
    request: 'read-letter',
    prefix: 'letter:',
    service: 'ChatGPT',
    aliases: ['chiara'],
  },
  muse: {
    label: 'Musa',
    opt: 'musePost',
    cache: 'lastMuseLetter',
    request: 'read-muse',
    prefix: 'muse:',
    service: 'MuseAI',
    aliases: ['muse', 'musa'],
  },
  grok: {
    label: 'Grokka',
    opt: 'grokPost',
    cache: 'lastGrokLetter',
    request: 'read-grok',
    prefix: 'grok:',
    service: 'Grok',
    aliases: ['grok', 'grokka'],
  },
  claude: {
    label: 'Claudine',
    opt: 'claudePost',
    cache: 'lastClaudeLetter',
    request: 'read-claude',
    prefix: 'claude:',
    service: 'Claude',
    aliases: ['claude', 'claudine'],
  },
}
const mailboxProfile = (id) =>
  game.profile(id) ||
  state.profiles.find((p) => mailboxes[id]?.aliases.includes(p.name.trim().toLowerCase()))
const mailboxActor = (id) => game.who(mailboxProfile(id)?.id)
const mailboxName = (id) => mailboxProfile(id)?.name || mailboxes[id].label
const mailboxPath = (id) => letterPath.replace('commands-chiara', 'commands-' + id)
const focusMailbox = () =>
  Object.keys(mailboxes).find((id) => mailboxProfile(id)?.id === state.focus) || 'chiara'
function save() {
  lastSave = performance.now()
  try {
    localStorage.setItem(key, JSON.stringify({ state, settings: opts }))
  } catch {
    toast(pt('Unable to save your progress on this device.'))
  }
}
function syncAudio() {
  audio.volume = 0.46
  if (opts.sound && !hidden && !document.hidden) audio.play().catch(() => {})
  else audio.pause()
  const btn = $('[data-do="sound"]')
  if (btn) {
    btn.innerHTML = I(opts.sound ? 'speaker' : 'mute', 22)
    const text = tr(opts.sound ? pt('Mute forest sounds') : pt('Play forest sounds'))
    btn.title = text
    btn.setAttribute('aria-label', text)
  }
}
function receive(raw, fromFile = false, recipient = mailboxId) {
  try {
    const cache = mailboxes[recipient].cache,
      target = mailboxProfile(recipient)?.id
    const { id, orders } = readLetter(raw, state.profiles.length)
    if (!target || !game.who(target)) return
    if (fromFile && (!id || state[cache] === id)) {
      if (!id) folderError = pt('The letter needs an ID.')
      return
    }
    if (id) state[cache] = id
    game.letter(target, orders)
    if (!game.duel && !fromFile) state.focus = target
    folderError = ''
    if (!fromFile) opts.speed = opts.speed || 1
    if (!fromFile) close()
    save()
    roster()
    clockDirty = true
    toast(translate('Letter received by ') + mailboxName(recipient) + '!')
  } catch (e) {
    if (fromFile) folderError = e.message
    else if ($('.error')) $('.error').textContent = tr(e.message)
  }
}
function tick(now) {
  const dt = Math.max(0, Math.min((now - last) / 1000, 60))
  last = now
  if (interior) {
    if (hidden || now - lastSave > 4500) save()
    return dt
  }
  if ((!pausedForDialog || (hidden && !arcade)) && opts.speed > 0 && !(game.duel && hidden)) {
    const sim = dt * opts.speed
    t += sim
    game.advance(sim)
  }
  if (hidden || now - lastSave > 4500) save()
  if (host && !game.duel && now - lastPoll > 3950) {
    lastPoll = now
    if (opts.post) send('read-letter')
    if (opts.musePost && mailboxActor('muse')) send('read-muse')
    if (opts.grokPost && mailboxActor('grok')) send('read-grok')
    if (opts.claudePost && mailboxActor('claude')) send('read-claude')
  }
  return dt
}
function setHidden(value) {
  if (hidden === value) return
  tick(performance.now())
  hidden = value
  keys.clear()
  if (value) save()
  else {
    scene?.resize()
    clockDirty = true
  }
  syncAudio()
}
host?.addEventListener('message', (e) => {
  if (e.data === 'hide') setHidden(true)
  else if (e.data === 'show') setHidden(false)
  else if (e.data === 'pulse') {
    if (hidden) {
      tick(performance.now())
      send('alive')
    }
  } else if (typeof e.data === 'string' && e.data.startsWith('filepath:')) letterPath = e.data.slice(9)
  else if (opts.post && typeof e.data === 'string' && e.data.startsWith('letter:'))
    receive(e.data.slice(7), true, 'chiara')
  else if (opts.musePost && typeof e.data === 'string' && e.data.startsWith('muse:'))
    receive(e.data.slice(5), true, 'muse')
  else if (opts.grokPost && typeof e.data === 'string' && e.data.startsWith('grok:'))
    receive(e.data.slice(5), true, 'grok')
  else if (opts.claudePost && typeof e.data === 'string' && e.data.startsWith('claude:'))
    receive(e.data.slice(7), true, 'claude')
  else if (opts.workSync && /^(turn|window):(yes|no)$/.test(e.data)) {
    syncMode = e.data.split(':')[0]
    game.setWork(e.data.endsWith('yes'))
    clockDirty = true
  }
})
send('filepath')
send(opts.workSync ? 'sync-on' : 'sync-off')
const button = (cmd, label, content, cls = '', extra = '') =>
  `<button type="button" data-do="${cmd}" aria-label="${esc(label)}" title="${esc(label)}" class="${cls}" ${extra}>${content}</button>`
const orb = (cmd, label, symbol) => button(cmd, label, I(symbol, 22), 'orb')
const here = () => focused().realm
const world = () => worlds[here()]
const lang = (pair) => pair[isEnglish() ? 1 : 0]
const dressed = (p) => ({ ...p, human: civil(game.who(p.id)?.realm) })
function syncPeople(extra = []) {
  scene.sync([...state.profiles.map(dressed), ...extra])
}
function landmarkName(type, fallback) {
  if (type === 'office') return lang(world().title)
  if (type === 'woods') return lang(world().biome)
  if (type === 'magic') return translate('Healing fountain')
  if (type === 'housing' || type === 'dungeon') return translate('Enter')
  if (here() === 'dardalo') return tr(fallback)
  if (type === 'harvest') return here() === 'shinoa' ? translate('Ice geodes') : translate('Opal mine')
  if (type === 'fish') return here() === 'shinoa' ? translate('Ice bridge') : translate('Lava bridge')
  if (type === 'wish') return translate('Wishing crystal')
  return tr(fallback)
}
function actionTitle(type) {
  if (type === 'dungeon') return dungeonName(here())
  if (type === 'housing') return L('Casa', 'Home')
  if (type === 'sit' || type === 'spin') return phrase(actions[type][0])
  if (type === 'magic') return translate('Restore HP and SP')
  if (here() !== 'dardalo' && type === 'harvest') return translate('Gather crystals')
  if (here() !== 'dardalo' && type === 'fish')
    return here() === 'shinoa' ? translate('Explore the ice') : translate('Watch the lava')
  return tr(actions[type]?.[0] || '')
}
const skillName = (p, i) => lang(classes[p.species].skills[i])
const keybtn = (cmd, title, v, cls = 'act', attr = '') =>
  button(cmd, title, title, cls, 'data-value="' + v + '" ' + attr)
const listRow = (cmd, v, title, detail, end = '', disabled = false, preview = '') =>
  button(
    cmd,
    title,
    preview + '<span>' + title + '<small>' + detail + '</small></span>' + end,
    'location',
    'data-value="' + v + '" ' + (disabled ? 'disabled' : ''),
  )
function skills() {
  const p = current(),
    a = focused(),
    stats = classes[p.species]
  const grades = [translate('Low'), translate('Medium'), translate('High')]
  panel(
    'skills',
    translate('Grimoire'),
    statsCard(p) +
      '<div class="friend"><img src="' +
      face(p) +
      '"><span>' +
      esc(p.name) +
      ' · ' +
      tr(kinds[p.species]) +
      '<small>' +
      Math.floor(a.sp) +
      ' SP · ' +
      equipment(p) +
      '</small></span></div>' +
      '<p class="note">' +
      translate('Physical') +
      ' · ' +
      grades[stats.atk < 9 ? 0 : stats.atk > 12 ? 2 : 1] +
      '<br>' +
      translate('Magic') +
      ' · ' +
      grades[stats.mag > 12 ? 2 : 1] +
      '<br>' +
      translate('Dexterity') +
      ' · ' +
      grades[stats.dex - 1] +
      (stats.dex === 3 ? translate(' · 23% double strike') : '') +
      '</p>' +
      stats.skills
        .map((sk, i) =>
          listRow(
            'cast',
            i,
            i + 1 + ' · ' + lang(sk),
            skillHint(p.species, i) +
              ' · ' +
              spellPower(p, i) +
              (sk[5] === 'heal' ? ' HP' : translate(' damage')) +
              ' · ' +
              sk[3] +
              ' s',
            sk[2] + ' SP',
            a.sp < sk[2] || a.cast,
          ),
        )
        .join('') +
      '<p class="smallprint">' +
      translate('Use 1, 2 or 3 to cast. Outside a duel only the effects appear.') +
      '</p>',
    'book',
  )
}
function cast(i) {
  if (!game.spell(state.focus, i)) {
    toast(translate('Wait for casting to finish or recover SP.'))
    return
  }
  close()
  opts.speed = 1
  save()
}
function portal(id) {
  if (!game.travel(state.focus, id)) return
  scene.reset()
  syncPeople()
  roster()
  close()
  save()
  toast(lang(world().title))
}
function portals() {
  return (
    '<div class="portals">' +
    realms
      .map((id) =>
        button(
          'portal',
          lang(worlds[id].title),
          '<i style="--gem:' + worlds[id].tint + '"></i><span>' + worlds[id].name + '</span>',
          here() === id ? 'here' : '',
          'data-value="' + id + '" ' + (here() === id ? 'disabled' : ''),
        ),
      )
      .join('') +
    '</div>'
  )
}
function questPanel() {
  const tasks = world().tasks,
    done = state.quests[here()] || []
  const label = (type) =>
    type === 'win'
      ? translate('Win a round')
      : type === 'woods'
        ? translate('Head to the avenue')
        : type === 'cast'
          ? L(pt('Cast a spell for the quest'), 'Cast a spell')
          : actionTitle(type)
  panel(
    'quests',
    lang(world().quest),
    '<div class="friend"><img src="' +
      face(vendor(here())) +
      '"><span>' +
      world().npc +
      '<small>' +
      world().name +
      ' · ' +
      done.length +
      ' / 3</small></span></div>' +
      '<p>' +
      translate('Complete the three tasks together to earn 20 coins.') +
      '</p>' +
      tasks
        .map((type) =>
          listRow(
            type === 'cast' ? 'skills' : type === 'win' ? 'arcade' : 'act',
            type,
            label(type),
            world().name,
            done.includes(type) ? I('check') : I('right'),
            done.includes(type),
          ),
        )
        .join('') +
      (done.length === 3
        ? '<p class="note">' + translate('Quest complete · 20 coins received') + '</p>'
        : '') +
      button('shop', translate('Shop'), I('star') + translate('Visit shop'), 'primary wide'),
    'book',
  )
}
let shopTab = 'pet'
function shop() {
  const p = current(),
    a = focused()
  const categories = {
    pet: translate('Pets'),
    look: translate('Looks'),
    gear: translate('Gear'),
    buff: translate('Potions'),
  }
  const description = {
    pet: translate('Follows you in the magic realms'),
    look: translate('Accessory for magical realms'),
    gear: translate('Damage +15%'),
    buff: translate('Immediate effect for 3 min'),
  }
  const selected = stock.filter((row) => row[4] === shopTab)
  panel(
    'shop',
    translate('Shop · ') + world().npc,
    '<div class="friend"><img src="' +
      face(vendor(here())) +
      '"><span>' +
      esc(p.name) +
      '<small>' +
      world().name +
      (a.duration > 0
        ? ' · ' +
          stock.find((r) => r[0] === a.buff)[isEnglish() ? 2 : 1] +
          ' ' +
          Math.ceil(a.duration) +
          ' s'
        : '') +
      '</small></span><b class="coins">✦ ' +
      state.coins +
      '</b></div>' +
      keybtn('catalog', L('Móveis e decoração', 'Furniture & decor'), '', 'secondary wide') +
      '<div class="shopTabs">' +
      Object.entries(categories)
        .map(([k, n]) => keybtn('shelf', n, k, shopTab === k ? 'primary' : 'secondary'))
        .join('') +
      '</div>' +
      selected
        .map(([id, ptName, en, price, slot]) => {
          const owned = state.owned.includes(id),
            on = p[slot] === id,
            wrong = slot === 'gear' && id !== p.species
          const detail =
            slot === 'buff'
              ? (id === 'haste' ? translate('Speed +32%') : translate('Damage +30%')) + ' · 180 s'
              : slot === 'gear'
                ? tr(kinds[id]) + ' · ' + description.gear
                : description[slot]
          const preview =
            slot === 'pet'
              ? '<img class="petPreview" src="' + face({ id: 'pet-' + id, previewPet: id }) + '" alt="">'
              : ''
          return listRow(
            'buy',
            id,
            L(ptName, en),
            detail,
            owned ? (on ? translate('Remove') : translate('Use')) : '✦ ' + price,
            wrong || (!owned && state.coins < price) || (slot === 'buff' && civil(here())),
            preview,
          )
        })
        .join('') +
      '<p class="smallprint">' +
      translate(
        'Shared collection. Purchases are equipped immediately. Each potion replaces the previous one.',
      ) +
      '</p>' +
      (civil(here())
        ? '<p class="note">' + translate('Only the human disguise is visible here.') + '</p>'
        : '') +
      button('arcade', 'Arcade', I('star') + ' Arcade', 'primary wide'),
    'logo',
  )
}
let arcade = null
function arcadePanel() {
  arcade = null
  panel(
    'arcade',
    lang(world().game),
    '<p>' +
      lang(rules[here()]) +
      '</p>' +
      rewards
        .map((pay, i) =>
          listRow(
            'level',
            i,
            L([pt('Easy'), pt('Medium'), pt('Hard')][i], ['Easy', 'Medium', 'Hard'][i]),
            i + 1 + ' / 3',
            '✦ ' + pay,
          ),
        )
        .join('') +
      '<p class="smallprint">' +
      translate('A loss earns 2 coins. Leaving early cancels the round.') +
      '</p>' +
      '<p class="note">' +
      translate('Wins') +
      ' · ' +
      (state.wins[here()] || 0) +
      '　✦ ' +
      state.coins +
      '</p>',
    'star',
  )
}
function arcadeHint(realm) {
  return translate(
    {
      dardalo: 'Guard heavy blows to recover 1 HP.',
      shinoa: 'Three blue shards give you a shield.',
      krypta: 'Hover for range. Upgrade for knockback and splash damage.',
      fairylimer: 'Letters add time. Two letters heal you.',
    }[realm],
  )
}
function launch(level) {
  const realm = here(),
    match = round(realm, level)
  const controls = {
    dardalo: [
      ['1', translate('Strike')],
      ['2', translate('Guard')],
      ['3', translate('Spell')],
    ],
    shinoa: [
      ['left', '←'],
      ['up', translate('↑ Jump')],
      ['right', '→'],
    ],
    krypta: Array.from({ length: 6 }, (_, i) => [String(i + 1), String(i + 1)]),
    fairylimer: [
      ['left', '←'],
      ['up', '↑'],
      ['down', '↓'],
      ['right', '→'],
    ],
  }[realm]
  const cover = ['fairylimer', 'shinoa'].includes(realm)
  panel(
    'play',
    lang(world().game) + ' · ' + (level + 1) + '/3',
    '<div class="fieldGame"><canvas id="gameBoard" width="1480" height="720"></canvas><div id="arcResult"></div></div><div class="pad">' +
      (cover ? keybtn('move', translate('Start'), 'start', 'primary') : '') +
      controls.map(([k, label]) => keybtn('move', label, k, 'secondary')).join('') +
      '</div><p class="smallprint">' +
      lang(rules[realm]) +
      ' ' +
      arcadeHint(realm) +
      '</p>',
    '',
    true,
  )
  const cv = $('#gameBoard'),
    ctx = cv.getContext('2d'),
    portrait = new Image()
  portrait.src = scene.portrait(dressed(current()), true, realm === 'dardalo' ? 0.71 : 0.02)
  cv.onpointermove = (e) => {
    const { width, height } = cv.getBoundingClientRect()
    match.a.pointer = [(e.offsetX * 740) / width, (e.offsetY * 360) / height]
  }
  cv.onpointerleave = () => {
    match.a.pointer = null
  }
  arcade = match
  let last = performance.now()
  function frame() {
    if (arcade !== match || shown !== 'play') return
    const now = performance.now()
    if (!document.hidden && !hidden) match.step(Math.min(0.14, (now - last) * 0.001))
    last = now
    drawArcade(ctx, match.a, L, portrait)
    if (realm === 'dardalo') $('.pad [data-value="3"]').disabled = !match.a.charge
    if (realm === 'krypta')
      match.a.towers.forEach((tower, i) => {
        const b = $('.pad [data-value="' + (i + 1) + '"]')
        b.disabled = match.a.gems < 3 || tower.level === 3
        b.textContent = i + 1 + ' ' + '◆'.repeat(tower.level) + '◇'.repeat(3 - tower.level)
      })
    if (match.a.won === null) {
      requestAnimationFrame(frame)
      return
    }
    arcade = null
    const paid = game.award(realm, level, match.a.won)
    save()
    $('#arcResult').textContent =
      (match.a.won ? translate('You won!') : translate('Game over')) + '　+ ' + paid + ' ✦'
    $('.pad').innerHTML =
      keybtn('level', translate('Retry'), level, 'primary') +
      keybtn('arcade', translate('Levels'), '', 'secondary') +
      keybtn('shop', translate('Shop'), '', 'secondary')
  }
  cv.onpointerdown = (e) => {
    if (!arcade) return
    const px = e.offsetX / cv.clientWidth,
      py = e.offsetY / cv.clientHeight
    if (realm === 'shinoa') return playKey(px < 0.36 ? 'left' : px > 0.64 ? 'right' : 'up')
    if (realm === 'fairylimer') {
      const dx = px * 15 - 0.5 - match.a.x,
        dy = py * 8 - 0.5 - match.a.y
      return playKey(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down')
    }
    if (realm === 'dardalo') return playKey(px < 0.33 ? '2' : px < 0.63 ? '3' : '1')
    const rect = cv.getBoundingClientRect()
    const index = match.a.towers.findIndex(
      (t) =>
        Math.hypot(t.x - (e.offsetX * 740) / rect.width, t.y - (e.offsetY * 360) / rect.height) < 39,
    )
    if (index >= 0) playKey(String(index + 1))
  }
  frame()
}
function playKey(key) {
  if (!arcade) return
  const k =
    {
      arrowup: 'up',
      arrowdown: 'down',
      arrowleft: 'left',
      arrowright: 'right',
      w: 'up',
      a: 'left',
      d: 'right',
      s: 'down',
      ' ': 'up',
    }[key] || key
  if (k !== 'start' && !$('.pad [data-value="' + CSS.escape(k) + '"]')) return
  arcade.move(k)
  const start = $('.pad [data-value="start"]')
  if (start) start.remove()
}

function hudContent() {
  hud.innerHTML = `
 ${button('map', pt('ElfenOffice map'), '<img class="brand" alt="" src="@@badge@@"><span><b>ElfenOffice</b><small id="place">' + pt('Office') + '</small></span>' + I('right', 17), 'plate north')}
 <div class="clock plate" role="group" aria-label="Tempo">
 ${button('cycle', pt('Switch between day and night'), D('sun', 35), '', 'id="cycle"')}
 <time><span id="day"></span><span id="time"></span></time><i></i>
 ${[
   ['pause', pt('Pause'), 0],
   ['play', pt('Play'), 1],
   ['fast', pt('Fast forward 3×'), 3],
 ]
   .map(([symbol, label, speed]) =>
     button('speed', label, I(symbol, 19), 'rate', 'data-value="' + speed + '"'),
   )
   .join('')}
 </div>
 <div class="panels">${orb('sound', pt('Play forest sounds'), 'mute')}${orb('settings', pt('Settings and help'), 'gear')}</div>
 <div class="tools">${button('fight', 'Fight Mode', '<svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="m3 3 4 1 12 13-2 2L4 7Zm18 18-3-3m-3 2 5-5M21 3l-4 1-4 4m7-1-4 4m-8 2-4 4 3 2 4-4m-8 6 3-3m-2-3 5 5"/></svg><span>Fight Mode</span>', 'plate combat')}${button('fruit', translate('Healing fruit'), I('heart', 18) + '<span id="fruitCount"></span>', 'plate bag')}</div>
 <nav id="realmNav" class="plate"></nav>
 <div id="battle" hidden></div>
 <div class="plate camera">${button('zoomIn', pt('Zoom in'), I('plus'))}${button('zoomOut', pt('Zoom out'), I('minus'))}<i></i>${button('reset', pt('Reset camera'), I('expand', 18))}</div>
 <div class="roster"></div>
 ${button('travel', pt('Explore the woods'), I('leaf') + '<span>' + pt('Explore the woods') + '</span>' + I('right', 15), 'plate travel')}
 <div class="dock">${[
   ['edit', pt('Style'), 'hanger'],
   ['mail', pt('Letters'), 'mail'],
   ['diary', pt('Journal'), 'book'],
 ]
   .map(([cmd, label, art]) =>
     button(cmd, label, '<span class="emblem">' + D(art, 45) + '</span><small>' + label + '</small>'),
   )
   .join('')}</div>`
  localize(hud)
  syncAudio()
  roster()
}
function face(p) {
  if (game.who(p.id)) p = dressed(p)
  const code = JSON.stringify(p)
  if (!portraits.has(code)) {
    if (portraits.size > 22) portraits.clear()
    portraits.set(code, scene.portrait(p))
  }
  return portraits.get(code)
}
function roster() {
  const p = current()
  const others = state.profiles.filter((q) => q !== p)
  $('.roster').innerHTML =
    button(
      'actor',
      pt('Actions for ') + p.name,
      '<img src="' +
        face(p) +
        '" alt="">' +
        I('star', 24).replace('<svg ', '<svg class="star" ') +
        '<span><b>' +
        esc(p.name) +
        ' · Lv. ' +
        levelOf(p) +
        '</b><small id="status"></small></span>' +
        I('right', 15),
      'plate portrait',
    ) +
    others
      .map((o) =>
        button('focus', o.name, '<img alt="" src="' + face(o) + '">', 'mini', 'data-id="' + o.id + '"'),
      )
      .join('') +
    button('party', pt('Agents'), I('plus', 21), 'orb add')
  hud.classList.toggle('crowded', others.length >= 3)
  $('.portrait>span').insertAdjacentHTML(
    'beforeend',
    '<span class="hp" id="hp" role="meter" aria-label="' + translate('HP') + '"><i></i></span>',
  )
  $('#hp').insertAdjacentHTML(
    'afterend',
    '<span class="hp sp" id="sp" role="meter" aria-label="SP"><i></i></span>',
  )
  const city = civil(here())
  $('.tools').hidden = city
  $('#realmNav').innerHTML =
    button('shop', translate('Shop'), I('star', 20) + '<b id="balance"></b>', 'golden') +
    button('dungeon', dungeonName(here()), I('dungeon', 20) + '<span>Dungeon</span>', 'dungeonGate') +
    button('housing', L('Casa', 'Home'), I('house', 20) + '<span>' + L('Casa', 'Home') + '</span>') +
    button('quests', translate('Quests'), I('book', 20) + '<span>' + translate('Quests') + '</span>') +
    button('arcade', 'Arcade', I('dice', 20) + '<span>Arcade</span>') +
    (city
      ? ''
      : button(
          'skills',
          translate('Spells'),
          I('star', 20) + '<span>' + translate('Spells') + '</span>',
          'violet',
        ) +
        (p.species === 'fairy'
          ? button(
              'fly',
              translate('Fly or land'),
              I('leaf', 20) + '<span id="flying"></span>',
              'flight',
            )
          : ''))
  localize($('.roster'))
  markers.innerHTML = state.profiles
    .map((a) => button('focus', a.name, '', 'tag', 'data-id="' + a.id + '"'))
    .join('')
  clockDirty = true
}
function updateHUD() {
  if (game.duel) {
    updateBattle()
    return
  }
  const out = outdoors(focused()),
    tm = timeText(state.minutes),
    night = tm < '06:00' || tm >= '19:00'
  const p = focused()
  const key =
    tm + out + p.action + opts.speed + game.duty + p.fly + here() + state.coins + !!p.cast + !!p.heal
  const sp = Math.floor(p.sp)
  if ($('#sp').dataset.sp != sp) {
    $('#sp').dataset.sp = sp
    $('#sp').setAttribute('aria-valuenow', sp)
    $('#sp i').style.width = sp + '%'
  }
  if (p.cast) {
    $('#status').textContent =
      skillName(current(), p.cast.i) + ' · ' + Math.ceil(p.cast.phase * 100) + '%'
  }
  const percent = Math.ceil(p.hp)
  if ($('#hp').dataset.hp !== String(percent)) {
    $('#hp').dataset.hp = percent
    $('#hp').setAttribute('aria-valuenow', percent)
    $('#hp i').style.width = percent + '%'
  }
  const total = state.bag.reduce((a, b) => a + b, 0)
  if ($('#fruitCount').textContent !== String(total)) $('#fruitCount').textContent = total
  if (facade !== key || clockDirty) {
    facade = key
    clockDirty = false
    $('#time').textContent = tm
    $('#day').textContent = tr(pt('Day ') + game.day())
    $('#place').textContent = world().name + ' · ' + (out ? lang(world().biome) : tr(pt('Office')))
    $('#balance').textContent = state.coins
    if ($('#flying')) $('#flying').textContent = p.fly ? translate('Land') : translate('Fly')
    $('#cycle').innerHTML = night ? I('moon', 28) : D('sun', 35)
    const travel = $('.travel')
    travel.innerHTML =
      I(out ? 'home' : 'leaf', 20) +
      '<span>' +
      (out
        ? tr(pt('Return to the office'))
        : here() === 'dardalo'
          ? tr(pt('Explore the woods'))
          : translate('Explore') + ' ' + world().name) +
      '</span>' +
      I('right', 15)
    travel.title = travel.textContent
    travel.setAttribute('aria-label', travel.textContent)
    if (!p.cast)
      $('#status').innerHTML = p.heal
        ? I('heart', 15) + ' + HP · SP'
        : I(actions[p.action][3], 16) +
          (game.duty && p.id === 'chiara'
            ? translate('With you · Codex')
            : here() !== 'dardalo' && ['fish', 'harvest'].includes(p.action)
              ? actionTitle(p.action)
              : actionStatus(p))
    document
      .querySelectorAll('.rate')
      .forEach((el) => el.setAttribute('aria-pressed', String(Number(el.dataset.value) === opts.speed)))
  }
  let occupied = []
  for (const node of markers.children) {
    const a = game.who(node.dataset.id),
      talking = a.speech > 0
    node.hidden = a.realm !== here() || (!opts.labels && !talking)
    if (node.hidden) continue
    const loc = scene.pos(
      a.seat?.seatX ?? a.x,
      ground(a.x, a.z) + 2.733 + (a.alt || 0),
      a.seat?.seatZ ?? a.z,
    )
    for (const prev of occupied)
      if (Math.abs(prev.x - loc.x) < (talking ? 182 : 91) && Math.abs(prev.y - loc.y) < 37)
        loc.y = prev.y - 40
    occupied.push(loc)
    const text = talking ? tr(a.words) : game.profile(a.id).name
    if (node.dataset.text !== text || node.classList.contains('saying') !== talking) {
      node.classList.toggle('saying', talking)
      node.dataset.text = text
      node.innerHTML = talking ? esc(text) : I('star', 14) + esc(text)
    }
    node.style.transform = 'translate(' + Math.round(loc.x) + 'px,' + Math.round(loc.y - 10) + 'px)'
  }
}
function loop() {
  requestAnimationFrame(loop)
  if (hidden || document.hidden) return
  const now = performance.now()
  if (interior) {
    if (now - last >= 1000 / 45) interior.frame(Math.min(0.105, tick(now)))
    return
  }
  const still = (!opts.speed || pausedForDialog) && !clockDirty && !cameraDirty
  if (now - last < (still ? 480 : 1000 / 40) && document.body.dataset.ok) return
  const dt = tick(now)
  if (still && !clockDirty) return
  cameraDirty = false
  const x =
    Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'))
  const z = Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'))
  const move = !!(x || z) && !modal.open && !!opts.speed && !game.duel?.done
  if (opts.speed && focused().fly)
    focused().height = Math.max(
      0.65,
      Math.min(3.04, focused().height + dt * 2 * (Number(keys.has('e')) - Number(keys.has('q')))),
    )
  if (move) {
    const { yaw } = scene.view
    game.drive(
      state.focus,
      x * Math.cos(yaw) + z * Math.sin(yaw),
      -x * Math.sin(yaw) + z * Math.cos(yaw),
      dt,
    )
  }
  const min = state.minutes % 1440
  const night = Math.min(1, Math.max(0, (420 - min) / 100, (min - 1040) / 120))
  const actors = game.duel?.visitor ? [...state.actors, game.duel.fighters[1].p] : state.actors
  scene.render(t, actors, night, focused(), dt, move, game.duel)
  updateHUD()
  approachHost(move)
}
function close() {
  arcade = null
  if (modal.open) modal.close()
  pausedForDialog = false
  shown = ''
  clockDirty = true
}
function panel(type, title, content, art = '', large = false) {
  keys.clear()
  shown = type
  pausedForDialog = true
  tip.classList.remove('show')
  modal.className = large ? 'editor' : ''
  modal.innerHTML =
    '<div class="sheet"><header>' +
    (art ? D(art, 40) : '') +
    '<h2 id="panelTitle">' +
    esc(title) +
    '</h2>' +
    button('close', pt('Close'), I('x', 19), 'close') +
    '</header>' +
    content +
    '</div>'
  modal.setAttribute('aria-labelledby', 'panelTitle')
  if (type === 'actor') $('#panelTitle').setAttribute('data-player-name', '')
  localize(modal)
  if (!modal.open) modal.showModal()
  $('.sheet').scrollTop = 0
}
function act(type, target = null) {
  const ok = game.request(state.focus, type, target)
  close()
  clockDirty = true
  if (!ok && target?.seat) {
    toast(phrase('The seat is taken.'))
    return
  }
  if (!ok && socialTypes.includes(type)) {
    toast(phrase('They need a moment.'))
    return
  }
  if (!ok && civil(here())) {
    toast(translate('Unavailable in Fairylimer.'))
    return
  }
  if (!ok) {
    toast(pt('That spot is taken. Try another one.'))
    return
  }
  if (!opts.speed) opts.speed = 1
  if (type === 'woods' || type === 'office') scene.reset()
  save()
}
const actionStatus = (a) =>
  a.action === 'talk' ? phrase(names[a.social] || 'Chat') : tr(phrase(actions[a.action][1]))
function together(id) {
  const q = game.who(id),
    a = focused()
  if (!q || q === a || q.realm !== a.realm) return close()
  const bond = bonds(state, a, q)
  const icons = ['chat', 'leaf', 'heart', 'flower', 'sun', 'leaf', 'star', 'star', 'music']
  const intro =
    '<div class="encounter"><img src="' +
    face(dressed(game.profile(id))) +
    '"><div><small>' +
    phrase('Affection') +
    ' ' +
    bond.affection +
    ' / 10 · ' +
    phrase('Dates') +
    ' ' +
    bond.dates +
    '</small><p>' +
    esc(current().name) +
    ' & ' +
    esc(game.profile(id).name) +
    '</p></div></div>'
  panel(
    'together',
    phrase('Socialize'),
    intro +
      '<div class="grid">' +
      (civil(here())
        ? ''
        : button(
            'fieldFight',
            L('Lutar aqui', 'Fight here'),
            I('dungeon', 17) + L('Lutar aqui', 'Fight here'),
            'act danger',
            'data-id="' + esc(id) + '" ' + (a.hp <= 1 || q.hp <= 1 ? 'disabled' : ''),
          )) +
      socialTypes
        .map((k, i) => {
          if (!canSocialize(here(), k)) return ''
          const label = phrase(bond.tension && k === 'talk' ? 'Make peace' : names[k])
          return button(
            'together',
            label,
            I(icons[i], 17) + label,
            'act',
            'data-value="' + k + '" data-id="' + esc(id) + '"',
          )
        })
        .join('') +
      '</div>',
  )
}
function seatChooser(selected) {
  const seats = game.seats(focused()).filter((s) => !selected || s.id === selected)
  panel(
    'seats',
    phrase('Take a seat'),
    seats
      .map((s) => {
        const chair = s.id.startsWith('desk'),
          n = Number(s.id.slice(-1)) + 1
        const free = game.vacant(focused(), s),
          label = phrase(chair ? 'Chair' : 'Sofa') + ' ' + n
        return (
          listRow(
            'sit',
            s.id,
            label,
            phrase(free ? 'Sit' : 'The seat is taken.'),
            I('heart', 18),
            !free,
          ) +
          (free && chair && selected ? keybtn('desk', phrase('Work here'), s.id, 'primary wide') : '')
        )
      })
      .join(''),
  )
}
let nearby = '',
  manualUntil = 0
function welcome(shop) {
  const a = focused(),
    i = realms.indexOf(a.realm)
  nearby = a.realm + '-' + a.id + '-' + shop
  const message = phrase(
    shop
      ? [
          'Have you tried the fruit across the brook? I saved a basket for you.',
          'Listen closely. The lake sings when the green crystals light up.',
          'The lava keeps my tea warm. Want to see what I forged this morning?',
          'Nice blazer. Your wings are our little secret.',
        ][i]
      : 'Fancy a round? Pick a difficulty and I’ll keep score.',
  )
  const name = shop ? world().npc : ['Pip', 'Floe', 'Cinder', 'Nina'][i]
  panel(
    'welcome',
    name,
    '<div class="encounter">' +
      (shop ? '<img src="' + face(vendor(a.realm)) + '">' : I('dice', 76)) +
      '<p>' +
      message +
      '</p></div>' +
      button(
        shop ? 'shop' : 'arcade',
        name,
        shop ? translate('Visit shop') : lang(world().game),
        'primary wide',
      ) +
      (shop ? button('quests', translate('Quests'), translate('Quests'), 'secondary wide') : '') +
      button('close', phrase('Not now'), phrase('Not now'), 'secondary wide'),
  )
}
function approachHost(moving) {
  if (moving) manualUntil = performance.now() + 2400
  const p = focused()
  if (game.duel || modal.open || p.fly || p.partner || p.fighting) return
  const booth = booths.find(([x, z]) => Math.hypot(p.x - x, p.z - z) < (nearby ? 3.16 : 2.48))
  if (!booth) {
    nearby = ''
    return
  }
  if (nearby === p.realm + '-' + p.id + '-' + booth[2]) return
  if (moving || performance.now() < manualUntil || (!p.autonomy && p.action === 'idle'))
    welcome(booth[2])
}
function actionPanel() {
  const p = current(),
    a = focused()
  const actionList = civil(a.realm)
    ? ['work', 'wave', 'go']
    : outdoors(a)
      ? ['harvest', 'picnic', 'magic', 'wish', 'fish', 'dance', 'rest', 'wave']
      : ['work', 'tea', 'read', 'water', 'dance', 'rest', 'wave', 'go']
  if (!civil(here())) actionList.push('spin')
  const bar = (label, v) =>
    '<div><b>' +
    label +
    '<span>' +
    Math.round(v) +
    '%</span></b><i><u style="width:' +
    v +
    '%"></u></i></div>'
  panel(
    'actor',
    p.name,
    `
 <div class="friend"><img src="${face(p)}" alt=""><span>${kinds[p.species]}<small>${actionStatus(a)} · ${world().name}</small></span>${button('edit', pt('Style'), I('hanger') + ' Visual', 'secondary')}</div>
 <div class="vital">${bar(pt('Energy'), a.energy) + bar(pt('Joy'), a.happy) + bar(translate('HP'), a.hp) + bar('SP', a.sp)}</div>
${civil(here()) ? '<p class="note">' + translate('Human disguise active.') + '</p>' : ` <div class="row">${button('fight', 'Fight Mode', I('star', 17) + 'Fight Mode', 'secondary')}${button('fruit', translate('Fruit'), I('heart', 17) + translate('Fruit'), 'secondary')}${button('skills', translate('Spells'), I('star', 16) + translate('Spells'), 'secondary')}</div>`}
 <h3>${pt('What shall we do?')}</h3>
 <div class="grid">${actionList.map((type) => button('act', actionTitle(type), I(actions[type][3], 19) + actionTitle(type), 'act' + (a.action === type ? ' active' : ''), 'data-value="' + type + '"')).join('')}</div>
 ${state.actors.some((q) => q.realm === here() && q !== a) ? button('talk', phrase('Socialize'), I('chat') + phrase('Socialize'), 'primary wide') : ''}
 ${a.seat ? button('act', phrase('Stand up'), phrase('Stand up'), 'primary wide', 'data-value="idle"') : button('seats', phrase('Sit'), I('book') + phrase('Take a seat'), 'secondary wide')}
 ${button('act', pt('Free will'), I('leaf') + pt('Let them decide'), 'secondary wide', 'data-value="idle"')}`,
  )
}
function party(talking = false) {
  const list = state.profiles.filter(
    (a) => !talking || (a.id !== state.focus && game.who(a.id).realm === here()),
  )
  const friends = (p) => state.friends[[p.id, state.focus].sort().join('|')] || 0
  panel(
    talking ? 'talk' : 'party',
    talking ? pt('Invite a friend to chat') : pt('Agents'),
    list
      .map((p) =>
        button(
          talking ? 'meet' : 'focus',
          p.name,
          `<img alt="" src="${face(p)}"><span>${esc(p.name)}<small>${talking ? friends(p) + pt(' chats') : tr(kinds[p.species]) + ' · ' + worlds[game.who(p.id).realm].name + ' · ' + actionStatus(game.who(p.id))}</small></span>${I(talking ? 'chat' : 'right')}`,
          'friend wide',
          'data-id="' + p.id + '"',
        ),
      )
      .join('') +
      (!talking
        ? `
 ${state.profiles.length < 6 ? button('new', pt('Create character'), I('plus') + pt('Create character'), 'primary wide') : ''}
 <p class="smallprint">${pt('Up to six characters can live here. Each one can choose what to do and make friends. Chiara, Musa, Grokka and Claudine have separate mailboxes.')}</p>`
        : ''),
  )
}
const palettes = {
  skin: ['#ffead2', '#ffd4ae', '#edb282', '#cf875e', '#aa6040', '#7e4936', '#573128', '#87c4a1'],
  hair: ['#ef76aa', '#a981df', '#fbca62', '#ce623e', '#824531', '#422934', '#f4e0bf', '#4caa9f'],
  suit: ['#334565', '#6d4274', '#b94c58', '#376c63', '#9d7469', '#618cc6', '#d6a1b3', '#2e263a'],
  outfit: ['#a76bed', '#e55d86', '#f38c56', '#e4ae2b', '#549957', '#278e93', '#578cde', '#624982'],
}
const fields = {
  species: [pt('Species'), kinds],
  style: [
    pt('Hairstyle'),
    { buns: pt('Buns'), waves: pt('Waves'), short: pt('Short'), braid: pt('Braid') },
  ],
  accessory: [
    pt('Accessory'),
    {
      bow: pt('Bow'),
      catEars: pt('Cat ears'),
      flowers: pt('Flowers'),
      glasses: pt('Glasses'),
      leaf: pt('Leaf'),
      none: pt('None'),
    },
  ],
  skin: [pt('Skin')],
  hair: [pt('Hair')],
  outfit: [pt('Outfit')],
  home: [pt('Home office'), Object.fromEntries(realms.map((id) => [id, worlds[id].name]))],
  cut: ['Fairylimer', { blazer: 'Blazer', shirt: pt('Shirt') }],
  suit: [pt('Office color')],
}
function repaint() {
  const name = $('#name')?.value.trim() || draft.name
  $('.preview img').src = scene.portrait({ ...draft, human: draft.preview === 'city' }, true, turn)
  $('.preview b').textContent = name
  document.querySelectorAll('[data-do="set"]').forEach((b) => {
    const on = draft[b.dataset.key] === b.dataset.value
    b.classList.toggle('active', on)
    b.setAttribute('aria-pressed', String(on))
  })
}
function editor(isNew = false) {
  draft = isNew
    ? {
        ...chiara,
        id: nextId(),
        name: 'Lumi',
        hair: '#fbca62',
        species: 'elf',
        style: 'short',
        outfit: '#278e93',
        accessory: 'leaf',
      }
    : { ...current() }
  fields.wings = [
    L('Asas', 'Wings'),
    {
      natural: L('Da espécie', 'Natural'),
      butterfly: L('Borboleta', 'Butterfly'),
      swan: L('Cisne', 'Swan'),
      phoenix: L('Fênix', 'Phoenix'),
      frost: L('Cristal', 'Crystal'),
      dragonfly: L('Libélula', 'Dragonfly'),
      bat: L('Morcego', 'Bat'),
      none: L('Sem asas', 'No wings'),
    },
  ]
  fields.costume = [
    L('Traje', 'Dress'),
    {
      classic: L('Clássico', 'Classic'),
      gala: L('Baile lunar', 'Moon gala'),
      knight: L('Cavaleira', 'Knight'),
      bloom: L('Primavera', 'Spring bloom'),
    },
  ]
  draft.wings ??= 'natural'
  draft.costume ??= 'classic'
  draft.home ??= 'dardalo'
  draft.suit ??= '#334565'
  draft.cut ??= 'blazer'
  draft.preview = civil(draft.home) || (!isNew && civil(here())) ? 'city' : 'magic'
  turn = 0.18
  let content = ''
  for (const [k, [label, items]] of Object.entries(fields)) {
    content += '<div class="field"><span class="label">' + label + '</span><div class="opts">'
    for (const [v, name] of items
      ? Object.entries(items)
      : palettes[k].map((v, i) => [v, label + ' ' + (i + 1)]))
      content += button(
        'set',
        name,
        items ? name : '',
        items ? 'choice' : 'swatch',
        'data-key="' + k + '" data-value="' + v + '" ' + (!items ? 'style="background:' + v + '"' : ''),
      )
    content += '</div></div>'
  }
  panel(
    'editor',
    isNew ? pt('New character') : pt('Wardrobe'),
    `
 <div class="fields">
 <div class="preview"><div class="opts">${['magic', 'city'].map((v, i) => button('set', i ? 'Fairylimer' : translate('Fantasy'), i ? 'Fairylimer' : translate('Fantasy'), 'choice', 'data-key="preview" data-value="' + v + '"')).join('')}</div><img alt="Prévia em 3D"><b></b><div class="row">${button('rotateL', pt('Rotate left'), I('left'), 'close')}${button('random', pt('Randomize look'), I('dice') + pt('Shuffle'), 'secondary')}${button('rotateR', pt('Rotate right'), I('right'), 'close')}</div></div>
 <div>${draft.id === 'chiara' ? '' : '<div class="field"><label for="name">' + pt('Name') + '</label><input id="name" maxlength="16" autocomplete="off" value="' + esc(draft.name) + '"></div>'}${content}</div></div>
 <div class="error" role="alert"></div>
 <footer>${!isNew && draft.id !== 'chiara' ? button('remove', pt('Remove agent'), pt('Remove agent'), 'secondary danger') : ''}${button('close', pt('Cancel'), pt('Cancel'), 'secondary')}${button('commit', pt('Save look'), I('check') + pt('Save look'), 'primary')}</footer>`,
    'hanger',
    true,
  )
  repaint()
  if ($('#name'))
    $('#name').oninput = () => {
      $('.preview b').textContent = $('#name').value
    }
}
function commit() {
  if ($('#name')) draft.name = $('#name').value.trim()
  if (
    !draft.name ||
    state.profiles.some((p) => p.id !== draft.id && p.name.toLowerCase() === draft.name.toLowerCase())
  ) {
    $('.error').textContent = tr(pt('Choose a different name for your character.'))
    return
  }
  delete draft.preview
  if (draft.gear && draft.species !== draft.gear) draft.gear = ''
  const old = game.profile(draft.id),
    moved = old && draft.home !== old.home
  if (old) Object.assign(old, draft)
  else {
    if (state.profiles.length >= 6) return
    state.profiles.push(draft)
    game.log(draft.name + ' ' + pt('arrived in ElfenOffice.'), 'heart')
  }
  state.focus = draft.id
  if (moved) game.travel(draft.id, draft.home, true)
  refresh()
}
function refresh() {
  game.updateProfiles()
  syncPeople()
  roster()
  save()
  close()
}
function showMap() {
  panel(
    'map',
    lang(world().title),
    `
 ${portals()}
 <div class="mapcols"><div>${atlas(focused(), state.stars)}
 <p class="smallprint"><i class="you"></i> ${esc(current().name)} ${pt('is here. Click a destination to walk there.')}</p></div>
 <div>
 ${places
   .filter(([type]) => permitted(here(), type))
   .map(([type, name, , , symbol]) =>
     button(
       'act',
       landmarkName(type, name),
       I(symbol) +
         '<span>' +
         landmarkName(type, name) +
         '<small>' +
         (type === 'office'
           ? tr(pt('Work'))
           : type === 'woods'
             ? tr(pt('Walk down the steps'))
             : actionTitle(type)) +
         '</small></span>' +
         (actions[type]
           ? '<em class="' +
             (state.stars.includes(type) ? 'done' : 'off') +
             '">' +
             I('star', 18) +
             '</em>'
           : '') +
         I('right', 17),
       'location',
       'data-value="' + type + '"',
     ),
   )
   .join('')}
 </div></div>
 <p class="note">${pt('Today’s stars')} · ${state.stars.length}/6 &nbsp; ${state.stars.length === 6 ? pt('You found all the magical places!') : pt('Visit all six magical places to complete your journal.')}</p>`,
    'logo',
    true,
  )
  modal.classList.add('atlas-sheet')
  modal.dataset.realm = here()
  if (here() !== 'dardalo') {
    $('.atlas').classList.add(here())
    $('.atlas-sheet .note')?.remove()
    for (const el of document.querySelectorAll('.atlas .pin')) {
      const label = landmarkName(el.dataset.value, el.title)
      el.title = label
      el.setAttribute('aria-label', label)
    }
    if (civil(here())) $('.atlas').innerHTML = '<div class="citymap">São Paulo<br>✦ Fairylimer</div>'
  }
  $('.mapcols').lastElementChild.insertAdjacentHTML(
    'beforeend',
    listRow('arcade', '', lang(world().game), 'Arcade', I('dice')) +
      listRow('shop', '', world().npc, translate('Shop'), I('star')) +
      listRow('visit', 'shop', phrase('Walk to the shop'), world().npc, I('leaf')) +
      listRow('visit', 'arcade', phrase('Walk to the arcade'), 'Arcade', I('leaf')),
  )
}
function diary() {
  panel(
    'diary',
    pt('Journal'),
    `
 <div class="note">Dia ${game.day()} · ${timeText(state.minutes)} &nbsp; · &nbsp; ${state.total} ${state.total === 1 ? pt('star collected') : pt('stars collected')}</div>
 <h3>${pt('Forest discoveries')} · ${state.stars.length}/6</h3>
 <div class="row medals">${landmarks.map(([type, n, , , sym]) => button('act', n, I(state.stars.includes(type) ? 'star' : sym, 21), 'act' + (state.stars.includes(type) ? ' active' : ''), 'data-value="' + type + '"')).join('')}</div>
 <h3>${pt('Daily bouquet')} · ${state.collection.length}/6</h3>
 <div class="row medals">${activities.map((a, i) => '<b class="' + (state.collection.includes(a) ? 'found' : '') + '" style="color:' + (state.collection.includes(a) ? flowers[i] : '#bcab8d') + '" title="' + actions[a][0] + '">' + I(state.collection.includes(a) ? 'flower' : actions[a][3], 20) + '</b>').join('')}</div>
 <p class="smallprint">${pt('Earn one flower per activity each day. Hover over a symbol to see the activity.')}</p>
 <hr><h3>${pt('Recent moments')}</h3>
 ${state.journal.map((j) => '<div class="log">' + I(j.type, 20) + '<span>' + esc(j.text) + '<small>' + pt('Day ') + j.day + ' · ' + j.time + '</small></span></div>').join('')}`,
    'book',
  )
}

function toggle(key, title) {
  return (
    '<label class="toggle"><span>' +
    title +
    '</span><input type="checkbox" data-opt="' +
    key +
    '" ' +
    (opts[key] ? 'checked' : '') +
    '></label>'
  )
}
function instructions() {
  const en = isEnglish(),
    other = mailboxId !== 'chiara'
  const p = mailboxProfile(mailboxId) || muse,
    a = mailboxActor(mailboxId)
  const allowed = Object.keys(en ? englishCommands : commands)
    .filter((k) => permitted(a?.realm, (en ? englishCommands : commands)[k]))
    .filter(
      (k) =>
        !socialTypes.includes((en ? englishCommands : commands)[k]) ||
        state.actors.some((q) => q !== a && q.realm === a?.realm) ||
        (other && !a),
    )
  const path = mailboxPath(mailboxId)
  const file = host && path && opts[mailboxes[mailboxId].opt]
  const id = nextId()
  if (civil(a?.realm))
    return (
      translate('You are in Fairylimer. Choose 1 to 8 human actions from ') +
      allowed.join(', ') +
      '. ' +
      translate('Use a new ID for every letter. ') +
      JSON.stringify({ id, actions: ['work', 'wave', 'walk'] }) +
      ' ' +
      (file ? translate('Write to ') + path + '. ' : '') +
      translate('If the file is unavailable, return only JSON.')
    )
  if (en)
    return (
      `${p.name}, you are a ${tr(kinds[p.species]).toLowerCase()} in the 3D game ElfenOffice. Day ${game.day()}, ${timeText(state.minutes)}. You are in the ${a && outdoors(a) ? 'woods' : 'office'} with ${Math.round(a?.energy ?? 83)}% energy. Choose 1 to 8 kind actions from this list: ${allowed.join(', ')}. Give each letter a new id. Example: {"id":"${id}","actions":["wave","walk","tea","forest","fruit"]}. ` +
      (file
        ? `If you have access to my local PC, save only the JSON in ${path} as UTF-8, replacing your previous letter. Otherwise return just the JSON for me to paste into Letters.`
        : 'Return just the JSON for me to paste into Letters.')
    )
  return instructionsPT({ p, game, timeText, state, a, outdoors, kinds, allowed, id, file, path })
}
function mailbox() {
  const other = mailboxId !== 'chiara',
    name = mailboxName(mailboxId),
    service = mailboxes[mailboxId].service
  const dest = mailboxPath(mailboxId)
  const opt = mailboxes[mailboxId].opt
  const tabs =
    '<div class="row mailtabs">' +
    Object.keys(mailboxes)
      .map((id) =>
        button(
          'address',
          mailboxName(id),
          esc(mailboxName(id)),
          id === mailboxId ? 'primary' : 'secondary',
          'data-id="' + id + '"',
        ),
      )
      .join('') +
    '</div>'
  if (['grok', 'claude'].includes(mailboxId) && !mailboxActor(mailboxId)) {
    panel(
      'mail',
      translate('Letters'),
      tabs +
        '<p>' +
        L(
          pt('Create a character named ') + name + pt(' in Agents to activate her mailbox.'),
          'Create a character named ' + name + ' in Agents to activate her mailbox.',
        ) +
        '</p>',
      'mail',
    )
    return
  }
  if (mailboxId === 'muse' && !mailboxActor('muse')) {
    panel(
      'mail',
      translate('Letters'),
      tabs +
        `
   <p>${translate('Invite Muse to the forest as an elf with a separate look and mailbox.')}</p>
   <div class="friend"><img src="${face(muse)}" alt=""><span>Muse<small>${translate('Elf · Jade Bow')}</small></span></div>
   ${button('invite', 'Muse', I('plus') + translate('Invite Muse'), 'primary wide')}
   <p class="error"></p>`,
      'mail',
    )
    return
  }
  panel(
    'mail',
    translate('Letters'),
    `
 ${tabs}
 <p>${L(pt('Send the request to ') + esc(name) + pt(' in ') + service + '.', 'Send the request to ' + esc(name) + ' in ' + service + '.')}</p>
 ${host ? toggle(opt, translate('Receive letters from a local file')) : ''}
 <div id="letterInfo" ${host && opts[opt] ? '' : 'hidden'}><p class="note">${esc(dest)}</p>${button('folder', pt('Open folder'), pt('Open folder'), 'secondary')}
 <p class="smallprint">${translate('Your agent needs access to this folder. Give each letter a new ID.')}</p></div>
 <textarea readonly id="prompt" rows="3" spellcheck="false">${esc(instructions())}</textarea>
 <div class="row" style="margin:10px 0 18px">${button('copy', pt('Copy request'), I('copy', 17) + pt('Copy'), 'secondary')}${other ? '' : '<a class="primary" target="_blank" rel="noreferrer noopener" href="' + esc(link) + '">' + pt('Open Chiara ') + I('external', 16) + '</a>'}</div>
 <label for="letter">${translate('Or paste the reply here')}</label>
 <textarea id="letter" maxlength="4096" spellcheck="false" placeholder='{"id":"letter-1","actions":["tea","forest","fruit"]}'></textarea>
 <div class="error" role="alert"></div>
 ${button('send', pt('Read letter'), I('mail') + pt('Read letter'), 'primary wide')}
 <p class="smallprint">${translate('The game cannot read chats or use AI credits on its own.')}</p>`,
    'mail',
  )
}
function fruitPanel() {
  const p = focused()
  panel(
    'fruit',
    translate('Healing fruit'),
    `
 <div class="friend"><img src="${face(current())}" alt=""><span>${esc(current().name)}<small>${translate('HP')} · ${Math.ceil(p.hp)}/100</small></span></div>
 <p>${translate('Health regenerates over time. Eat fruit to restore health and energy now.')}</p>
 ${fruits.map(([ptName, en, amount, color], i) => button('eat', L(ptName, en), '<i style="color:' + color + '">' + I('heart', 22) + '</i><span>' + L(ptName, en) + ' × ' + state.bag[i] + '<small>+' + amount + ' HP</small></span>' + translate('Eat'), 'location', 'data-value="' + i + '" ' + (!state.bag[i] || p.hp >= 100 ? 'disabled' : ''))).join('')}
 ${button('act', pt('Tree of Delights'), I('leaf') + translate('Visit the Tree of Delights'), 'primary wide', 'data-value="fruit"')}`,
    'logo',
  )
}
const equipment = (p) =>
  p.gear === p.species
    ? stock.find((r) => r[0] === p.gear)[isEnglish() ? 2 : 1]
    : gear[p.species][isEnglish() ? 1 : 0]
function fightPanel() {
  const me = current(),
    a = focused()
  const training = {
    ...muse,
    id: 'training',
    name: 'Íris',
    species: me.species === 'elf' ? 'sprite' : 'elf',
    hair: '#ffe590',
    outfit: '#259a81',
  }
  panel(
    'fight',
    'Fight Mode',
    `
 <div class="friend"><img src="${face(me)}" alt=""><span>${esc(me.name)}<small>${equipment(me)} · ${Math.ceil(a.hp)} HP</small></span></div>
 <p>${translate('Move with WASD or arrows. Cast with 1, 2 and 3. Dodge red circles. Basic attacks are automatic. The duel ends at 1 HP. Nobody dies.')}</p>
 <h3>${translate('Choose an opponent')}</h3>
 ${[...state.profiles.filter((o) => o !== me && game.who(o.id).realm === here()), training]
   .map((p) => {
     const hp = game.who(p.id)?.hp ?? 100
     const label = p.id === 'training' ? translate('Íris · Practice') : p.name
     return button(
       'duel',
       label,
       '<img src="' +
         face(p) +
         '" alt=""><span>' +
         esc(label) +
         '<small>' +
         equipment(p) +
         ' · ' +
         Math.ceil(hp) +
         ' HP</small></span>' +
         I('right'),
       'friend wide',
       'data-id="' + p.id + '" ' + (hp <= 1 || a.hp <= 1 ? 'disabled' : ''),
     )
   })
   .join('')}
 <p class="smallprint">${translate('Íris only appears in the arena. Letters and routines cannot start fights.')}</p>
 ${button('fruit', pt('Healing fruit'), I('heart') + translate('Healing fruit'), 'secondary wide')}`,
  )
}
function duelWith(id, field = false) {
  if (!game.startDuel(state.focus, id, field)) {
    if (field) {
      close()
      toast(
        L('Chegue mais perto, sem obstáculos entre vocês.', 'Get closer with a clear path between you.'),
      )
    }
    return
  }
  close()
  keys.clear()
  opts.speed = 1
  scene.reset()
  const duel = game.duel
  if (duel.visitor) syncPeople([duel.visitor])
  document.body.classList.add('inFight')
  const bar = (f) =>
    '<div class="duelbar plate"><img src="' +
    face(f.spec) +
    '" alt=""><div><b>' +
    esc(f.spec.name) +
    '</b> · ' +
    equipment(f.spec) +
    '<div class="life"><i></i><strong></strong></div><div class="life sp"><i></i><strong></strong></div></div></div>'
  $('#battle').innerHTML =
    '<div class="duelTop">' +
    bar(duel.fighters[0]) +
    '<b>VS</b>' +
    bar(duel.fighters[1]) +
    '</div><div id="result"></div><div class="duelButtons">' +
    button('stopFight', translate('Stop'), I('x') + translate('End duel'), 'secondary') +
    [0, 1, 2]
      .map((i) =>
        button('power', skillName(current(), i), '<span></span>', 'primary', 'data-value="' + i + '"'),
      )
      .join('') +
    button('eatFight', L(pt('One fruit'), 'Fruit'), I('heart') + '<span></span>', 'secondary') +
    '</div>'
  $('#battle').hidden = false
  markers.innerHTML = ''
  for (let i = 0; i < 2; i++) markers.insertAdjacentHTML('beforeend', '<b class="damage"></b>')
  updateBattle()
}
function updateBattle() {
  const d = game.duel
  clockDirty = false
  if (!d) return
  d.fighters.forEach((f, i) => {
    const v = Math.ceil(f.p.hp),
      el = $('#battle').querySelectorAll('.life:not(.sp)')[i],
      text = markers.children[i]
    el.querySelector('i').style.width = v + '%'
    el.querySelector('strong').textContent = v + ' HP'
    const sp = el.nextElementSibling
    sp.querySelector('i').style.width = f.p.sp + '%'
    sp.querySelector('strong').textContent = f.p.cast
      ? skillName(f.spec, f.p.cast.i) + ' · ' + Math.floor(100 * f.p.cast.phase) + '%'
      : Math.floor(f.p.sp) + ' SP'
    const pos = scene.pos(f.p.x, 2.22 + (d.field ? ground(f.p.x, f.p.z) : 0), f.p.z)
    text.style.left = pos.x + 'px'
    text.style.top = pos.y + 'px'
    text.textContent =
      f.flash > 0
        ? f.damage
          ? '−' + f.damage + (f.double ? ' ×2' : '')
          : translate('Dodge')
        : f.p.heal
          ? '+ HP'
          : ''
  })
  const eat = $('[data-do="eatFight"]'),
    f = d.fighters[0]
  document.querySelectorAll('[data-do="power"]').forEach((b, i) => {
    const sk = classes[f.spec.species].skills[i]
    b.disabled = d.done || !!f.p.cast || f.queued != null || f.p.sp < sk[2] || f.delay > 0
    b.hidden = d.done
    b.querySelector('span').textContent =
      i + 1 + ' · ' + lang(sk) + '　' + (f.delay > 0 ? f.delay.toFixed(1) + ' s' : sk[2] + ' SP')
  })
  const amount = state.bag.reduce((a, b) => a + b, 0)
  eat.querySelector('span').textContent = L(pt('One fruit'), 'Fruit') + ' × ' + amount
  eat.disabled = d.done || !amount || f.p.hp >= 100
  if (d.done) {
    $('#result').textContent = d.winner + translate(' wins!')
    eat.hidden = true
  }
}
function stopFight() {
  game.endDuel()
  document.body.classList.remove('inFight')
  $('#battle').hidden = true
  $('#battle').innerHTML = ''
  scene.reset()
  refresh()
}
function settings() {
  panel(
    'settings',
    pt('Settings'),
    `
 <div class="row lang"><span>${pt('Language / Idioma')}</span><select aria-label="Language" id="language"><option value="pt" ${!isEnglish() ? 'selected' : ''}>Português</option><option value="en" ${isEnglish() ? 'selected' : ''}>English</option></select></div>
 ${toggle('sound', pt('Forest sounds'))}${toggle('labels', pt('Show names above characters'))}
 ${
   host
     ? toggle('workSync', translate('Work together in Codex')) +
       '<p class="smallprint">' +
       (syncMode === 'turn'
         ? translate('Project signals mark the start and end of each task.')
         : translate(
             'Chiara follows the active Codex window until you leave or are idle for 90 seconds. No chat content is read.',
           )) +
       '</p>'
     : ''
 }
 <hr>
 <h3>${pt('How to play')}</h3>
 <p>${translate('M opens the portals. F toggles fairy flight, E goes up and Q down. Use 1, 2 and 3 for skills. The crystal fountain restores HP and SP. Pick a home office in the wardrobe.')}</p>
 <p>${pt('Click furniture or a character to interact. Walk with the arrow keys or W, A, S and D. When you stop, the character resumes their own routine.')}</p>
 <p>${pt('Drag to rotate the scene. Scroll to zoom. Click the sun to change the time or the ElfenOffice logo to choose a destination.')}</p>
 <div class="row">${button('resetClose', pt('Recenter camera'), I('expand', 17) + pt('Recenter'), 'secondary')}${button('party', pt('Agents'), I('plus', 17) + pt('Agents'), 'secondary')}</div>
 <p class="note">${host ? pt('The game autosaves. Minimize keeps the game on the taskbar. X sends it to the tray. Double-click the elf icon to return.') : pt('Your game is saved in this browser. The Windows app also runs in the system tray.')}</p>
 ${host ? '<div class="row">' + button('hide', pt('Minimize'), I('down') + pt('Minimize'), 'primary') + button('exit', pt('Quit game'), I('closeApp', 18) + pt('Quit game'), 'secondary') + '</div>' : ''}`,
    'logo',
  )
}
async function copyPrompt() {
  const input = $('#prompt')
  try {
    await navigator.clipboard.writeText(input.value)
  } catch {
    input.focus()
    input.select()
    if (!document.execCommand('copy')) {
      $('[data-do="copy"]').textContent = 'Use Ctrl+C'
      return
    }
  }
  $('[data-do="copy"]').innerHTML = I('check', 17) + tr(pt('Copied'))
}
function togglePause() {
  opts.speed = opts.speed ? 0 : 1
  clockDirty = true
  save()
}
function dayNight() {
  let min = state.minutes % 1440
  state.minutes = 1440 * Math.floor(state.minutes / 1440) + (min < 360 || min > 1139 ? 540 : 1230)
  clockDirty = true
  save()
}
function select(id, menu = true) {
  state.focus = id
  roster()
  save()
  if (menu) actionPanel()
}
function toggleFlight() {
  if (focused().fly) game.request(state.focus, 'idle')
  else if (game.fly(state.focus)) {
    opts.speed = opts.speed || 1
    toast(translate('Fly with WASD · E up · Q down'))
  }
  clockDirty = true
}
function enter(floor) {
  if (interior || game.duel) return
  close()
  keys.clear()
  const exit = (cmd) => {
    interior.destroy()
    interior = null
    keys.clear()
    last = performance.now()
    manualUntil = last + 6000
    save()
    roster()
    clockDirty = cameraDirty = true
    if (cmd === 'again') runCommand({ do: 'dungeon' })
    if (cmd === 'shop') runCommand({ do: 'catalog' })
  }
  interior = enterRoom({
    renderer: scene.renderer,
    profile: current(),
    actor: focused(),
    state,
    save,
    exit,
    floor,
    keys,
  })
}
function roomShop() {
  panel(
    'catalog',
    L('Móveis e decoração', 'Furniture & decor'),
    catalog(state, collection, scene.renderer, keybtn),
    'star',
    true,
  )
}
function runCommand({ do: cmd, id, value, key: k }) {
  cameraDirty = true
  switch (cmd) {
    case 'dungeon':
      panel('dungeon', dungeonName(here()), dungeonMenu(current(), focused(), listRow), 'star')
      break
    case 'descend':
      enter(Number(value))
      break
    case 'housing':
      panel(
        'housing',
        L('Casa', 'Home') + ' · ' + world().name,
        housingMenu(state, here(), keybtn),
        'leaf',
      )
      break
    case 'buyHouse':
      if (purchaseHouse(state, here())) {
        save()
        enter()
      }
      break
    case 'enterHouse':
      enter()
      break
    case 'catalog':
      roomShop()
      break
    case 'collection':
      if (collections[value]) collection = value
      roomShop()
      break
    case 'buyFurniture':
      if (buyPiece(state, value)) {
        const scroll = $('.sheet').scrollTop
        save()
        roomShop()
        $('.sheet').scrollTop = scroll
      }
      break
    case 'fieldFight':
      duelWith(id, true)
      break
    case 'close':
      close()
      break
    case 'party':
      party()
      break
    case 'talk':
      party(true)
      break
    case 'visit': {
      const stop = booths[value === 'shop' ? 0 : 1]
      manualUntil = performance.now() + 30000
      act('go', approach(stop))
      break
    }
    case 'seats':
      seatChooser()
      break
    case 'desk':
      act('work', { seat: value })
      break
    case 'sit':
      act('sit', { seat: value })
      break
    case 'meet':
      together(id)
      break
    case 'together':
      act(value, { partner: id })
      break
    case 'actor':
      actionPanel()
      break
    case 'focus':
      select(id)
      break
    case 'sound':
      opts.sound = !opts.sound
      syncAudio()
      save()
      break
    case 'settings':
      settings()
      break
    case 'cycle':
      dayNight()
      break
    case 'map':
      showMap()
      break
    case 'diary':
      diary()
      break
    case 'mail':
      mailboxId = focusMailbox()
      mailbox()
      break
    case 'address':
      if (Object.hasOwn(mailboxes, id)) {
        mailboxId = id
        mailbox()
      }
      break
    case 'shop':
      shop()
      break
    case 'shelf':
      shopTab = value
      shop()
      break
    case 'buy':
      if (game.buy(state.focus, value)) {
        syncPeople()
        roster()
        save()
        shop()
      }
      break
    case 'portal':
      portal(value)
      break
    case 'quests':
      questPanel()
      break
    case 'arcade':
      arcadePanel()
      break
    case 'level':
      launch(Number(value))
      break
    case 'move':
      playKey(value)
      break
    case 'skills':
      if (!civil(here())) skills()
      break
    case 'cast':
      cast(Number(value))
      break
    case 'fly':
      toggleFlight()
      break
    case 'invite': {
      if (state.profiles.length >= 6) {
        $('.error').textContent = translate('All six places are taken.')
        break
      }
      const existing = state.profiles.find((p) => p.name.toLowerCase() === 'muse')
      if (existing) {
        game.who(existing.id).id = 'muse'
        existing.id = 'muse'
      } else state.profiles.push({ ...muse })
      game.log(pt('Muse arrived in ElfenOffice.'), 'heart')
      state.focus = 'muse'
      refresh()
      mailbox()
      break
    }
    case 'fight':
      fightPanel()
      break
    case 'fruit':
      fruitPanel()
      break
    case 'eat':
      game.eat(state.focus, Number(value))
      save()
      fruitPanel()
      break
    case 'duel':
      duelWith(id)
      break
    case 'power':
      game.power(Number(value))
      break
    case 'eatFight':
      game.eat(
        state.focus,
        state.bag.findLastIndex((q) => q > 0),
      )
      save()
      break
    case 'stopFight':
      stopFight()
      break
    case 'copy':
      copyPrompt()
      break
    case 'folder':
      send('folder')
      break
    case 'send':
      receive($('#letter').value)
      break
    case 'edit':
      editor()
      break
    case 'new':
      editor(true)
      break
    case 'set':
      draft[k] = value
      if (['cut', 'suit'].includes(k) || (k === 'home' && civil(value))) draft.preview = 'city'
      if (['species', 'accessory', 'outfit', 'wings', 'costume'].includes(k)) draft.preview = 'magic'
      repaint()
      break
    case 'random':
      for (const [key, [, items]] of Object.entries(fields))
        if (key !== 'home') draft[key] = choose(items ? Object.keys(items) : palettes[key])
      repaint()
      break
    case 'commit':
      commit()
      break
    case 'rotateL':
      turn -= 0.84
      repaint()
      break
    case 'rotateR':
      turn += 0.84
      repaint()
      break
    case 'remove':
      panel(
        'remove',
        pt('Goodbye'),
        '<p>' +
          pt('Remove ') +
          esc(draft.name) +
          pt(' from ElfenOffice? Your journal will keep the memories.') +
          '</p><div class="row">' +
          button('close', pt('Cancel'), pt('Cancel'), 'secondary') +
          button('confirm', pt('Remove'), pt('Remove'), 'secondary danger') +
          '</div>',
      )
      break
    case 'confirm':
      if (draft.id !== 'chiara') {
        state.profiles = state.profiles.filter((p) => p.id !== draft.id)
        refresh()
      }
      break
    case 'speed':
      opts.speed = Number(value)
      clockDirty = true
      save()
      break
    case 'zoomIn':
      scene.zoom(1.154)
      break
    case 'zoomOut':
      scene.zoom(0.866)
      break
    case 'resetClose':
      close()
      scene.reset()
      break
    case 'reset':
      scene.reset()
      break
    case 'travel':
      act(outdoors(focused()) ? 'office' : 'woods')
      break
    case 'act':
      act(value)
      break
    case 'hide':
      close()
      save()
      send('hide')
      break
    case 'exit':
      close()
      save()
      send('quit')
      break
  }
}
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-do]')
  if (btn) runCommand(btn.dataset)
  else if (e.target === modal) close()
})
modal.addEventListener('cancel', (e) => {
  e.preventDefault()
  close()
})
modal.addEventListener('change', (e) => {
  if (e.target.id === 'language') {
    opts.lang = e.target.value
    applyLanguage()
    save()
    hudContent()
    updateHUD()
    settings()
    return
  }
  if (!e.target.dataset.opt) return
  const key = e.target.dataset.opt
  opts[key] = e.target.checked
  if (key === 'sound') syncAudio()
  if (key === 'workSync') {
    if (!opts.workSync) game.setWork(false)
    send(opts.workSync ? 'sync-on' : 'sync-off')
  }
  if (Object.values(mailboxes).some((m) => m.opt === key)) {
    $('#letterInfo').hidden = !opts[key]
    $('#prompt').value = instructions()
    if (opts[key]) send(Object.values(mailboxes).find((m) => m.opt === key).request)
  }
  save()
})
document.addEventListener('keydown', (e) => {
  if (interior) {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const k = e.key.toLowerCase()
    keys.add(k)
    if (!e.repeat) interior.key(k)
    e.preventDefault()
    return
  }
  if (arcade && !e.ctrlKey && !e.altKey && !e.metaKey && e.key !== 'Escape') {
    if (!e.repeat) playKey(e.key.toLowerCase())
    e.preventDefault()
    return
  }
  if (modal.open || e.metaKey || e.ctrlKey || e.altKey || !scene) return
  cameraDirty = true
  const k = e.key.toLowerCase()

  if (['a', 'd', 's', 'w', 'q', 'e', 'arrowup', 'arrowleft', 'arrowdown', 'arrowright'].includes(k)) {
    e.preventDefault()
    keys.add(k)
    return
  }
  if (e.repeat) return
  if (['1', '2', '3'].includes(k) && !civil(here())) {
    if (game.duel) game.power(Number(k) - 1)
    else cast(Number(k) - 1)
    return
  }
  if (game.duel) {
    if (k === 'escape') stopFight()
    else if (k === ' ') {
      e.preventDefault()
      game.power()
    }
    return
  }
  if (k === 'f') toggleFlight()
  if (k === ' ') {
    e.preventDefault()
    togglePause()
  }
  if (k === 'm') showMap()
  if (k === 'v') editor()
  if (k === 'j') diary()
  if (k === 'escape') settings()
  if (k === '+' || k === '=') scene.zoom(1.14)
  if (k === '-') scene.zoom(0.87)
})
document.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()))
window.addEventListener('blur', () => {
  keys.clear()
  drag = null
  canvas.classList.remove('dragging')
  save()
})
window.addEventListener('resize', () => {
  scene?.resize()
  clockDirty = true
})
document.addEventListener('visibilitychange', () => {
  if (!host) setHidden(document.hidden)
  if (!document.hidden && host && !hidden) {
    tick(performance.now())
    scene?.resize()
  }
  if (document.hidden) save()
  syncAudio()
})
window.addEventListener('pagehide', save)
canvas.addEventListener('pointerdown', (e) => {
  if (!scene || e.button !== 0 || game.duel) return
  if (opts.sound && audio.paused) syncAudio()
  canvas.setPointerCapture(e.pointerId)
  drag = { x: e.clientX, y: e.clientY, yaw: scene.view.yaw, pitch: scene.view.pitch, moved: false }
  tip.classList.remove('show')
})
canvas.addEventListener('pointermove', (e) => {
  if (!scene || modal.open || game.duel) return
  const x = e.clientX,
    y = e.clientY
  if (drag) {
    const dx = x - drag.x,
      dy = y - drag.y
    if (Math.hypot(dx, dy) > 4) drag.moved = true
    if (drag.moved) {
      cameraDirty = true
      canvas.classList.add('dragging')
      scene.view.yaw = drag.yaw - dx * 0.0054
      scene.view.pitch = drag.pitch + dy * 0.004
    }
    return
  }
  const hit = scene.hit(x, y)
  canvas.style.cursor = hit ? 'pointer' : 'grab'
  if (hit && !hit.agent && hit.action !== 'go') {
    tip.textContent =
      landmarkName(hit.action, phrase(hit.name)) +
      ' · ' +
      (hit.action === 'portal'
        ? translate('Enter')
        : hit.action === 'arcade'
          ? translate('Play')
          : hit.action === 'shop'
            ? translate('Shop')
            : actionTitle(hit.action))
    tip.style.left = Math.max(8, Math.min(innerWidth - 226, x + 16)) + 'px'
    tip.style.top = Math.min(innerHeight - 60, y + 18) + 'px'
    tip.classList.add('show')
  } else tip.classList.remove('show')
})
canvas.addEventListener('pointerup', (e) => {
  if (!drag) return
  const click = !drag.moved
  drag = null
  canvas.classList.remove('dragging')
  if (!click) return
  const hit = scene.hit(e.clientX, e.clientY)
  if (!hit) return
  if (hit.agent) {
    if (hit.agent !== state.focus && game.who(hit.agent)?.realm === here()) together(hit.agent)
    else select(hit.agent)
  } else if (hit.action === 'portal') portal(hit.to)
  else if (['dungeon', 'housing'].includes(hit.action)) runCommand({ do: hit.action })
  else if (['arcade', 'shop'].includes(hit.action)) welcome(hit.action === 'shop')
  else if (hit.seat) seatChooser(hit.seat)
  else if (!permitted(here(), hit.action)) toast(translate('Keep your human disguise.'))
  else {
    manualUntil = performance.now() + 18000
    act(hit.action, hit)
  }
})
canvas.addEventListener('pointercancel', () => {
  drag = null
  canvas.classList.remove('dragging')
})
canvas.addEventListener('pointerleave', () => tip.classList.remove('show'))
canvas.addEventListener(
  'wheel',
  (e) => {
    if (!scene || game.duel) return
    cameraDirty = true
    e.preventDefault()
    scene.zoom(Math.exp(-Math.max(-200, Math.min(e.deltaY, 200)) * 0.0014), e.clientX, e.clientY)
  },
  { passive: false },
)
function start() {
  try {
    scene = createScene(canvas)
    syncPeople()
    hudContent()
    last = performance.now()
    scene.render(0, state.actors, 0, focused(), 1)
    updateHUD()
    document.body.dataset.ok = 'yes'
    $('#start').classList.add('ready')
    setTimeout(() => $('#start').remove(), 850)
    send('ready')
    requestAnimationFrame(loop)
  } catch (e) {
    console.error(e)
    $('#start span').textContent =
      (isEnglish()
        ? 'The 3D scene could not start. Check graphics acceleration and WebGL 2 support. '
        : pt('Could not start 3D graphics. Check graphics acceleration and WebGL 2. ')) + e.message
  }
}
start()
