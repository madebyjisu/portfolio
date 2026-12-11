import { useEffect } from 'react'
import { ScrollTrigger } from './gsap.js'

// CHAPTER_SCROLL_V5: one scroll controller, no INDEX dwell timer.
const navigationEvent = 'portfolio:chapter-navigate'
const finishIntroEvent = 'portfolio:intro-finish'
const desktopQuery = '(min-width: 1280px) and (prefers-reduced-motion: no-preference)'

export function scrollToChapter(target) {
    const event = new CustomEvent(navigationEvent, {
        detail: { target }, cancelable: true,
    })
    if (!window.dispatchEvent(event)) return

    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant' : 'smooth'
    if (typeof target === 'number' || target === 'top') {
        window.scrollTo({ top: target === 'top' ? 0 : target, behavior })
    } else {
        document.getElementById(target)?.scrollIntoView({ behavior, block: 'start' })
    }
}

export default function useChapterScroll() {
    useEffect(() => {
        const media = window.matchMedia(desktopQuery)
        const tolerance = 8
        let frame = null
        let moving = false
        let lastWheelAt = -Infinity
        let lastActionAt = -Infinity
        let lastDirection = 0

        const clamp = y => Math.max(0, Math.min(Math.round(y),
            Math.max(0, document.documentElement.scrollHeight - window.innerHeight)))
        const headerHeight = () => document.querySelector('.main-header')?.offsetHeight || 90
        const getIntro = () => {
            const trigger = ScrollTrigger.getById('portfolio-intro')
            return trigger && Number.isFinite(trigger.start) &&
                Number.isFinite(trigger.end) && trigger.end > trigger.start
                ? trigger : null
        }
        const ensureIntro = () => {
            let trigger = getIntro()
            if (!trigger) {
                // The opening animation can finish early on the user's first gesture.
                window.dispatchEvent(new Event(finishIntroEvent))
                trigger = getIntro()
            }
            return trigger
        }
        const getIndexY = intro => clamp(intro.end - 3)
        const atIndex = (intro, y) => {
            const timeline = intro.animation
            const duration = timeline?.duration()
            const ready = timeline?.labels?.indexReady
            if (!duration || !Number.isFinite(ready)) return false
            const readyY = intro.start + (intro.end - intro.start) * ready / duration
            return y >= readyY - tolerance && y <= intro.end + tolerance
        }
        const sectionY = id => {
            const section = document.getElementById(id)
            return section ? clamp(section.getBoundingClientRect().top + window.scrollY - headerHeight()) : null
        }
        const stops = intro => {
            const list = [0, getIndexY(intro)]
            const addSection = id => {
                const section = document.getElementById(id)
                const start = sectionY(id)
                if (!section || start === null) return
                list.push(start)
                const viewport = window.innerHeight - headerHeight()
                if (section.offsetHeight > viewport + 32) {
                    const end = clamp(section.getBoundingClientRect().bottom + window.scrollY - window.innerHeight)
                    const step = Math.max(100, viewport - 48)
                    for (let y = start + step; y < end - tolerance; y += step) list.push(clamp(y))
                    list.push(end)
                }
            }
            addSection('about')
            // SKILL_AUTOPLAY_V1: exactly one SKILL chapter stop.
            const skillY = sectionY('skill')
            if (Number.isFinite(skillY)) list.push(skillY)
            addSection('works')
            addSection('contact')
            return [...new Set(list)].sort((a, b) => a - b)
        }
        const stopMotion = () => {
            if (frame !== null) cancelAnimationFrame(frame)
            frame = null
            moving = false
        }
        const moveTo = (target, intro) => {
            stopMotion()
            const start = window.scrollY
            const end = clamp(target)
            if (Math.abs(end - start) <= 1) return
            const indexY = getIndexY(intro)
            // INTRO → INDEX only: give the LP transition more time to breathe.
            const isIntroToIndex = start < indexY - tolerance && Math.abs(end - indexY) <= tolerance
            const duration = isIntroToIndex ? 3000 : (Math.min(start, end) < indexY - tolerance ? 720 : 500) // PORTFOLIO_TEACHER_FEEDBACK_20261211
            const startedAt = performance.now()
            moving = true
            const tick = now => {
                const t = Math.min(1, Math.max(0, (now - startedAt) / duration))
                const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
                window.scrollTo({ top: t === 1 ? end : start + (end - start) * eased, behavior: 'instant' })
                ScrollTrigger.update()
                if (t < 1) frame = requestAnimationFrame(tick)
                else {
                    frame = null
                    moving = false
                }
            }
            frame = requestAnimationFrame(tick)
        }
        const targetY = (target, intro) => target === 'index' ? getIndexY(intro)
            : target === 'top' ? 0 : typeof target === 'number' ? target : sectionY(target)

        const onNavigate = e => {
            if (!media.matches) return
            const intro = ensureIntro()
            if (!intro) return // Native scroll fallback; never trap input.
            const target = targetY(e.detail?.target, intro)
            if (!Number.isFinite(target)) return
            e.preventDefault()
            lastActionAt = -Infinity
            moveTo(target, intro)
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
            if (!media.matches || e.defaultPrevented || e.ctrlKey || !e.deltaY ||
                Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.cancelable) return
            const dir = Math.sign(e.deltaY)
            if (canScrollInside(e.target, dir)) return

            const intro = ensureIntro()
            if (!intro) return // No preventDefault unless a working trigger exists.
            const now = performance.now()
            const sameGesture = dir === lastDirection && now - lastWheelAt < 110
            lastWheelAt = now
            lastDirection = dir
            if (moving) {
                e.preventDefault()
                return
            }

            const y = window.scrollY
            const index = atIndex(intro, y)
            // No waiting or accumulated wheel threshold at INDEX.
            if (index) {
                const target = dir > 0 ? sectionY('about') : 0
                if (Number.isFinite(target) && Math.abs(target - y) > tolerance) {
                    e.preventDefault()
                    lastActionAt = now
                    moveTo(target, intro)
                }
                return
            }
            // Suppress only a short burst of residual wheel events outside INDEX.
            if (sameGesture && now - lastActionAt < 700) {
                e.preventDefault()
                return
            }
            const worksY = sectionY('works')
            if (worksY !== null && Math.abs(y - worksY) <= tolerance) {
                const event = new CustomEvent('works:chapter-step', {
                    detail: { direction: dir }, cancelable: true,
                })
                if (!window.dispatchEvent(event)) {
                    e.preventDefault()
                    lastActionAt = now
                    return
                }
            }
            const list = stops(intro)
            const next = dir > 0 ? list.find(stop => stop > y + tolerance)
                : [...list].reverse().find(stop => stop < y - tolerance)
            if (next === undefined) return // Keep native scrolling at boundaries.
            e.preventDefault()
            lastActionAt = now
            moveTo(next, intro)
        }
        const reset = () => {
            stopMotion()
            lastWheelAt = -Infinity
            lastActionAt = -Infinity
            lastDirection = 0
        }
        const onKeyDown = e => {
            if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) reset()
        }
        window.addEventListener('wheel', onWheel, { passive: false })
        window.addEventListener(navigationEvent, onNavigate)
        window.addEventListener('keydown', onKeyDown)
        media.addEventListener('change', reset)
        return () => {
            window.removeEventListener('wheel', onWheel)
            window.removeEventListener(navigationEvent, onNavigate)
            window.removeEventListener('keydown', onKeyDown)
            media.removeEventListener('change', reset)
            reset()
        }
    }, [])
}
