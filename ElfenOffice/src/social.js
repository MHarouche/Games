import { civil } from './realms.js'
import { isEnglish } from './language.js'
import { linesPT } from './locales/social-pt-BR.js'

export const pairKey = (a, b) => [a.id, b.id].sort().join('|')
export const socialTypes = ['talk', 'life', 'hug', 'date', 'argue', 'gather', 'spar', 'perform', 'twirl']
export const canSocialize = (realm, id) =>
  !civil(realm) || ['talk', 'life', 'hug', 'date', 'argue'].includes(id)
export const bonds = (state, a, b) =>
  state.bonds[pairKey(a, b)] || { history: [], affection: 0, tension: false, dates: 0 }
export const phrase = (key) => (isEnglish() ? key : linesPT[key] || key)
export const names = {
  talk: 'Chat',
  life: 'Talk about life',
  hug: 'Hug',
  date: 'Go on a date',
  argue: 'Disagree',
  gather: 'Pick fruit together',
  spar: 'Play fight',
  perform: 'Show off magic',
  twirl: 'Spin together',
}
const pick = (a) => a[Math.floor(Math.random() * a.length)]
// A shared memory changes both what the pair chooses and what they say next.
export function chooseMeeting(state, p, q) {
  const bond = bonds(state, p, q)
  const affinity = state.friends[pairKey(p, q)] || 0
  const deck = ['talk', 'life', 'talk', 'twirl', 'spar', 'perform', 'gather']
  if (affinity) deck.push('hug', 'argue', 'hug')
  if (bond.tension) return pick(['hug', 'life', 'talk'])
  if (affinity >= 3 && bond.affection >= 2) deck.push('date', 'date')
  if (p.energy < 38 || q.energy < 38) deck.push('gather', 'hug', 'life')
  const last = bond.history.at(-1)
  return pick(deck.filter((k) => k !== last && canSocialize(p.realm, k)))
}
const scenes = {
  talk: [
    [
      'I saved a seat for you.',
      'By the window?',
      'Of course. You like watching the rain.',
      'You remembered!',
    ],
    [
      'I almost sent a blank report.',
      'I did that yesterday.',
      'What did you call it?',
      'A moment of silence.',
    ],
    [
      'I found a note in my book.',
      'Was it a shopping list?',
      'Three apples and a tiny crown.',
      'Oh! That book is mine.',
    ],
    [
      'What should we call our team?',
      'The Last Biscuit.',
      'But there are two of us.',
      'Exactly. We have to share.',
    ],
  ],
  life: [
    [
      'Do you ever miss home?',
      'Only when I smell fresh bread.',
      'We could learn to bake.',
      'I will bring the flour tomorrow.',
    ],
    [
      'What would you do with a year off?',
      'Draw every place we visit.',
      'Would you draw me too?',
      'On the very first page.',
    ],
    [
      'I made a mistake at work.',
      'Did anyone get hurt?',
      'No. I was just embarrassed.',
      'Then we can laugh about it together.',
    ],
    [
      'Sometimes I need a quiet day.',
      'Want company for that?',
      'Even if we say nothing?',
      'Especially then.',
    ],
  ],
  hug: [
    ['Can I have a hug?', 'Come here!', 'That helped.', 'Any time.'],
    ['You seem tired. A hug?', 'A long one, please.', 'Better?', 'Much better.'],
  ],
  date: [
    ['Want to go on a date?', 'I was about to ask you!', 'How about tea at sunset?', 'It’s a date. ♥'],
    ['Coffee, just the two of us?', 'Is this a date?', 'If you want it to be.', 'Yes. I really do. ♥'],
  ],
  again: [
    [
      'Same time as our last date?',
      'I still have the flower you gave me.',
      'I pressed mine in a book.',
      'Save the next page for us. ♥',
    ],
  ],
  argue: [
    [
      'You changed our plan again.',
      'I thought it would save time.',
      'I wish you had asked me.',
      'You’re right. Let’s take a moment.',
    ],
    [
      'You took the last biscuit!',
      'I thought you were done.',
      'I was saving it.',
      'I owe you one. Maybe two.',
    ],
  ],
  repair: [
    [
      'I keep thinking about our argument.',
      'I’m sorry I didn’t listen.',
      'Can we try again?',
      'Of course. We’re a team.',
    ],
  ],
  gather: [
    [
      'I’ll take the high branches.',
      'I have the basket!',
      'Taste this one.',
      'So sweet! Let’s save the rest.',
    ],
    [
      'Which fruit is the ripest?',
      'The one with rosy cheeks.',
      'Like this apple?',
      'Exactly! Take a bite.',
    ],
  ],
  spar: [['Ready for a practice round?', 'Only if we go easy!', 'Ha! Missed me!', 'Call it a draw?']],
  perform: [['I learned a new spell.', 'Show me!', 'Watch the circles.', 'Now it’s my turn!']],
  twirl: [['Follow my lead!', 'One, two, three…', 'Another spin!', 'The trees are dancing too!']],
  dardalo: [
    [
      'Did you hear the brook?',
      'It sounds like a lullaby.',
      'Want to sit by the bridge?',
      'After we pick a few apples.',
    ],
  ],
  shinoa: [
    [
      'There are lights under the ice.',
      'I counted seven.',
      'Eight. Look by your boots!',
      'That one is a reflection of you.',
    ],
  ],
  krypta: [
    [
      'The lava is bubbling again.',
      'Perfect for toasting marshmallows.',
      'I brought a whole bag.',
      'I knew we would get along.',
    ],
  ],
  fairylimer: [
    [
      'Your wings are showing.',
      'What? Where?',
      'Just kidding. Nice blazer.',
      'I almost spilled my coffee.',
    ],
  ],
  tired: [
    [
      'You’ve been working for hours.',
      'I lost track of time.',
      'Shall we take a break?',
      'Only if you stay.',
    ],
  ],
}
export function dialogue(state, p, q, kind) {
  const bond = bonds(state, p, q)
  let theme = kind
  if (bond.tension && ['life', 'hug', 'talk'].includes(kind)) theme = 'repair'
  else if (kind === 'date' && bond.dates) theme = 'again'
  else if (kind === 'talk' && q.energy < 35) theme = 'tired'
  else if (kind === 'talk' && Math.random() < 0.42) theme = p.realm
  const options = scenes[theme].filter((s) => s[0] !== bond.opener)
  return pick(options.length ? options : scenes[theme])
}
export function remember(state, p, q) {
  const key = pairKey(p, q),
    bond = bonds(state, p, q),
    kind = p.social
  state.bonds[key] = bond
  bond.opener = p.conversation[0]
  bond.affection = Math.min(
    10,
    Math.max(0, bond.affection + (kind === 'argue' ? -1 : kind === 'hug' ? 2 : 1)),
  )
  if (kind === 'date') bond.dates++
  if (kind === 'argue') bond.tension = true
  else if (['hug', 'life', 'talk'].includes(kind)) bond.tension = false
  bond.history = [...bond.history.slice(-4), kind]
  state.friends[key] = (state.friends[key] || 0) + 1
}
