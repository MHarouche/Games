import { buildSync } from 'esbuild'
import { readFileSync as read, writeFileSync as write } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
const target = resolve(process.argv[2] || 'Atelier.local.html')
process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const js = buildSync({
  entryPoints: ['src/atelier/viewer.js'],
  target: 'es2022',
  format: 'iife',
  bundle: true,
  write: false,
  minify: true,
}).outputFiles[0].text
const html = read('src/atelier/viewer.html', 'utf8')
const fonts = ['almendra', 'alegreya']
  .map(
    (name, i) =>
      '@font-face{font-family:' +
      name +
      ';font-weight:400 900;src:url(data:font/woff2;base64,' +
      read('node_modules/@fontsource/' + name + '/files/' + name + '-latin-700-normal.woff2', 'base64') +
      ')}',
  )
  .join('')
const credits = [
  'vendor/THREE-LICENSE.txt',
  ...['almendra', 'alegreya'].map((k) => 'node_modules/@fontsource/' + k + '/LICENSE'),
]
  .map((file) => read(file, 'utf8'))
  .join('\n')
write(
  target,
  html
    .replace('/*fonts*/', () => fonts)
    .replace('/*code*/', () => js.replace(/<\/script/gi, '<\\/script')) +
    '\n<!--' +
    credits +
    '-->',
)
console.log('Built', target)
