export const properties = {
  dardalo: ['Wisteria cottage', 'Chalé das glicínias', 65],
  shinoa: ['Aurora lodge', 'Refúgio da aurora', 95],
  krypta: ['Garnet manor', 'Solar de granada', 125],
  fairylimer: ['Skyline loft', 'Cobertura das estrelas', 155],
}
// Frame, fabric, piping and accent in each collection.
export const collections = {
  blossom: ['Rose garden', 'Jardim de rosas', '#b56a69', '#f584b6', '#ffedc3', '#a9df9c'],
  polar: ['Winter palace', 'Palácio do inverno', '#6b77af', '#67cce7', '#f6f6ff', '#bf9aff'],
  dusk: ['Velvet eclipse', 'Eclipse de veludo', '#482858', '#a8376a', '#ffc16e', '#ee775c'],
  honey: ['Honey oak', 'Carvalho e mel', '#915834', '#e9ae55', '#fff0c8', '#69be8c'],
  sage: ['Botanical', 'Botânica', '#416b60', '#8cc196', '#fff4cb', '#ec9276'],
}
export const pieces = {
  bed: ['Canopy bed', 'Cama com dossel', 32, 2, 2],
  couch: ['Settee', 'Sofá', 24, 2, 1],
  lamp: ['Star lamp', 'Luminária estelar', 10, 1, 1],
  library: ['Bookcase', 'Estante', 19, 2, 1],
  plant: ['Orchid', 'Orquídea', 7, 1, 1],
  table: ['Tea table', 'Mesa de chá', 16, 2, 1],
  rug: ['Medallion rug', 'Tapete de medalhão', 12, 2, 2],
  chair: ['Armchair', 'Poltrona', 14, 1, 1],
  screen: ['Folding screen', 'Biombo', 17, 2, 1],
  vanity: ['Dressing table', 'Penteadeira', 26, 2, 1],
}
export function item(id) {
  const [set, key, extra] = id.split('/')
  if (!Object.hasOwn(collections, set) || !Object.hasOwn(pieces, key) || extra !== undefined) return null
  const data = pieces[key]
  return { id, set, key, price: data[2] + Object.keys(collections).indexOf(set), w: data[3], h: data[4] }
}
export function purchaseHouse(state, realm) {
  if (!Object.hasOwn(properties, realm) || state.houses[realm] || state.coins < properties[realm][2])
    return false
  state.coins -= properties[realm][2]
  state.houses[realm] = []
  return true
}
export function buyPiece(state, id) {
  const row = item(id)
  if (!row || state.coins < row.price) return false
  state.coins -= row.price
  state.furniture[id] = (state.furniture[id] || 0) + 1
  return true
}
export function footprint({ id, x, z, rot }) {
  const { w, h } = item(id)
  const width = rot % 2 ? h : w,
    depth = rot % 2 ? w : h
  return {
    x,
    z,
    right: x + width,
    bottom: z + depth,
    cx: (x + width / 2 - 4) * 1.6,
    cz: (z + depth / 2 - 3) * 1.6,
  }
}
export function fits(room, p, index = -1) {
  if (
    !room ||
    !item(p.id) ||
    ![p.x, p.z, p.rot, index].every(Number.isInteger) ||
    p.rot < 0 ||
    p.rot > 3 ||
    index < -1 ||
    index >= room.length
  )
    return false
  const a = footprint(p)
  return (
    a.x >= 0 &&
    a.z >= 0 &&
    a.right <= 8 &&
    a.bottom <= 6 &&
    !room.some((q, i) => {
      if (i === index || (item(q.id).key === 'rug') !== (item(p.id).key === 'rug')) return false
      const b = footprint(q)
      return a.x < b.right && a.right > b.x && a.z < b.bottom && a.bottom > b.z
    })
  )
}
export function place(state, realm, p, index = -1) {
  const room = state.houses[realm]
  if (!fits(room, p, index)) return false
  if (index >= 0) {
    if (room[index].id !== p.id) return false
    room[index] = { ...p }
  } else {
    if (!(state.furniture[p.id] > 0)) return false
    state.furniture[p.id]--
    room.push({ ...p })
  }
  return true
}
export function storePiece(state, realm, index) {
  const room = state.houses[realm]
  if (!Number.isInteger(index) || !room?.[index]) return false
  const [{ id }] = room.splice(index, 1)
  state.furniture[id] = (state.furniture[id] || 0) + 1
  return true
}
