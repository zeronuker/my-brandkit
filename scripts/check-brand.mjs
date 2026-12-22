// Brand check: flags hand-typed colours and fonts, and browser-native dropdowns / date fields (DESIGN.md
// sections 1-3). Run from an app's root:
//   node brand-kit/scripts/check-brand.mjs         only lines new or changed against the live branch
//   node brand-kit/scripts/check-brand.mjs --all   everything in src/ (shows old ones too)
// A line that is meant to be fixed (weather colours and the like) is skipped by writing brand-ok on it.
// It cannot judge animations or looks.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
const lines = (text) => text.split('\n').filter(Boolean)

const SOURCE = /^src\/.*\.(jsx?|css)$/
// Exports and meaning-carrying colours: DESIGN.md sections 1 and 2.
const EXEMPT = /(\.test\.js$|logbookPdf|routeMap|MapExportModal|mapBase|briefingPdfRender|mapPicture|metarSeverity|Snapshot\.js$)/
const wanted = (file) => SOURCE.test(file) && !EXEMPT.test(file)

const RULES = [
  ['colour typed by hand', /(?<=['"`\s:(,])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?)\(\s*\d/i],
  ['font typed by hand', /font-?family\s*:\s*(?!['"`]?\s*(?:var\(|inherit))['"`]?\s*[a-z]/i],
  ['browser dropdown (use @brand/Select)', /<select[\s>]/],
  ['browser date field (use @brand/DatePicker)', /type\s*=\s*\{?['"]date['"]/],
]

function findings(file, number, text) {
  if (text.includes('brand-ok')) return []
  // A fallback inside var(--x, #fff) still comes from the token.
  const code = text.replace(/var\(\s*--[\w-]+\s*,[^()]*(?:\([^()]*\))?[^()]*\)/g, 'var(--x)')
  return RULES.filter(([, rule]) => rule.test(code))
    .map(([what]) => `${file}:${number}  ${what}\n    ${text.trim().slice(0, 120)}`)
}

const wholeFile = (file) => readFileSync(file, 'utf8').split('\n').map((text, i) => [file, i + 1, text])

function changedLines() {
  const live = ['origin/main', 'origin/master'].find((ref) => {
    try { git('rev-parse', '--verify', '--quiet', ref); return true } catch { return false }
  })
  if (!live) throw new Error('No origin/main or origin/master found. Fetch it first, or use --all.')
  const base = git('merge-base', 'HEAD', live).trim()
  const out = []
  let file, number
  for (const line of git('diff', '-U0', '--no-color', '--no-ext-diff', base, '--', 'src').split('\n')) {
    if (line.startsWith('+++ ')) file = line.slice(6)
    else if (line.startsWith('@@')) number = Number(line.match(/\+(\d+)/)[1])
    else if (line.startsWith('+') && wanted(file)) out.push([file, number++, line.slice(1)])
  }
  // Brand-new files git does not track yet.
  for (const f of lines(git('ls-files', '--others', '--exclude-standard', 'src')).filter(wanted)) out.push(...wholeFile(f))
  return out
}

const all = process.argv.includes('--all')
const checked = all ? lines(git('ls-files', 'src')).filter(wanted).flatMap(wholeFile) : changedLines()
const found = checked.flatMap(([file, number, text]) => findings(file, number, text))

if (found.length) console.log(found.join('\n'))
console.log(`\nBrand check: ${found.length} to look at in ${checked.length} ${all ? '' : 'changed '}lines.`)
process.exitCode = found.length ? 1 : 0
