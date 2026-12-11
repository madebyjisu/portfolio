import { useRef } from 'react'
import { icons } from '../data/icons.js'
import { gsap, ScrollTrigger, useGSAP } from '../hooks/gsap.js'
import Index from './Index.jsx'
import './scss/Intro.scss'

const baseWidth = 1920
const baseHeight = 1080

const sleeveMenu = [
  ['01. ABOUT ME', 'Behind the Design'],
  ['02. SKILL', 'My Creative Toolkit'],
  ['03. WORKS', 'Selected Projects'],
  ['04. CONTACT', "Let's Connect"],
]

export default function Intro({ skipEntrance = false }) {
  const introRef = useRef(null)
  const stageRef = useRef(null)
  const lpRef = useRef(null)
  const lpTextRef = useRef(null)
  const coverRef = useRef(null)
  const sequenceRef = useRef(null)

  useGSAP(() => {
    const sequence = sequenceRef.current
    const intro = introRef.current
    const stage = stageRef.current
    const lp = lpRef.current
    const lpText = lpTextRef.current
    const cover = coverRef.current

    const index = sequence.querySelector('.index')
    const indexLp = sequence.querySelector('.index-lp')

    let scale = 1

    // ========================================
    // 1. 인트로 크기 계산
    // ========================================

    function resizeStage() {
      scale = Math.min(
        intro.clientWidth / baseWidth,
        intro.clientHeight / baseHeight,
        1
      )

      stage.style.setProperty('--intro-scale', scale)
    }

    resizeStage()

    window.addEventListener('resize', resizeStage)

    ScrollTrigger.addEventListener(
      'refreshInit',
      resizeStage
    )

    // ========================================
    // 2. INDEX LP판의 실제 위치 계산
    // ========================================

    function getLpTarget() {
      const stageRect = stage.getBoundingClientRect()
      const targetRect = indexLp.getBoundingClientRect()

      const currentCenterX =
        stageRect.left + lp.offsetLeft * scale

      const currentCenterY =
        stageRect.top +
        (lp.offsetTop + lp.offsetHeight / 2) * scale

      const targetCenterX =
        targetRect.left + targetRect.width / 2

      const targetCenterY =
        targetRect.top + targetRect.height / 2

      return {
        x: (targetCenterX - currentCenterX) / scale,
        y: (targetCenterY - currentCenterY) / scale,
        scale: targetRect.width / (lp.offsetWidth * scale),
      }
    }

    const mm = gsap.matchMedia()

    mm.add(
      '(min-width: 1280px) and (prefers-reduced-motion: no-preference)',
      (context) => {

        // INDEX 초기 상태
        gsap.set(index, {
          autoAlpha: 0,
        })

        gsap.set(indexLp, {
          autoAlpha: 0,
        })

        gsap.set(lp, {
          xPercent: -50,
          x: 0,
          y: 0,
          scale: 1,
          transformOrigin: 'center center',
        })

        // ========================================
        // 3. 스크롤 애니메이션
        // ========================================

        // INTRO_SCROLL_V5: the scroll timeline is created only once.
        let scrollStarted = false
        context.add('startScrollTimeline', () => {
          if (scrollStarted) return
          scrollStarted = true
          const scrollTl = gsap.timeline({
            scrollTrigger: {
              id: 'portfolio-intro',
              trigger: sequence,
              start: 'top top',
              refreshPriority: 10,

              // 화면 높이에 따른 스크롤 구간
              end: () => `+=${sequence.clientHeight * 1.25}`,

              // 스크롤 반응 속도
              scrub: true,

              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,

            },
          })

          // 1. INTRO 시작
          scrollTl.addLabel('introStart')

          // 2. 케이스 빠르게 아래로 이동
          scrollTl.to(cover, {
            yPercent: 110,
            duration: 0.35,
            ease: 'none',
          })

          // 3. LP판 텍스트 사라지기
          scrollTl.to(lpText, {
            opacity: 0,
            duration: 0.25,
            ease: 'none',
          }, '<')

          // 4. LP판 INDEX 위치로 이동
          scrollTl.to(lp, {
            x: () => getLpTarget().x,
            y: () => getLpTarget().y,
            scale: () => getLpTarget().scale,
            duration: 0.5,
            ease: 'none',
          })

          // 5. INDEX 콘텐츠 빠르게 등장
          scrollTl.to(index, {
            autoAlpha: 1,
            duration: 0.25,
            ease: 'none',
          })

          // 6. LP판 교체
          scrollTl.set(indexLp, {
            autoAlpha: 1,
          })

          scrollTl.set(stage, {
            autoAlpha: 0,
          }, '<')

          // 7. INDEX 완성 지점
          scrollTl.addLabel('indexReady')

          // 8. INDEX 화면 유지 구간
          scrollTl.to({}, {
            duration: 0.08,
          })

          ScrollTrigger.sort()
          ScrollTrigger.refresh()
        })

        // ========================================
        // 4. 페이지 진입 애니메이션
        // ========================================
        // 상세 페이지에서 메인 섹션으로 돌아오는 경우
        // 최초 등장 애니메이션만 생략
        if (skipEntrance) {
          context.startScrollTimeline()
          return
        }

        const entrance = gsap.timeline({
          defaults: {
            ease: 'power2.out',
          },
          onComplete: context.startScrollTimeline,
        })
          .from(lp, {
            y: 900,
            duration: 1.5,
          })
          .from(cover, {
            y: 600,
            duration: 1.2,
          })
          .from(lpText.children, {
            opacity: 0,
            duration: 0.8,
            stagger: 0.15,
          })

        // A user gesture finishes the opening instead of trapping the wheel.
        const finishEntrance = () => {
          if (scrollStarted) return
          entrance.progress(1)
          context.startScrollTimeline()
        }
        window.addEventListener('portfolio:intro-finish', finishEntrance)
        return () => window.removeEventListener('portfolio:intro-finish', finishEntrance)
      }
    )


    // PORTFOLIO_MOBILE_POLISH_V1: responsive entrance only; no pin or scroll capture.
    mm.add(
      '(max-width: 1279px) and (prefers-reduced-motion: no-preference)',
      () => {
        if (skipEntrance) return

        // Keep the LP lettering hidden until the sleeve is in place.
        gsap.set(lpText.children, { autoAlpha: 0 })

        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from(lp, {
            y: () => intro.clientHeight * 0.65,
            autoAlpha: 0,
            duration: 0.95,
          })
          .from(cover, {
            y: () => intro.clientHeight * 0.55,
            duration: 0.85,
            ease: 'power2.out',
          }, '-=0.12')
          .to(lpText.children, {
            autoAlpha: 1,
            duration: 0.42,
            stagger: 0.12,
          }, '-=0.08')
      }
    )

    return () => {
      mm.revert()

      window.removeEventListener('resize', resizeStage)

      ScrollTrigger.removeEventListener(
        'refreshInit',
        resizeStage
      )

      stage.style.removeProperty('--intro-scale')
    }
  }, { scope: sequenceRef })

  return (
    <div className="intro-sequence" ref={sequenceRef}>
      <section
        className="intro"
        ref={introRef}
        aria-labelledby="intro-title"
      >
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

            <div className="cover-nav">
              <ul className="nav-list">
                {sleeveMenu.map(([label, description]) => (
                  <li key={label}>
                    <span className="nav-title">{label}</span>
                    <span className="nav-desc">{description}</span>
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
      <Index />
    </div>

  )
}
