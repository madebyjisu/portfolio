import Intro from '../sections/Intro.jsx'
import Header from '../components/Header.jsx'
import About from '../sections/About.jsx'
import Skill from '../sections/Skill.jsx'
import Works from '../sections/Works.jsx'
import Contact from '../sections/Contact.jsx'
import useChapterScroll from '../hooks/useChapterScroll.js'

import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { ScrollTrigger } from '../hooks/gsap.js'

export default function HomePage() {

    useChapterScroll()

    const { hash } = useLocation()

    useEffect(() => {
        const id = hash.slice(1)

        if (!['about', 'skill', 'works', 'contact'].includes(id)) {
            return
        }

        let moved = false

        const moveToTarget = () => {
            if (moved) return

            const section = document.getElementById(id)

            if (!section) return

            const needsIntroPin = window.matchMedia(
                '(min-width: 1280px) and (prefers-reduced-motion: no-preference)'
            ).matches

            const sequence = document.querySelector('.intro-sequence')

            const introTrigger = ScrollTrigger.getAll().find(
                (trigger) => trigger.trigger === sequence
            )

            // 인트로의 pin 영역 계산이 완료된 후 이동
            if (needsIntroPin && !introTrigger) return

            moved = true

            section.scrollIntoView({
                behavior: 'instant',
                block: 'start',
            })
        }

        ScrollTrigger.addEventListener('refresh', moveToTarget)

        const frame = requestAnimationFrame(moveToTarget)

        return () => {
            cancelAnimationFrame(frame)

            ScrollTrigger.removeEventListener(
                'refresh',
                moveToTarget
            )
        }
    }, [hash])

    return (
        <main className="home-page" id="top">
            <Intro skipEntrance={Boolean(hash)} />

            <div className="main-content">
                <Header />
                <About />
                <Skill />
                <Works />
                <Contact />
            </div>
        </main>
    )
}