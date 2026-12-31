// Local opt-in. Clones and CI builds never publish unless enabled by their owner.
import { execFileSync } from 'node:child_process'
import { readFileSync, lstatSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const git = (...args) =>
  execFileSync('git', args, {
    encoding: 'utf8',
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trimEnd()
function settings(key) {
  try {
    return git('config', '--local', '--get', key)
  } catch {
    return ''
  }
}
const types =
  /^(?:src\/[\w/-]+\.(?:js|css|html)|tests\/[\w/-]+(?:\.test)?\.(?:cjs|mjs|js)|windows\/[\w-]+\.(?:cs|manifest|ps1|ico)|assets\/[\w/-]+\.(?:png|mp3|wav|ogg)|docs\/[\w/-]+\.(?:md|png)|scripts\/[\w/-]+\.mjs|AGENTS\.md|README\.md|package\.json|pnpm-(lock|workspace)\.yaml|build\.mjs|install\.ps1|uninstall\.ps1|Install\.cmd)$/
const personal =
  /chatgpt\.com\/dots\?|[a-z]:[\\/]+Users[\\/]+[^\\/\s]+[\\/]|(?:gh[pousr]_|sk-)[a-z0-9_-]{25,}|BEGIN (?:OPENSSH |RSA |EC )?PRIVATE KEY-----|(?:password|access_token|api_key)\s*[:=]\s*["'][^"']{8,}/i
function changes() {
  const tracked = git('diff', '--relative', '--no-renames', '--name-only', '-z', 'HEAD', '--', '.')
  const added = git('ls-files', '--others', '--exclude-standard', '-z', '--', '.')
  return [...new Set([tracked, added].flatMap((s) => s.split('\0')).filter((f) => types.test(f)))].sort()
}
function snapshot(files) {
  return files
    .map((name) => {
      const info = lstatSync(name, { throwIfNoEntry: false })
      if (!info) return 'deleted ' + name
      if (!info.isFile() || info.size > 10 * 1024 * 1024)
        throw Error('Review file before publishing: ' + name)
      if (!/\.(ico|png|mp3|ogg|wav)$/.test(name) && personal.test(readFileSync(name, 'utf8')))
        throw Error('Review private content in ' + name)
      return git('hash-object', '--', name) + ' ' + name
    })
    .join('\n')
}
export function publish() {
  const destination = settings('elfenoffice.publishTo')
  if (!destination || process.env.ELFENOFFICE_NO_PUBLISH === '1') return
  const valid = () =>
    git('branch', '--show-current') === 'main' &&
    git('remote', 'get-url', '--push', 'origin') === destination &&
    !git('diff', '--cached', '--name-only') &&
    !git('ls-files', '-u')
  if (!valid()) {
    console.warn('Automatic publication skipped. Check branch, remote and staged changes.')
    return
  }
  const files = changes()
  if (!files.length) return
  const before = snapshot(files),
    head = git('rev-parse', 'HEAD')
  if (head !== git('rev-parse', 'origin/main'))
    throw Error('Sync local and remote history before automatic publication.')
  execFileSync(process.execPath, ['--test', 'tests/*.test.mjs'], { stdio: 'inherit', windowsHide: true })
  if (!valid() || head !== git('rev-parse', 'HEAD') || before !== snapshot(changes()))
    throw Error('Source changed during checks. Build again.')
  git('add', '--', ...files)
  git('diff', '--cached', '--check')
  const title = process.env.ELFENOFFICE_COMMIT_TITLE || (
    files.length === 1
      ? 'Update ElfenOffice ' + files[0]
      : 'Update ElfenOffice gameplay and supporting files')
  console.log(git('commit', '-m', title, '--', ...files))
  execFileSync('git', ['push', 'origin', 'main'], { stdio: 'inherit', windowsHide: true })
  if (!git('ls-remote', 'origin', 'refs/heads/main').startsWith(git('rev-parse', 'HEAD') + '\t'))
    throw Error('Unverified remote revision')
}
