import { publish } from './scripts/publish.mjs'
import { readFileSync as read, writeFileSync as save, existsSync } from 'node:fs'
import { buildSync } from 'esbuild'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const bundle = buildSync({
  entryPoints: ['src/game.js'],
  logLevel: 'warning',
  bundle: true,
  format: 'iife',
  target: 'es2020',
  minify: true,
  legalComments: 'inline',
  write: false,
}).outputFiles[0].text
const fantasyFonts = ['almendra', 'alegreya']
  .map((family, i) => {
    const font = read(
      'node_modules/@fontsource/' + family + '/files/' + family + '-latin-700-normal.woff2',
      'base64',
    )
    return (
      '@font-face{font-family:' +
      (i ? 'Alegreya' : 'Almendra') +
      ';font-weight:400 1000;font-display:swap;src:url(data:font/woff2;base64,' +
      font +
      ') format("woff2")}'
    )
  })
  .join('')
const fonts =
  fantasyFonts +
  ['nunito/files/nunito-latin-wght-normal', 'caprasimo/files/caprasimo-latin-400-normal']
    .map(
      (file, i) =>
        `@font-face{font-family:${i ? 'Caprasimo' : 'Nunito'};font-weight:${i ? '400' : '200 1000'};font-display:swap;src:url("data:font/woff2;base64,${read('vendor/' + file + '.woff2', 'base64')}") format("woff2")}`,
    )
    .join('')
const sound = ['mp3', 'ogg', 'wav'].find((ext) => existsSync('assets/forest.' + ext))
const source = sound
  ? 'data:audio/' +
    (sound === 'mp3' ? 'mpeg' : sound) +
    ';base64,' +
    read('assets/forest.' + sound, 'base64')
  : ''
const licenses = [
  '../node_modules/@fontsource/almendra/LICENSE',
  '../node_modules/@fontsource/alegreya/LICENSE',
  'THREE-LICENSE.txt',
  'nunito/LICENSE',
  'caprasimo/LICENSE',
]
  .map((p) => read('vendor/' + p, 'utf8'))
  .join('\n\n')
const html = read('src/index.html', 'utf8')
  .replace('/*style*/', () => fonts + '\n' + read('src/styles.css', 'utf8'))
  .replace('/*script*/', () => bundle.replace(/<\/script/gi, '<\\/script'))
  .replaceAll('@@badge@@', 'data:image/png;base64,' + read('assets/badge.png', 'base64'))
  .replace('@@sound@@', source)
  .replace('<!--credits-->', () => '<!--\n' + licenses + '\n-->')
save('ElfenOffice.html', html)
console.log('ElfenOffice.html', Math.round(html.length / 1024) + ' KB')
publish()
