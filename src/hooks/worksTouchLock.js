// WORKS_TOUCH_LOCK_V2: touch-only boundary stops; never lock body scrolling.
export function installWorksTouchLock(section, { getState, onStep }, win = window) {
    const doc = win.document
    const media = win.matchMedia('(max-width: 1279px)')
    const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
    const EDGE = 14
    const HOLD = 650
    const now = () => win.performance.now()
    let gesture = null
    let momentum = null
    let hold = null
    let frame = null
    let pending = null

    const bounds = () => {
        const rect = section.getBoundingClientRect()
        const header = doc.querySelector('.main-header')?.offsetHeight || 0
        const max = Math.max(0, doc.documentElement.scrollHeight - win.innerHeight)
        const clamp = value => Math.max(0, Math.min(max, value))
        const start = clamp(win.scrollY + rect.top - header)
        return { start, end: Math.max(start, clamp(win.scrollY + rect.bottom - win.innerHeight)) }
    }
    const position = edge => bounds()[edge]
    const scrollTo = top => win.scrollTo({ top, behavior: 'instant' })
    const align = edge => {
        const y = position(edge)
        if (Math.abs(win.scrollY - y) > 1) scrollTo(y)
    }
    const locked = () => hold && (now() < hold.until || gesture?.blocked || frame !== null || pending !== null)
    const stopAnimation = () => {
        if (frame !== null) win.cancelAnimationFrame(frame)
        frame = null
    }
    const reset = () => {
        stopAnimation()
        hold = null
        pending = null
        gesture = null
        momentum = null
    }
    const catchEdge = edge => {
        hold = { edge, until: now() + HOLD }
        if (gesture) gesture.blocked = true
        momentum = null
        align(edge)
    }
    const isControl = target => !!target?.closest?.('a, button, input, select, textarea, [contenteditable]')
    const isExcluded = target => !!target?.closest?.('.player-queue, input, select, textarea, [contenteditable]')
    const start = event => {
        if (!media.matches || event.touches.length !== 1) { reset(); return }
        if (isExcluded(event.target) || getState().queueOpen) { reset(); return }
        // Explicit header navigation must remain available during a hold.
        if (event.target?.closest?.('.main-header')) { reset(); return }
        const blocked = !!locked()
        if (!blocked) hold = null
        const {start, end} = bounds()
        const y = win.scrollY
        const touch = event.touches[0]
        momentum = null
        gesture = {
            x: touch.clientX, y: touch.clientY, startY: y,
            atTop: Math.abs(y - start) <= EDGE,
            atBottom: Math.abs(y - end) <= EDGE,
            inside: section.contains(event.target), control: isControl(event.target),
            direction: 0, step: 0, blocked,
        }
    }
    const move = event => {
        if (!media.matches || event.touches.length !== 1) { reset(); return }
        if (!gesture) return
        const touch = event.touches[0]
        const dx = touch.clientX - gesture.x
        const dy = gesture.y - touch.clientY
        if (!gesture.direction) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 5) return
            if (Math.abs(dy) <= Math.abs(dx) * 1.15) { gesture = null; return }
            gesture.direction = Math.sign(dy)
            const {index, count} = getState()
            if (!gesture.blocked && gesture.inside && !gesture.control) {
                if (gesture.direction > 0 && gesture.atBottom && index < count - 1) gesture.step = 1
                if (gesture.direction < 0 && gesture.atTop && index > 0) gesture.step = -1
            }
        }
        if (gesture.blocked || gesture.step) {
            if (event.cancelable) event.preventDefault()
        }
    }
    const finish = (event, cancelled = false) => {
        const current = gesture
        gesture = null
        if (!current || !media.matches) return
        if (current.blocked) {
            if (hold) hold.until = Math.max(hold.until, now() + 180)
            momentum = null
            if (!cancelled && current.direction && event.cancelable) event.preventDefault()
            return
        }
        if (current.step && !cancelled) {
            if (event.cancelable) event.preventDefault()
            const touch = event.changedTouches?.[0]
            const dy = touch ? current.y - touch.clientY : 0
            const dx = touch ? touch.clientX - current.x : 0
            const {index, count} = getState()
            const next = index + current.step
            if (Math.abs(dy) >= 48 && Math.abs(dy) > Math.abs(dx) * 1.15 &&
                Math.sign(dy) === current.step && next >= 0 && next < count) {
                pending = current.step
                hold = {edge: current.step > 0 ? 'end' : 'start', until: now() + HOLD}
                momentum = null
                onStep(next)
                return
            }
            // Short/reversed drags must not advance a project.
            catchEdge(current.step > 0 ? 'end' : 'start')
            return
        }
        if (current.step && cancelled) {
            catchEdge(current.step > 0 ? 'end' : 'start')
            return
        }
        if (current.direction && !current.step) momentum = {...current, until: now() + 1100}
    }
    const end = event => { if (event.touches.length === 0) finish(event) }
    const cancel = event => finish(event, true)
    const onScroll = () => {
        if (!media.matches) return
        if (locked()) {
            if (frame === null && pending === null) align(hold.edge)
            return
        }
        hold = null
        const g = gesture || (momentum && now() < momentum.until ? momentum : null)
        if (!g?.direction || getState().queueOpen) return
        const {start, end} = bounds()
        const y = win.scrollY
        const {index, count} = getState()
        if (g.step) {
            // Fallback if Safari has already committed native scrolling.
            align(g.step > 0 ? 'end' : 'start')
            return
        }
        if (g.direction > 0 && y >= start && g.startY < start - EDGE) {
            catchEdge('start') // Enter from SKILL.
        } else if (g.direction < 0 && y <= end && g.startY > end + EDGE) {
            catchEdge('end') // Enter from CONTACT.
        } else if (g.direction > 0 && y >= end && g.startY >= start - EDGE && g.startY <= end + EDGE) {
            // Only a fresh swipe at the final track's lower edge can leave.
            if (!(g.atBottom && index === count - 1)) catchEdge('end')
        } else if (g.direction < 0 && y <= start && g.startY >= start - EDGE && g.startY <= end + EDGE) {
            // Only a fresh swipe at the first track's upper edge can leave.
            if (!(g.atTop && index === 0)) catchEdge('start')
        }
    }
    const projectChanged = () => {
        if (pending === null) return
        const edge = pending > 0 ? 'start' : 'end'
        pending = null
        if (!media.matches) { reset(); return }
        stopAnimation()
        hold = {edge, until: now() + HOLD}
        const from = win.scrollY
        const started = now()
        if (reduced.matches || Math.abs(from - position(edge)) <= 1) { align(edge); return }
        const tick = time => {
            const t = Math.min(1, Math.max(0, (time - started) / 450))
            const eased = 1 - (1 - t) ** 3
            scrollTo(from + (position(edge) - from) * eased)
            if (t < 1) frame = win.requestAnimationFrame(tick)
            else { frame = null; align(edge) }
        }
        frame = win.requestAnimationFrame(tick)
    }
    const click = event => { if (isControl(event.target)) reset() }
    const key = event => {
        if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) reset()
    }
    const listeners = [
        ['touchstart', start, {passive: true, capture: true}],
        ['touchmove', move, {passive: false, capture: true}],
        ['touchend', end, {passive: false, capture: true}],
        ['touchcancel', cancel, {passive: true, capture: true}],
        ['scroll', onScroll, {passive: true}],
        ['click', click, {capture: true}],
        ['wheel', reset, {passive: true}],
        ['keydown', key, {}],
    ]
    for (const [name, fn, options] of listeners) win.addEventListener(name, fn, options)
    media.addEventListener('change', reset)
    return {projectChanged, destroy() {
        reset()
        for (const [name, fn, options] of listeners) win.removeEventListener(name, fn, options)
        media.removeEventListener('change', reset)
    }}
}
