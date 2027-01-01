import { palettes } from './craft.js'
const labels = {
  body: ['Corpo inteiro', 'Full body'],
  face: ['Rosto', 'Face'],
  office: ['Escritório', 'Office'],
  idle: ['Repouso', 'Idle'],
  walk: ['Caminhar', 'Walk'],
  spin: ['Pirueta', 'Twirl'],
  spell: ['Magia', 'Spell'],
  fly: ['Voar', 'Fly'],
  pause: ['Pausar', 'Pause'],
  play: ['Continuar', 'Resume'],
  reset: ['Centralizar', 'Reset camera'],
  full: ['Tela cheia', 'Full screen'],
  hint: ['Arraste para girar  ·  Use a roda para ampliar', 'Drag to turn  ·  Scroll to zoom'],
  fairy: ['Fada', 'Fairy'],
  elf: ['Elfa', 'Elf'],
  vampire: ['Vampiro', 'Vampire'],
  title0: ['Rosa da aurora', 'Dawn rose'],
  title1: ['Canção dos bosques', 'Woodland song'],
  title2: ['Luar carmesim', 'Crimson moon'],
}
const icons = {
  full: 'M9 4H4v5m0 6v5h5m6 0h5v-5m0-6V4h-5',
  reset: 'M3 10a9 9 0 1 1 1.7 7M3 4v6h6',
  pause: 'M8 5v14m8-14v14',
  play: 'M6 4l13 8-13 8Z',
  idle: 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12ZM17 4v6m-3-3h6',
  walk: 'M13 3a1.5 1.5 0 1 0 .01 0M4 12l3-5h5l4 4h4m-8-4-2 7 5 2v6M9 18l-4 4',
  spin: 'M8 9a6 4 0 1 1 8 0q-4 3-4 12m-4-8q-9-1-5-5m13 5q9-1 5-5M9 7l-1 3-4-1',
  spell: 'M12 1C10 9 9 10 2 12c7 2 8 3 10 11 2-8 3-9 10-11-7-2-8-3-10-11Zm6 0v6m-3-3h6',
  fly: 'M4 20q-3-7 2-10l15-7q-1 6-11 10l8-2q-1 4-9 6l5 1q-3 3-10 2Z',
  0: 'M11 14C0 10 2 2 3 3q9 2 9 9 0-7 9-9 1 7-8 11 8 0 6 7-6 0-7-7-1 7-7 7-2-7 6-7Z',
  1: 'M2 21L16 8m-9 9C1 5 15 5 21 3c-2 8-2 17-14 14Z',
  2: 'M12 21Q9 12 2 15 3 6 10 4l2 5 2-5q7 2 8 11-7-3-10 6Z',
}
const icon = (key) =>
  icons[key] ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[key] + '"/></svg>' : ''
export function controls(state, select) {
  const main = document.querySelector('main')
  let en = false
  const word = (k) => labels[k][en ? 1 : 0]
  function update() {
    document.documentElement.lang = en ? 'en' : 'pt-BR'
    document.body.classList.toggle('portrait', state.mode === 'face')
    const p = palettes[state.selected]
    document.body.classList.toggle('office', state.mode === 'office')
    document.body.style.setProperty('--accent', p.aura)
    function choice(k, active = false, inner = '', extra = '') {
      const label = labels[k] ? word(k) : palettes[k]?.name || 'Idioma / Language'
      return (
        '<button aria-label="' +
        label +
        '" title="' +
        label +
        '" data-key="' +
        k +
        '" class="' +
        (active ? 'active' : '') +
        '" ' +
        extra +
        '>' +
        (inner || icon(k) + word(k)) +
        '</button>'
      )
    }
    const play = state.playing ? 'pause' : 'play'
    main.innerHTML =
      '<div class="brand"><h1>ElfenOffice</h1><small>Atelier　✦　B1</small></div>' +
      '<div class="views">' +
      ['body', 'face', 'office'].map((k) => choice(k, state.mode === k)).join('') +
      '</div>' +
      '<div class="tools">' +
      choice('lang', false, en ? 'PT' : 'EN') +
      choice('reset', false, icon('reset')) +
      choice('full', false, icon('full')) +
      '</div>' +
      '<div class="info"><small>' +
      word(['fairy', 'elf', 'vampire'][state.selected]) +
      '</small><h2>' +
      p.name +
      '</h2><i></i><em>' +
      word('title' + state.selected) +
      '</em></div>' +
      '<div class="actors">' +
      palettes
        .map((q, i) =>
          choice(
            i,
            i === state.selected,
            icon(i) + '<span>' + q.name + '</span>',
            'style="--c:' + q.trim + '"',
          ),
        )
        .join('') +
      '</div>' +
      '<div class="controls"><div class="tabs">' +
      ['idle', 'walk', 'spin', 'spell', ...(state.selected === 1 ? [] : ['fly'])]
        .map((k) => choice(k, k === state.action))
        .join('') +
      '</div>' +
      choice(play, false, icon(play)) +
      '</div><p class="hint">' +
      word('hint') +
      '</p>'
  }
  function pick(k) {
    if (k === 'lang') en = !en
    else if (k === 'full') {
      if (document.fullscreenElement) document.exitFullscreen()
      else document.documentElement.requestFullscreen().catch(() => {})
    } else select(k)
    update()
  }
  main.onclick = (e) => {
    const b = e.target.closest('button')
    if (b) pick(b.dataset.key)
  }
  addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return
    if (e.key === ' ') {
      e.preventDefault()
      pick('pause')
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft')
      pick(String((state.selected + (e.key === 'ArrowRight' ? 1 : 2)) % 3))
    if (['1', '2', '3'].includes(e.key)) pick(['body', 'face', 'office'][Number(e.key) - 1])
  })
  update()
}
