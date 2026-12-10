import { useRef } from 'react'
import { gsap, useGSAP } from '../hooks/gsap.js'
import { icons } from '../data/icons.js'
import { scrollToChapter } from '../hooks/useChapterScroll.js'
import './scss/Skill.scss'

const skills = [
    {
        id: 'design',
        title: 'DESIGN TOOLS',
        tools: 'Photoshop · Illustrator · Figma',
        icons: ['photoshop', 'illustrator', 'figma'],
        description: [
            '사용자 경험을 고려한 UI 디자인과 와이어프레임을 설계합니다.',
            '이미지 편집과 그래픽 제작으로 시각적 완성도를 높이고,',
            '일관된 디자인을 통해 아이디어를 구체화합니다.',
        ],
    },
    {
        id: 'development',
        title: 'WEB DEVELOPMENT',
        tools: 'HTML5 · CSS · JavaScript · jQuery · React',
        icons: ['html5', 'css', 'javascript', 'jquery', 'react'],
        description: [
            '웹 표준과 반응형 환경을 고려해 페이지를 구현합니다.',
            'JavaScript와 React를 활용해 동적인 기능을 개발하고,',
            '사용성과 유지보수를 고려한 웹사이트를 제작합니다.',
        ],
    },
    {
        id: 'workflow',
        title: 'WORKFLOW & INTERACTION',
        tools: 'GitHub · GSAP · ChatGPT',
        icons: ['github', 'gsap', 'chatgpt'],
        description: [
            'GitHub를 활용해 코드를 관리하고 협업 과정을 기록합니다.',
            'GSAP으로 자연스러운 움직임과 인터랙션을 구현하며,',
            'AI 도구를 활용해 아이디어 탐색과 문제 해결의 효율을 높입니다.',
        ],
    },
]

// ========================================
// 공통 기술 카드 컴포넌트
// ========================================

function SkillCard({ skill, duplicate = false }) {
    return (
        <article
            className={`skill-card ${duplicate ? 'duplicate' : ''}`}
            aria-hidden={duplicate || undefined}
        >
            <div className="skill-card-header">
                <h3>{skill.title}</h3>
                <p className="skill-tools">
                    {skill.tools}
                </p>
            </div>

            <div className="skill-icons">
                {skill.icons.map((name) => (
                    <img
                        key={name}
                        src={icons[name]}
                        alt={name}
                        className={`skill-icon icon-${name}`}
                    />
                ))}
            </div>

            <div className="skill-description">
                {skill.description.map((text) => (
                    <p key={text}>{text}</p>
                ))}
            </div>
        </article>
    )
}

// ========================================
// SKILL SECTION
// ========================================

export default function Skill() {
    const sectionRef = useRef(null)
    const trackRef = useRef(null)
    // SKILL_AUTOPLAY_V1: the card track and the page scroll are independent.
    useGSAP(() => {
        const section = sectionRef.current
        const track = trackRef.current
        if (!section || !track) return

        const mm = gsap.matchMedia(section)
        mm.add('(min-width: 1280px) and (prefers-reduced-motion: no-preference)', () => {
            const cards = Array.from(track.querySelectorAll('.skill-card'))
            const count = skills.length
            const interval = 2300 // milliseconds between slide starts
            const transition = 0.75 // seconds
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

    return (
        <section
            ref={sectionRef}
            className="skill"
            id="skill"
            aria-labelledby="skill-title"
        >
            <div className="skill-viewport">
                <div className="skill-stage">

                    {/* 왼쪽 고정 콘텐츠 */}
                    <div className="skill-intro">

                        <h2
                            className="skill-title"
                            id="skill-title"
                        >
                            FROM IDEAS<br />
                            TO<br />
                            REALITY.
                        </h2>

                        <p className="skill-intro-description">
                            머릿속 아이디어를 디자인으로 구체화하고,
                            다양한 기술을 활용해 실제 웹 경험으로 구현합니다.
                        </p>

                        <button
                            className="skill-scroll-button"
                            type="button"
                            onClick={moveNextCard}
                        >
                            SCROLL DOWN

                            <img
                                src={icons.arrowDown}
                                alt=""
                            />
                        </button>

                    </div>

                    {/* 오른쪽 기술 카드 */}
                    <div className="skill-card-area">
                        <div
                            ref={trackRef}
                            className="skill-card-track"
                            tabIndex={0}
                            aria-label="기술 카드 목록 (포커스 시 자동 이동 일시정지)"
                        >
                            {/* 상단에 보이는 마지막 카드 */}
                            <SkillCard
                                skill={skills[2]}
                                duplicate
                            />

                            {/* 실제 기술 카드 3개 */}
                            {skills.map((skill) => (
                                <SkillCard
                                    key={skill.id}
                                    skill={skill}
                                />
                            ))}

                            {/* Loop clones: the next card is also visible at the wrap. */}
                            <SkillCard
                                skill={skills[0]}
                                duplicate
                            />
                            <SkillCard
                                skill={skills[1]}
                                duplicate
                            />
                        </div>
                    </div>

                </div>
            </div>
        </section>
    )
}