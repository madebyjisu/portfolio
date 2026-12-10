import { useEffect } from 'react'
import { gsap, ScrollTrigger } from './gsap.js'

// CHAPTER_SCROLL_V2 / INDEX_HOVER_PREVIEW_V3: one owner for desktop chapter movement.
const navigationEvent = 'portfolio:chapter-navigate'
const desktopQuery = '(min-width: 1280px) and (prefers-reduced-motion: no-preference)'

export function scrollToChapter(target) {
    const event = new CustomEvent(navigationEvent, {
        detail: { target }, cancelable: true,
    })
    if (!window.dispatchEvent(event)) return

    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant' : 'smooth'
    if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior })
    } else {
        document.getElementById(target)?.scrollIntoView({ behavior, block: 'start' })
    }
}

export default function useChapterScroll() {
    useEffect(() => {
        const media = window.matchMedia(desktopQuery)
        const tolerance = 8
        const gestureGap = 150
        const wheelThreshold = 12
        let lastWheelAt = -Infinity
        let accumulated = 0
        let direction = 0
        let consumed = false
        let moving = false
        let blockedUntil = 0
        let tween = null
        let pending = null
        let frame = null

        const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
        const clamp = y => Math.min(maxScroll(), Math.max(0, Math.round(y)))
        const headerHeight = () => document.querySelector('.main-header')?.offsetHeight || 90
        const getIntro = () => {
            const sequence = document.querySelector('.intro-sequence')
            return ScrollTrigger.getAll().find(trigger =>
                trigger.trigger === sequence && Number.isFinite(trigger.animation?.labels?.indexReady))
        }
        const getIndexY = trigger => {
            const timeline = trigger.animation
            const duration = timeline.duration()
            // Stop halfway through the fully-visible INDEX hold, not at the fade boundary.
            const ready = timeline.labels.indexReady
            const holdCenter = ready + (duration - ready) * 0.5
            return clamp(trigger.start + (trigger.end - trigger.start) * holdCenter / duration)
        }
        // INDEX_WHEEL_DIRECT_V4: no gesture cooldown while the completed INDEX is displayed.
        const isIndexPosition = (intro, y = window.scrollY) => {
            if (!intro) return false
            const timeline = intro.animation
            const duration = timeline?.duration()
            const ready = timeline?.labels?.indexReady
            if (!duration || !Number.isFinite(ready)) return false
            const readyY = intro.start + (intro.end - intro.start) * ready / duration
            return y >= readyY - tolerance && y <= intro.end + tolerance
        }
        const getSectionY = id => {
            const section = document.getElementById(id)
            return section ? clamp(section.getBoundingClientRect().top + window.scrollY - headerHeight()) : null
        }
        const getStops = intro => {
            const stops = [0, getIndexY(intro)]
            const addSection = id => {
                const section = document.getElementById(id)
                const start = getSectionY(id)
                if (!section || start === null) return
                stops.push(start)
                // On short desktop viewports, allow the remaining content to be read.
                const extra = section.offsetHeight - (window.innerHeight - headerHeight())
                if (extra > 32) {
                    const end = clamp(section.getBoundingClientRect().bottom + window.scrollY - window.innerHeight)
                    const step = Math.max(100, window.innerHeight - headerHeight() - 48)
                    for (let y = start + step; y < end - tolerance; y += step) stops.push(clamp(y))
                    stops.push(end)
                }
            }
            addSection('about')
            const skill = ScrollTrigger.getById('skill-cards')
            if (skill) {
                stops.push(clamp(skill.start), clamp((skill.start + skill.end) / 2), clamp(skill.end))
            } else {
                addSection('skill')
            }
            addSection('works')
            addSection('contact')
            return [...new Set(stops.filter(Number.isFinite))].sort((a, b) => a - b)
        }
        const stopMotion = () => {
            tween?.kill()
            tween = null
            moving = false
        }
        const moveTo = (target, intro, replace = false) => {
            if (moving && !replace) return
            stopMotion()
            const y = clamp(target)
            const start = window.scrollY
            const indexY = getIndexY(intro)
            const introTransition = Math.min(start, y) < indexY - tolerance && Math.max(start, y) > tolerance
            consumed = true
            intro.getTween(true)?.kill()
            if (Math.abs(start - y) <= 1) {
                blockedUntil = performance.now() + 150
                return
            }
            moving = true
            const pos = { y: start }
            tween = gsap.to(pos, {
                y,
                duration: introTransition ? 0.85 : 0.55,
                ease: 'power2.inOut',
                onUpdate: () => window.scrollTo({ top: pos.y, behavior: 'instant' }),
                onComplete: () => {
                    window.scrollTo({ top: y, behavior: 'instant' })
                    moving = false
                    tween = null
                    blockedUntil = 0 // No extra dwell after a chapter transition.
                },
                onInterrupt: () => { moving = false },
            })
        }
        const goTo = (target, intro) => {
            const y = target === 'index' ? getIndexY(intro)
                : target === 'top' ? 0
                : typeof target === 'number' ? target : getSectionY(target)
            if (Number.isFinite(y)) moveTo(y, intro, true)
        }
        const step = (dir, intro) => {
            const y = window.scrollY
            if (isIndexPosition(intro, y)) {
                const target = dir > 0 ? getSectionY('about') : 0
                if (Number.isFinite(target)) moveTo(target, intro)
                return
            }
            const worksY = getSectionY('works')
            // Dispatch only when aligned at WORKS, retaining its existing project controls.
            if (worksY !== null && Math.abs(y - worksY) <= tolerance) {
                const event = new CustomEvent('works:chapter-step', {
                    detail: { direction: dir }, cancelable: true,
                })
                if (!window.dispatchEvent(event)) {
                    consumed = true
                    blockedUntil = performance.now() + 300
                    return
                }
            }
            const stops = getStops(intro)
            const next = dir > 0 ? stops.find(stop => stop > y + tolerance)
                : [...stops].reverse().find(stop => stop < y - tolerance)
            if (next !== undefined) moveTo(next, intro)
        }
        const resolvePending = () => {
            if (!pending || frame !== null) return
            frame = requestAnimationFrame(() => {
                frame = null
                const intro = getIntro()
                if (!media.matches || !intro || !pending) return
                const request = pending
                pending = null
                if (request.kind === 'step') step(request.direction, intro)
                else goTo(request.target, intro)
            })
        }
        const onNavigate = e => {
            if (!media.matches) return
            const target = e.detail?.target
            if (typeof target !== 'number' && typeof target !== 'string') return
            e.preventDefault()
            const intro = getIntro()
            if (intro) {
                pending = null
                goTo(target, intro)
            } else {
                pending = { kind: 'navigate', target }
            }
        }
        const canScrollInside = (target, dir) => {
            if (!(target instanceof Element)) return false
            for (let node = target; node && node !== document.body; node = node.parentElement) {
                const style = getComputedStyle(node)
                if (!/(auto|scroll)/.test(style.overflowY) || node.scrollHeight <= node.clientHeight + 1) continue
                if (dir < 0 ? node.scrollTop > 1 : node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true
            }
            return false
        }
        const onWheel = e => {
            if (!media.matches || e.defaultPrevented || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.cancelable) return
            const dir = Math.sign(e.deltaY)
            if (canScrollInside(e.target, dir)) return
            e.preventDefault()
            const now = performance.now()
            if (now - lastWheelAt > gestureGap) {
                consumed = false
                accumulated = 0
                direction = 0
            }
            lastWheelAt = now
            // Do not queue transitions while a tween is moving. At INDEX, allow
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
            }
            if (direction !== dir) accumulated = 0
            direction = dir
            accumulated += Math.abs(e.deltaY) * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1)
            if (accumulated < wheelThreshold) return
            consumed = true
            const intro = getIntro()
            if (!intro) {
                // The entrance timeline is still running; remember only one gesture.
                pending = dir > 0 ? { kind: 'step', direction: dir } : null
                return
            }
            step(dir, intro)
        }
        const onModeChange = () => {
            pending = null
            stopMotion()
            consumed = false
            blockedUntil = 0
            lastWheelAt = -Infinity
        }
        // Keyboard / scrollbar users can still navigate natively.
        const onKeyDown = e => {
            if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
                pending = null
                stopMotion()
            }
        }
        window.addEventListener('wheel', onWheel, { passive: false })
        window.addEventListener(navigationEvent, onNavigate)
        window.addEventListener('keydown', onKeyDown)
        media.addEventListener('change', onModeChange)
        ScrollTrigger.addEventListener('refresh', resolvePending)
        return () => {
            window.removeEventListener('wheel', onWheel)
            window.removeEventListener(navigationEvent, onNavigate)
            window.removeEventListener('keydown', onKeyDown)
            media.removeEventListener('change', onModeChange)
            ScrollTrigger.removeEventListener('refresh', resolvePending)
            if (frame !== null) cancelAnimationFrame(frame)
            stopMotion()
        }
    }, [])
}
