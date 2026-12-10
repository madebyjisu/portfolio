import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const root = process.cwd()
const check = process.argv.includes('--check')
const marker = 'SKILL_AUTOPLAY_V1'
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
if (pkg.name !== 'portfolio') throw new Error('Run this in the portfolio project root.')
const files = ['src/sections/Skill.jsx', 'src/sections/scss/Skill.scss', 'src/hooks/useChapterScroll.js']
const original = files.map(file => fs.readFileSync(path.join(root, file), 'utf8'))
const marked = original.map(source => source.includes(marker))
if (marked.every(Boolean)) { console.log('Already applied: SKILL autoplay.'); process.exit(0) }
if (marked.some(Boolean)) throw new Error('Partial prior update detected. Restore the three files or inspect them before retrying.')
function replace(source, anchor, next, label) {
    const count = source.split(anchor).length - 1
    if (count !== 1) throw new Error(`${label}: expected one match, found ${count}. No files changed.`)
    return source.replace(anchor, next)
}
const eols = original.map(source => source.includes('\r\n') ? '\r\n' : '\n')
let [jsx, scss, hook] = original.map(source => source.replace(/\r\n/g, '\n'))
const start = jsx.indexOf('    const triggerRef = useRef(null)')
const end = jsx.indexOf('\n    return (\n        <section', start)
if (start < 0 || end < 0 || !jsx.slice(start, end).includes("id: 'skill-cards'") || !jsx.slice(start, end).includes('const moveNextCard =')) throw new Error('Unexpected Skill.jsx controller. No files changed.')
const controller = `    // SKILL_AUTOPLAY_V1: the card track and the page scroll are independent.
    useGSAP(() => {
        const section = sectionRef.current
        const track = trackRef.current
        if (!section || !track) return

        const mm = gsap.matchMedia(section)
        mm.add('(min-width: 1280px) and (prefers-reduced-motion: no-preference)', () => {
            const cards = Array.from(track.querySelectorAll('.skill-card'))
            const count = skills.length
            const interval = 3500 // milliseconds between slide starts
            const transition = 0.65 // seconds
            let active = 0
            let visible = false
            let hovered = false
            let focused = false
            let timer = null
            let tween = null
            let disposed = false

            // [last clone, ...real cards, first clone, second clone]
            const position = index => -(cards[index + 1].offsetTop - cards[1].offsetTop)
            const canPlay = () => !disposed && visible && !hovered && !focused && !document.hidden
            const clearTimer = () => {
                if (timer !== null) window.clearTimeout(timer)
                timer = null
            }
            const snap = () => {
                tween?.kill()
                tween = null
                active %= count
                gsap.set(track, { y: position(active) })
            }
            const schedule = () => {
                clearTimer()
                if (canPlay()) timer = window.setTimeout(advance, interval)
            }
            function advance() {
                timer = null
                if (!canPlay()) return
                active += 1
                tween = gsap.to(track, {
                    y: position(active),
                    duration: transition,
                    ease: 'power2.inOut',
                    overwrite: 'auto',
                    onComplete: () => {
                        tween = null
                        // The clones show exactly the same neighbors as the real first card.
                        if (active === count) {
                            active = 0
                            gsap.set(track, { y: position(0) })
                        }
                    },
                })
                schedule()
            }
            const sync = () => {
                clearTimer()
                if (!canPlay()) {
                    if (tween) snap()
                } else schedule()
            }
            const observer = new IntersectionObserver(([entry]) => {
                visible = entry.isIntersecting && entry.intersectionRatio >= 0.45
                sync()
            }, { threshold: [0, 0.45] })
            const resize = new ResizeObserver(() => {
                snap()
                sync()
            })
            const enter = () => { hovered = true; sync() }
            const leave = () => { hovered = false; sync() }
            const focus = () => { focused = true; sync() }
            const blur = () => { focused = false; sync() }
            const onVisibility = () => sync()

            snap()
            observer.observe(section)
            resize.observe(track)
            track.addEventListener('pointerenter', enter)
            track.addEventListener('pointerleave', leave)
            track.addEventListener('focusin', focus)
            track.addEventListener('focusout', blur)
            document.addEventListener('visibilitychange', onVisibility)

            return () => {
                disposed = true
                clearTimer()
                tween?.kill()
                observer.disconnect()
                resize.disconnect()
                track.removeEventListener('pointerenter', enter)
                track.removeEventListener('pointerleave', leave)
                track.removeEventListener('focusin', focus)
                track.removeEventListener('focusout', blur)
                document.removeEventListener('visibilitychange', onVisibility)
                gsap.set(track, { clearProps: 'transform' })
            }
        })
        return () => mm.revert()
    }, { scope: sectionRef })

    // The button now goes directly to the next chapter.
    const moveNextCard = () => scrollToChapter('works')
`
jsx = jsx.slice(0, start) + controller + jsx.slice(end)
jsx = replace(jsx, `                            {/* 하단에 보이는 첫 번째 카드 */}
                            <SkillCard
                                skill={skills[0]}
                                duplicate
                            />`, `                            {/* Loop clones: the next card is also visible at the wrap. */}
                            <SkillCard
                                skill={skills[0]}
                                duplicate
                            />
                            <SkillCard
                                skill={skills[1]}
                                duplicate
                            />`, 'SKILL loop clones')
// Keyboard focus can pause the auto-moving track without a visual redesign.
jsx = replace(jsx, '                            className="skill-card-track"', '                            className="skill-card-track"\n                            tabIndex={0}\n                            aria-label="기술 카드 목록 (포커스 시 자동 이동 일시정지)"', 'SKILL focus')
scss = replace(scss, '    min-height: calc(300svh - #{$header-height});', '    // SKILL_AUTOPLAY_V1: one viewport, independent of the number of cards.\n    min-height: calc(100svh - #{$header-height});', 'SKILL section height')
scss = replace(scss, '        position: sticky;\n        top: $header-height;', '        position: relative;\n        top: auto;', 'SKILL viewport')
const oldStops = `            const skill = ScrollTrigger.getById('skill-cards')
            if (skill && Number.isFinite(skill.start) && Number.isFinite(skill.end)) {
                list.push(clamp(skill.start), clamp((skill.start + skill.end) / 2), clamp(skill.end))
            } else addSection('skill')`
hook = replace(hook, oldStops, `            // SKILL_AUTOPLAY_V1: exactly one SKILL chapter stop.
            const skillY = sectionY('skill')
            if (Number.isFinite(skillY)) list.push(skillY)`, 'chapter stops')
const updated = [jsx, scss, hook].map((source, i) => eols[i] === '\r\n' ? source.replace(/\n/g, '\r\n') : source)
for (let i = 0; i < files.length; i++) console.log(`${check ? 'CHECK OK' : 'UPDATE'}: ${files[i]}`)
if (check) { console.log('READY: 3 files. No files changed.'); process.exit(0) }
const backup = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-skill-backup-'))
for (let i = 0; i < files.length; i++) { const target = path.join(backup, files[i]); fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, original[i]) }
try { for (let i = 0; i < files.length; i++) fs.writeFileSync(path.join(root, files[i]), updated[i]) }
catch (error) { for (let i = 0; i < files.length; i++) fs.writeFileSync(path.join(root, files[i]), original[i]); throw error }
console.log('UPDATED: 3 files. Backup:', backup)
