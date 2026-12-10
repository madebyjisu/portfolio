import { useEffect } from 'react'
import { gsap, ScrollTrigger } from './gsap.js'

export default function useChapterScroll() {
    useEffect(() => {
        const media = window.matchMedia(
            '(min-width: 768px) and (prefers-reduced-motion: no-preference)'
        )

        let isMoving = false
        let scrollTween = null
        let lastWheelAt = 0
        let consumed = false

        // 다음 챕터로 자동 이동
        const moveTo = (targetY) => {
            if (isMoving) return

            isMoving = true

            const position = {
                y: window.scrollY,
            }

            scrollTween = gsap.to(position, {
                y: targetY,
                duration: 0.7,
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
            })
        }

        const handleWheel = (e) => {
            if (
                !media.matches ||
                e.ctrlKey ||
                Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
                e.deltaY === 0
            ) return

            const sequence = document.querySelector(
                '.intro-sequence'
            )

            const content = document.querySelector(
                '.main-content'
            )

            if (!sequence || !content) return

            const trigger = ScrollTrigger.getAll().find(
                (item) => item.trigger === sequence
            )

            if (!trigger) return

            const now = performance.now()

            // 연속된 휠 입력을 하나의 동작으로 처리
            if (now - lastWheelAt > 200) {
                consumed = false
            }

            lastWheelAt = now

            if (isMoving || consumed) {
                e.preventDefault()
                return
            }

            const currentY = window.scrollY
            const indexY = trigger.end

            const aboutY =
                content.getBoundingClientRect().top +
                currentY

            const delta =
                e.deltaY *
                (e.deltaMode === 1
                    ? 16
                    : e.deltaMode === 2
                        ? window.innerHeight
                        : 1)

            // INDEX를 지나치지 않고 완성된 화면에 정지
            if (
                delta > 0 &&
                currentY < indexY - 3 &&
                currentY + delta >= indexY
            ) {
                e.preventDefault()
                consumed = true

                window.scrollTo({
                    top: indexY,
                    behavior: 'instant',
                })

                return
            }

            // INDEX → ABOUT ME
            if (
                delta > 0 &&
                currentY >= indexY - 3 &&
                currentY < aboutY - 3
            ) {
                e.preventDefault()
                consumed = true

                // INDEX 등장 애니메이션이 끝난 후 이동
                if (
                    trigger.animation &&
                    trigger.animation.progress() < 0.98
                ) return

                moveTo(aboutY)
            }

            // ABOUT ME → INDEX
            else if (
                delta < 0 &&
                Math.abs(currentY - aboutY) < 5
            ) {
                e.preventDefault()
                consumed = true

                moveTo(indexY)
            }
        }

        window.addEventListener('wheel', handleWheel, {
            passive: false,
        })

        return () => {
            window.removeEventListener(
                'wheel',
                handleWheel
            )

            scrollTween?.kill()
        }
    }, [])
}