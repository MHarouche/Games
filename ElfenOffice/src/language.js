import { isEnglish, tr } from './locales/pt-BR.js'
export { isEnglish, tr, language } from './locales/pt-BR.js'
// Localize the interface at creation time. Never modify character names or inputs.
export function localize(root) {
  if (!isEnglish()) return
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) {
    const node = walk.currentNode
    if (
      node.parentElement.matches(
        'textarea,.portrait b,.friend[data-id] span,.preview b,[data-player-name]',
      )
    )
      continue
    node.nodeValue = tr(node.nodeValue)
  }
  for (const el of root.querySelectorAll('[title],[aria-label],[alt]')) {
    if (el.matches('[data-id]')) continue
    for (const key of ['title', 'aria-label', 'alt'])
      if (el.hasAttribute(key)) el.setAttribute(key, tr(el.getAttribute(key)))
  }
}
