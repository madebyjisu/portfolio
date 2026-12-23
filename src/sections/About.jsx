import { useRef } from 'react'
import { gsap, useGSAP } from '../hooks/gsap.js'
import './scss/About.scss'

const education = [
    '이젠아카데미 UXUI디자인 웹 프론트엔드개발 부트캠프',
    '그린컴퓨터아트학원 디지털 시각편집디자인 과정 수료',
    '국립강릉원주대학교 환경조경학과 입학',
    '예일디자인고등학교 실내장식디자인과',
]

const certificates = [
    'GTQ 포토샵 1급',
    'GTQi 일러스트 1급',
]

const traits = [
    {
        title: '01 DETAIL',
        description: '작은 디테일까지 꼼꼼하게',
    },
    {
        title: '02 HARMONY',
        description: '전체적인 균형과 조화를 중요하게',
    },
    {
        title: '03 CURIOUS',
        description: '새로운 것을 발견하고,\n더 나은 방법을 탐구하며',
    },
]

export default function About() {
    const aboutRef = useRef(null)

    useGSAP(() => {
        const section = aboutRef.current

        if (!section) return

        const mm = gsap.matchMedia(section)

        mm.add(
            '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
            () => {
                const tl = gsap.timeline({
                    paused: true,
                    defaults: {
                        ease: 'power3.out',
                    },
                })

                // 1. 검은색 앨범 등장
                tl.from('.about-album', {
                    y: 35,
                    autoAlpha: 0,
                    duration: 0.6,
                }, 0)

                // 2. LP판이 앨범 뒤에서 빠져나오기
                tl.from('.about-record', {
                    xPercent: 17.7,
                    autoAlpha: 0,
                    duration: 1,
                    ease: 'power2.inOut',
                }, 0.2)

                // 3. 타이틀 등장
                tl.from('.about-title', {
                    y: 15,
                    autoAlpha: 0,
                    duration: 0.45,
                }, 0.5)

                // 4. 자기소개 및 프로필 사진 등장
                tl.from([
                    '.about-description',
                    '.about-profile',
                ], {
                    y: 15,
                    autoAlpha: 0,
                    duration: 0.45,
                    stagger: 0.1,
                }, 0.65)

                // 5. 교육 이력 및 자격증 등장
                tl.from('.about-history', {
                    y: 12,
                    autoAlpha: 0,
                    duration: 0.45,
                }, 0.85)

                // 6. 핵심 강점 순차 등장
                tl.from('.trait-item', {
                    y: 12,
                    autoAlpha: 0,
                    duration: 0.4,
                    stagger: 0.1,
                }, 1)

                // ABOUT ME: replay after a genuine exit and re-entry.
                let hasEntered = false
                const observer = new IntersectionObserver(([entry]) => {
                    const visible = entry.intersectionRect.height
                    const viewport = Math.min(entry.boundingClientRect.height, window.innerHeight)
                    if (!hasEntered && entry.isIntersecting && visible >= viewport * 0.45) {
                        hasEntered = true
                        tl.restart()
                    } else if (hasEntered && (!entry.isIntersecting || visible <= viewport * 0.10)) {
                        hasEntered = false
                        tl.pause(0)
                    }
                }, { threshold: [0, 0.05, 0.1, 0.2, 0.3, 0.45, 0.6] })

                observer.observe(section)

                return () => {
                    observer.disconnect()
                }
            }
        )

        return () => mm.revert()

    }, { scope: aboutRef })

    return (
        <section
            ref={aboutRef}
            className="about"
            id="about"
            aria-labelledby="about-title"
        >
            <div className="about-stage">

                {/* LP판 */}
                <div className="about-record">
                    <img
                        src="/images/common/lp.png"
                        alt=""
                        width="1266"
                        height="1242"
                    />
                </div>

                {/* 자기소개 앨범 */}
                <article className="about-album">

                    <h2
                        className="about-title"
                        id="about-title"
                    >
                        ABOUT ME
                    </h2>

                    {/* 자기소개 */}
                    <div className="about-description">
                        <p>
                            안녕하세요! 디자인을 이해하고,
                            직접 구현하는 웹퍼블리셔 강지수입니다.
                        </p>

                        <p>
                            Figma로 설계한 화면을 HTML, CSS, JavaScript로 구현하고,
                            React를 활용한 컴포넌트 구성과 반응형 웹 제작을 경험했습니다.
                        </p>

                        <p>
                            작은 디테일도 놓치지 않도록 색상, 타이포그래피,
                            여백의 조화를 살피며 작업합니다.
                            문제가 생기면 원인을 찾아 해결하는 과정도 중요하게 생각합니다.
                        </p>

                        <p>
                            맡은 일에 책임감을 가지고 꾸준히 배우며,
                            사용하기 편하고 유지보수하기 좋은 웹을 만드는
                            웹퍼블리셔로 성장하겠습니다.
                        </p>
                    </div>

                    {/* 프로필 사진 */}
                    <div className="about-profile">
                        {/* 추후 프로필 이미지 삽입 */}
                    </div>

                    {/* 교육 이력 및 자격증 */}
                    <div className="about-history">
                        <ul
                            className="education-list"
                            aria-label="교육 이력"
                        >
                            {education.map((item) => (
                                <li key={item}>
                                    {item}
                                </li>
                            ))}
                        </ul>

                        <ul
                            className="certificate-list"
                            aria-label="자격증"
                        >
                            {certificates.map((item) => (
                                <li key={item}>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* 핵심 강점 */}
                    <ul className="about-traits">
                        {traits.map((trait) => (
                            <li
                                className="trait-item"
                                key={trait.title}
                            >
                                <h3>{trait.title}</h3>
                                <p>{trait.description}</p>
                            </li>
                        ))}
                    </ul>

                </article>
            </div>
        </section>
    )
}