import { useEffect } from 'react'
import { gsap, ScrollTrigger } from './gsap.js'

export default function useChapterScroll() {
    useEffect(() => {
        const media = window.matchMedia(
            '(min-width: 1280px) and (prefers-reduced-motion: no-preference)'
        )

        let isMoving = false
        let scrollTween = null
        let lastWheelAt = 0
        let consumed = false

        const tolerance = 4
        const wheelDelay = 200

        // ========================================
        // 1. INTRO ScrollTrigger 가져오기
        // ========================================

        const getIntroTrigger = () => {
            const sequence = document.querySelector(
                '.intro-sequence'
            )

            return ScrollTrigger.getAll().find(
                (trigger) => trigger.trigger === sequence
            )
        }

        // ========================================
        // 2. INDEX 완성 위치 계산
        // ========================================

        const getIndexPosition = (trigger) => {
            const timeline = trigger.animation

            if (!timeline || !timeline.duration()) {
                return trigger.end
            }

            const readyTime = timeline.labels.indexReady

            if (readyTime === undefined) {
                return trigger.end
            }

            return trigger.start +
                (trigger.end - trigger.start) *
                (readyTime / timeline.duration())
        }

        // ========================================
        // 3. 섹션별 실제 스크롤 위치
        // ========================================

        const getSectionPosition = (id) => {
            const section = document.getElementById(id)

            if (!section) return null

            const header = document.querySelector(
                '.main-header'
            )

            const headerHeight =
                header?.offsetHeight || 90

            return section.getBoundingClientRect().top +
                window.scrollY -
                headerHeight
        }

        // ========================================
        // 4. 전체 챕터 정지 위치
        // ========================================

        const getStops = (introTrigger) => {
            const stops = [
                getIndexPosition(introTrigger),
                getSectionPosition('about'),
            ]

            const skillTrigger =
                ScrollTrigger.getById('skill-cards')

            if (skillTrigger) {
                stops.push(
                    skillTrigger.start,

                    skillTrigger.start +
                    (skillTrigger.end - skillTrigger.start) / 2,

                    skillTrigger.end
                )
            } else {
                stops.push(getSectionPosition('skill'))
            }

            stops.push(
                getSectionPosition('works'),
                getSectionPosition('contact')
            )

            const maxScroll = Math.max(
                0,
                document.documentElement.scrollHeight -
                window.innerHeight
            )

            return [...new Set(
                stops
                    .filter(Number.isFinite)
                    .map((position) =>
                        Math.round(
                            Math.max(
                                0,
                                Math.min(maxScroll, position)
                            )
                        )
                    )
            )].sort((a, b) => a - b)
        }

        // ========================================
        // 5. 챕터 이동 애니메이션
        // ========================================

        const moveTo = (targetY) => {
            if (isMoving) return

            isMoving = true
            consumed = true

            // 기존 INTRO 스냅 애니메이션과 충돌 방지
            getIntroTrigger()?.getTween(true)?.kill()

            const position = {
                y: window.scrollY,
            }

            scrollTween = gsap.to(position, {
                y: targetY,

                duration: 0.65,
                ease: 'power3.inOut',

                onUpdate: () => {
                    window.scrollTo({
                        top: position.y,
                        behavior: 'instant',
                    })
                },

                onComplete: () => {
                    isMoving = false
                },

                onInterrupt: () => {
                    isMoving = false
                },
            })
        }

        // ========================================
        // 6. 마우스 휠 이벤트
        // ========================================

        const handleWheel = (e) => {
            if (
                !media.matches ||
                e.ctrlKey ||
                e.deltaY === 0 ||
                Math.abs(e.deltaX) > Math.abs(e.deltaY)
            ) return

            if (
                e.target instanceof Element &&
                e.target.closest(
                    'input, textarea, select, [contenteditable="true"]'
                )
            ) return

            const introTrigger = getIntroTrigger()

            if (!introTrigger) return

            const now = performance.now()

            if (now - lastWheelAt > wheelDelay) {
                consumed = false
            }

            lastWheelAt = now

            if (isMoving || consumed) {
                if (e.cancelable) e.preventDefault()
                return
            }

            if (!e.cancelable) return

            const currentY = window.scrollY
            const indexY = getIndexPosition(introTrigger)

            const delta = e.deltaY *
                (e.deltaMode === 1
                    ? 16
                    : e.deltaMode === 2
                        ? window.innerHeight
                        : 1)

            // INTRO 구간의 기존 스크롤 유지
            if (currentY < indexY - tolerance) {
                // INDEX 완성 위치를 지나치지 않도록 정지
                if (
                    delta > 0 &&
                    currentY + delta >= indexY
                ) {
                    e.preventDefault()
                    moveTo(indexY)
                }

                return
            }

            // INDEX에서 위로 스크롤하면 INTRO로 복귀
            if (
                delta < 0 &&
                currentY <= indexY + tolerance
            ) {
                return
            }

            // INDEX 등장 애니메이션이 끝나기 전에는
            // 다음 챕터로 넘어가지 않도록 처리
            const timeline = introTrigger.animation
            const readyTime = timeline?.labels.indexReady

            if (
                delta > 0 &&
                currentY <= introTrigger.end &&
                Number.isFinite(readyTime) &&
                timeline.time() < readyTime - 0.02
            ) {
                e.preventDefault()
                consumed = true
                return
            }

            // ========================================
            // WORKS 내부 프로젝트 전환
            // ========================================

            const worksPosition = getSectionPosition('works')

            const maxScroll = Math.max(
                0,
                document.documentElement.scrollHeight -
                window.innerHeight
            )

            const worksY = worksPosition === null
                ? null
                : Math.round(
                    Math.max(0, Math.min(maxScroll, worksPosition))
                )

            if (
                worksY !== null &&
                Math.abs(currentY - worksY) <= tolerance
            ) {
                const event = new CustomEvent(
                    'works:chapter-step',
                    {
                        detail: {
                            direction: delta > 0 ? 1 : -1,
                        },
                        cancelable: true,
                    }
                )

                window.dispatchEvent(event)

                // 프로젝트가 변경되었다면
                // 실제 페이지 스크롤은 차단
                if (event.defaultPrevented) {
                    e.preventDefault()
                    consumed = true
                    return
                }
            }

            const stops = getStops(introTrigger)

            // 다음 또는 이전 챕터 찾기
            const target = delta > 0
                ? stops.find(
                    (position) =>
                        position > currentY + tolerance
                )
                : [...stops].reverse().find(
                    (position) =>
                        position < currentY - tolerance
                )

            if (target === undefined) return

            e.preventDefault()
            moveTo(target)
        }

        window.addEventListener(
            'wheel',
            handleWheel,
            { passive: false }
        )

        return () => {
            window.removeEventListener(
                'wheel',
                handleWheel
            )

            scrollTween?.kill()
        }
    }, [])
}