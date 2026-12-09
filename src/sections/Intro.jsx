import { useRef } from 'react'
import { icons } from '../data/icons.js'
import { gsap, ScrollTrigger, useGSAP } from '../hooks/gsap.js'
import './scss/Intro.scss'

const baseWidth = 1920
const baseHeight = 1080

const sleeveMenu = [
  ['01. ABOUT ME', 'Behind the Design'],
  ['02. SKILL', 'My Creative Toolkit'],
  ['03. WORKS', 'Selected Projects'],
  ['04. CONTACT', "Let's Connect"],
]

export default function Intro() {
  const introRef = useRef(null)
  const stageRef = useRef(null)
  const lpRef = useRef(null)
  const lpTextRef = useRef(null)
  const coverRef = useRef(null)

  useGSAP((_, contextSafe) => {
    const intro = introRef.current
    const stage = stageRef.current
    const lp = lpRef.current
    const lpText = lpTextRef.current
    const cover = coverRef.current
    let scale = 1

    function resizeStage() {
      scale = Math.min(window.innerWidth / baseWidth, window.innerHeight / baseHeight, 1)
      stage.style.setProperty('--intro-scale', scale)
    }

    const startScrollTimeline = contextSafe(() => {
      gsap.timeline({
        scrollTrigger: {
          trigger: intro,
          start: 'top top',
          end: '+=2000',
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })
        .to(cover, { yPercent: 110, duration: 1, ease: 'none' })
        .to(lpText, { opacity: 0, duration: 0.4, ease: 'none' }, '<')
        .to(lp, {
          x: () => -intro.clientWidth / (2 * scale),
          duration: 1.5,
          ease: 'none',
        })

      ScrollTrigger.refresh()
    })

    resizeStage()
    window.addEventListener('resize', resizeStage)

    gsap.timeline({
      defaults: { ease: 'power2.out' },
      onComplete: startScrollTimeline,
    })
      .from(lp, { y: 900, duration: 1.5 })
      .from(cover, { y: 600, duration: 1.2 })
      .from(lpText.children, { opacity: 0, duration: 0.8, stagger: 0.15 })

    return () => {
      window.removeEventListener('resize', resizeStage)
      stage.style.removeProperty('--intro-scale')
    }
  }, { scope: introRef })

  return (
    <section className="intro" ref={introRef} aria-labelledby="intro-title">
      <div className="intro-stage" ref={stageRef} lang="en">
        <div className="lp" ref={lpRef}>
          <div className="img-box lp-img">
            <img src="/images/common/lp.png" alt="" width="1266" height="1242" />
          </div>
          <div className="text-box lp-text" ref={lpTextRef}>
            <p className="lp-title">DESIGN<br />LAB.</p>
            <p className="lp-copyright">© 2026 ALL RIGHTS RESERVED.</p>
            <p className="lp-signature">JS.K+</p>
            <p className="lp-slogan">DESIGN<br />MEETS CODE.</p>
            <p className="lp-edition">2026 EDITION</p>
          </div>
        </div>
        <div className="cover" ref={coverRef}>
          <div className="cover-header">
            <p className="cover-title">CREATIVE ARCHIVE</p>
            <p className="cover-copyright">© 2026 JI SU KANG</p>
          </div>
          <div className="cover-logo">
            <h1 id="intro-title">
              <img src="/images/intro/portfolio.svg" alt="Portfolio" width="544" height="438" />
            </h1>
          </div>
          <div className="nav cover-nav">
            <ul className="nav-list" aria-label="Portfolio sections">
              {sleeveMenu.map(([label, description]) => (
                <li key={label}>
                  <a>
                    <span className="nav-title">{label}</span>
                    <span className="nav-desc">{description}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="cover-footer">
            <p className="cover-scroll">
              SCROLL
              <img src={icons.arrowDown} alt="" width="24" height="24" />
            </p>
            <div className="cover-info">
              <p className="cover-credit">DESIGNED &amp; DEVELOPED BY</p>
              <p className="cover-name">KANG JI SU</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
