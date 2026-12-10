import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

// Only change the selected accent text styles. Keep existing graphic colors.
const root = process.cwd()
const check = process.argv.includes('--check')
const marker = 'accent/coral-text'
const files = [
  'src/styles/_variables.scss',
  'src/components/scss/Header.scss',
  'src/sections/scss/Index.scss',
  'src/sections/scss/Works.scss',
  'src/sections/scss/Contact.scss',
  'src/pages/scss/ProjectDetailPage.scss',
]
const oldColor = /\bcolor:\s*\$color-accent(?:-text)?;/g
const deep = 'color: $color-accent-text;'

function replaceTextColor(source, expected, label) {
  const matches = [...source.matchAll(oldColor)].filter(m => !/[\w-]/.test(source[m.index - 1] || ''))
  if (matches.length !== expected) throw new Error(`${label}: expected ${expected} text color(s), found ${matches.length}`)
  // Work backward so string positions stay valid.
  for (const m of matches.reverse()) source = source.slice(0, m.index) + deep + source.slice(m.index + m[0].length)
  return source
}
function splitAt(source, token, label) {
  const i = source.indexOf(token)
  if (i < 0 || source.indexOf(token, i + token.length) >= 0) throw new Error(`${label}: cannot identify unique ${token}`)
  return [source.slice(0, i), source.slice(i)]
}
function addVariable(source) {
  if (source.includes(marker) || source.includes('$color-accent-text:')) {
    if (!/['"]accent\/coral-text['"]:\s*#A94030\b/i.test(source) || !/\$color-accent-text:\s*map\.get\(\$colors,\s*['"]accent\/coral-text['"]\);/.test(source)) throw new Error('Existing text accent differs; no files changed.')
    return source
  }
  const eol = source.includes('\r\n') ? '\r\n' : '\n'
  const mapEntry = /^([ \t]*)'accent\/coral':\s*#FF654F,([ \t]*)(\r?)$/mi
  const alias = /^(\$color-accent:\s*map\.get\(\$colors,\s*'accent\/coral'\);)([ \t]*)(\r?)$/m
  if (!mapEntry.test(source) || !alias.test(source)) throw new Error('Cannot identify original accent tokens; no files changed.')
  source = source.replace(mapEntry, (line, indent, trailing, cr) => line.slice(0, line.length - cr.length) + eol + indent + "'accent/coral-text': #A94030," + cr)
  source = source.replace(alias, (line, decl, trailing, cr) => line.slice(0, line.length - cr.length) + eol + "$color-accent-text: map.get($colors, 'accent/coral-text');" + cr)
  return source
}

const transforms = [
  addVariable,
  s => replaceTextColor(s, 1, 'Header hover/active'),
  s => replaceTextColor(s, 1, 'INDEX track hover'),
  s => { const [before, after] = splitAt(s, '.project-discipline {', 'WORKS'); return before + replaceTextColor(after, 2, 'WORKS project labels/link hover') },
  s => replaceTextColor(s, 1, 'CONTACT greeting'),
  s => { const [before, after] = splitAt(s, '.detail-project-navigation {', 'Project detail'); return replaceTextColor(before, 3, 'Detail label/back/navigation') + after },
]

try {
  if (!fs.existsSync(path.join(root, 'package.json'))) throw new Error('Run from the portfolio project root (package.json).')
  const edits = files.map((file, i) => {
    const full = path.join(root, file)
    const before = fs.readFileSync(full, 'utf8')
    const after = transforms[i](before)
    return { file, full, before, after }
  })
  const changed = edits.filter(e => e.before !== e.after)
  for (const e of edits) console.log(`${e.before === e.after ? 'ALREADY OK' : 'READY'}  ${e.file}`)
  if (check) console.log(`Check passed: ${changed.length} file(s) to update. No files written.`)
  else if (!changed.length) console.log('Already applied. Nothing changed.')
  else {
    const backup = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-color-backup-'))
    for (const e of changed) {
      const dest = path.join(backup, e.file)
      fs.mkdirSync(path.dirname(dest), { recursive: true })
      fs.writeFileSync(dest, e.before, 'utf8')
    }
    const attempted = []
    try {
      for (const e of changed) {
        attempted.push(e)
        fs.writeFileSync(e.full, e.after, 'utf8')
      }
    } catch (error) {
      for (const e of attempted) fs.writeFileSync(e.full, e.before, 'utf8')
      throw error
    }
    console.log(`Updated ${changed.length} file(s). Backup: ${backup}`)
    console.log('Next: npm run build')
  }
} catch (error) {
  console.error(`STOP: ${error.message}`)
  process.exitCode = 1
}
