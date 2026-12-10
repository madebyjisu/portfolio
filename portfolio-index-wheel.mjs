import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const marker = 'INDEX_WHEEL_DIRECT_V4'
const file = path.resolve('src/hooks/useChapterScroll.js')
try {
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'))
    if (pkg.name !== 'portfolio') throw new Error('Run in the portfolio project root.')
    const raw = fs.readFileSync(file, 'utf8')
    let source = raw.replace(/\r\n/g, '\n')
    if (source.includes(marker)) {
        console.log('Already applied. No changes needed.')
    } else {
        if (!source.includes('CHAPTER_SCROLL_V2') || !source.includes('INDEX_HOVER_PREVIEW_V3')) {
            throw new Error('Apply the previous scroll and INDEX fixes first.')
        }
        function replace(before, after) {
            const i = source.indexOf(before)
            if (i < 0 || source.indexOf(before, i + before.length) >= 0) throw new Error('Unexpected source: ' + before.slice(0, 90))
            source = source.slice(0, i) + after + source.slice(i + before.length)
        }
        replace('        const getSectionY = id => {', `        // ${marker}: no gesture cooldown while the completed INDEX is displayed.
        const isIndexPosition = (intro, y = window.scrollY) => {
            if (!intro) return false
            const timeline = intro.animation
            const duration = timeline?.duration()
            const ready = timeline?.labels?.indexReady
            if (!duration || !Number.isFinite(ready)) return false
            const readyY = intro.start + (intro.end - intro.start) * ready / duration
            return y >= readyY - tolerance && y <= intro.end + tolerance
        }
        const getSectionY = id => {`)
        replace('            const worksY = getSectionY(\'works\')', `            if (isIndexPosition(intro, y)) {
                const target = dir > 0 ? getSectionY('about') : 0
                if (Number.isFinite(target)) moveTo(target, intro)
                return
            }
            const worksY = getSectionY('works')`)
        replace(`            // Consume all momentum packets from the same gesture, even after the tween ends.
            if (moving || consumed || now < blockedUntil) {
                consumed = true
                return
            }`, `            // Do not queue transitions while a tween is moving. At INDEX, allow
            // subsequent wheel input immediately, regardless of prior gesture state.
            const atIndex = !moving && isIndexPosition(getIntro())
            if (moving || (!atIndex && (consumed || now < blockedUntil))) {
                consumed = true
                return
            }
            if (atIndex && consumed) {
                consumed = false
                accumulated = 0
                direction = 0
            }`)
        if (process.argv.includes('--check')) {
            console.log('Check passed: src/hooks/useChapterScroll.js')
        } else {
            const backup = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-index-wheel-'))
            fs.writeFileSync(path.join(backup, 'useChapterScroll.js'), raw)
            fs.writeFileSync(file, raw.includes('\r\n') ? source.replace(/\n/g, '\r\n') : source)
            console.log('Updated: src/hooks/useChapterScroll.js')
            console.log('Backup: ' + backup)
        }
    }
} catch (e) {
    console.error('Patch stopped: ' + e.message)
    process.exitCode = 1
}
