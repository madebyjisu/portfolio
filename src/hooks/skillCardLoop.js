// Continuous vertical loop for the desktop SKILL section only.
const SECONDS_PER_CARD = 8
const wrap = (value, period) => period > 0 ? ((value % period) + period) % period : 0

export function installSkillCardLoop(section, track, count, gsap) {
    const viewport = section.querySelector('.skill-viewport')
    const cards = Array.from(track.querySelectorAll('.skill-card'))
    // Existing order: last clone, originals, first clone, second clone.
    if (!viewport || count < 2 || cards.length !== count + 3) return () => {}

    gsap.set(track, { y: 0 })
    const setY = gsap.quickSetter(track, 'y', 'px')
    let phase = 0
    let period = 0
    let frame = null
    let previousTime = null
    let visible = false
    let disposed = false
    let pointer = null
    let drag = null
    let keyboardFocused = false

    const paint = () => setY(-phase)
    const measure = () => {
        const next = cards[count + 1].getBoundingClientRect().top - cards[1].getBoundingClientRect().top
        if (!Number.isFinite(next) || next <= 0) return
        phase = period > 0 ? wrap(phase / period * next, next) : 0
        period = next
        if (drag) { drag.startY = drag.lastY; drag.startPhase = phase }
        paint()
    }
    const hoveringCenter = () => {
        if (!pointer || !period) return false
        const bounds = viewport.getBoundingClientRect()
        if (pointer.x < bounds.left || pointer.x > bounds.right || pointer.y < bounds.top || pointer.y > bounds.bottom) return false
        const middle = (bounds.top + bounds.bottom) / 2
        let nearest = null
        let distance = Infinity
        for (const card of cards) {
            const rect = card.getBoundingClientRect()
            if (rect.bottom <= bounds.top || rect.top >= bounds.bottom) continue
            const d = Math.abs((rect.top + rect.bottom) / 2 - middle)
            if (d < distance) { nearest = rect; distance = d }
        }
        return !!nearest && pointer.x >= nearest.left && pointer.x <= nearest.right && pointer.y >= nearest.top && pointer.y <= nearest.bottom
    }
    const tick = now => {
        frame = null
        if (disposed || !visible || document.hidden) { previousTime = null; return }
        const delta = previousTime === null ? 0 : Math.min(64, Math.max(0, now - previousTime))
        previousTime = now
        if (period && !drag && !keyboardFocused && !hoveringCenter()) {
            phase = wrap(phase + period / (count * SECONDS_PER_CARD) * delta / 1000, period)
            paint()
        }
        frame = requestAnimationFrame(tick)
    }
    const sync = () => {
        if (disposed || !visible || document.hidden) {
            if (frame !== null) cancelAnimationFrame(frame)
            frame = null
            previousTime = null
        } else if (frame === null) {
            previousTime = null
            frame = requestAnimationFrame(tick)
        }
    }
    const rememberPointer = e => {
        // Touch does not have a persistent hover state.
        pointer = e.pointerType === 'mouse' || e.pointerType === 'pen' ? { x: e.clientX, y: e.clientY } : null
    }
    const onEnter = e => rememberPointer(e)
    const onLeave = () => { if (!drag) pointer = null }
    const onDown = e => {
        if (drag || !period || e.isPrimary === false || e.button !== 0) return
        if (e.cancelable) e.preventDefault()
        keyboardFocused = false
        rememberPointer(e)
        drag = { id: e.pointerId, startY: e.clientY, lastY: e.clientY, startPhase: phase }
        track.classList.add('is-dragging')
        try { track.setPointerCapture(e.pointerId) } catch { /* window listeners cover failed capture */ }
    }
    const onMove = e => {
        if (drag && e.pointerId === drag.id) {
            if (e.cancelable) e.preventDefault()
            rememberPointer(e)
            drag.lastY = e.clientY
            phase = wrap(drag.startPhase + drag.startY - e.clientY, period)
            paint()
        } else if (!drag) {
            // Window events keep hover coordinates correct after a captured drag.
            if (track.contains(e.target)) rememberPointer(e)
            else pointer = null
        }
    }
    const release = (clearHover = false) => {
        if (drag) {
            const id = drag.id
            drag = null
            track.classList.remove('is-dragging')
            try { if (track.hasPointerCapture(id)) track.releasePointerCapture(id) } catch { /* already released */ }
        }
        if (clearHover) pointer = null
    }
    const onUp = e => {
        if (!drag || e.pointerId !== drag.id) return
        onMove(e)
        release(e.pointerType === 'touch')
    }
    const onCancel = e => { if (drag?.id === e.pointerId) release(true) }
    const onBlur = () => { release(true); keyboardFocused = false }
    const onFocus = e => { keyboardFocused = e.target.matches(':focus-visible') }
    const onFocusOut = e => { if (!track.contains(e.relatedTarget)) keyboardFocused = false }
    const onKey = e => {
        if (!period || !['ArrowUp', 'ArrowDown'].includes(e.key)) return
        e.preventDefault()
        keyboardFocused = true
        phase = wrap(phase + (e.key === 'ArrowDown' ? 1 : -1) * period / count, period)
        paint()
    }
    const onVisibility = () => { if (document.hidden) release(true); sync() }
    const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio > 0
        if (!visible) release(true)
        sync()
    }, { threshold: [0, 0.01] })
    const resize = new ResizeObserver(measure)
    measure()
    observer.observe(section)
    resize.observe(track)
    track.addEventListener('pointerenter', onEnter)
    track.addEventListener('pointerleave', onLeave)
    track.addEventListener('pointerdown', onDown)
    track.addEventListener('lostpointercapture', onCancel)
    track.addEventListener('focusin', onFocus)
    track.addEventListener('focusout', onFocusOut)
    track.addEventListener('keydown', onKey)
    window.addEventListener('pointermove', onMove, { passive: false })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onCancel)
    window.addEventListener('blur', onBlur)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
        disposed = true
        sync()
        release(true)
        observer.disconnect()
        resize.disconnect()
        track.removeEventListener('pointerenter', onEnter)
        track.removeEventListener('pointerleave', onLeave)
        track.removeEventListener('pointerdown', onDown)
        track.removeEventListener('lostpointercapture', onCancel)
        track.removeEventListener('focusin', onFocus)
        track.removeEventListener('focusout', onFocusOut)
        track.removeEventListener('keydown', onKey)
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        window.removeEventListener('pointercancel', onCancel)
        window.removeEventListener('blur', onBlur)
        document.removeEventListener('visibilitychange', onVisibility)
        gsap.set(track, { clearProps: 'transform' })
    }
}
