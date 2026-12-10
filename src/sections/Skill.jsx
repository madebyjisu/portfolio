import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../hooks/gsap.js'
import { icons } from '../data/icons.js'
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
    const triggerRef = useRef(null)

    useGSAP(() => {
        const section = sectionRef.current
        const track = trackRef.current

        const mm = gsap.matchMedia(section)

        mm.add(
            '(min-width: 1280px) and (prefers-reduced-motion: no-preference)',
            () => {
                const cards = track.querySelectorAll(
                    '.skill-card:not(.duplicate)'
                )

                // 첫 번째 카드와 마지막 카드 사이 거리
                const getDistance = () => {
                    return (
                        cards[cards.length - 1].offsetTop -
                        cards[0].offsetTop
                    )
                }

                const animation = gsap.fromTo(
                    track,
                    { y: 0 },
                    {
                        y: () => -getDistance(),
                        ease: 'none',

                        scrollTrigger: {
                            trigger: section,
                            start: () => {
                                const header =
                                    document.querySelector('.main-header')

                                return `top ${header?.offsetHeight || 90}px`
                            },

                            end: 'bottom bottom',

                            scrub: 0.4,
                            invalidateOnRefresh: true,

                            // 카드 중앙에서 자연스럽게 멈춤
                            snap: {
                                snapTo: [0, 0.5, 1],
                                duration: {
                                    min: 0.2,
                                    max: 0.6,
                                },
                                delay: 0.1,
                                ease: 'power2.inOut',
                                inertia: false,
                            },
                        },
                    }
                )

                triggerRef.current = animation.scrollTrigger

                return () => {
                    triggerRef.current = null
                }
            }
        )

        return () => mm.revert()

    }, { scope: sectionRef })

    // ========================================
    // SCROLL DOWN 버튼
    // ========================================

    const moveNextCard = () => {
        const trigger = triggerRef.current

        if (!trigger) return

        const current = trigger.progress

        // 마지막 카드에서 WORKS로 이동
        if (current >= 0.99) {
            document.getElementById('works')
                ?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                })

            return
        }

        const next = current < 0.49 ? 0.5 : 1

        const target =
            trigger.start +
            (trigger.end - trigger.start) * next

        window.scrollTo({
            top: target,
            behavior: 'smooth',
        })
    }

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
                        >
                            {/* 상단에 살짝 보이는 카드 */}
                            <SkillCard
                                skill={skills[2]}
                                duplicate
                            />

                            {skills.map((skill) => (
                                <SkillCard
                                    key={skill.id}
                                    skill={skill}
                                />
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </section>
    )
}