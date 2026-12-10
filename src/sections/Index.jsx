import { useState, useEffect, useRef } from 'react'
import { scrollToChapter } from '../hooks/useChapterScroll.js'
import './scss/Index.scss'

const imagePath = '/images/index'

const tracks = [
    {
        id: 'about',
        number: '01',
        title: 'ABOUT ME',
        description: '디자인을 바라보는 저만의 시선과 가치관을 담았습니다.',
        image: `${imagePath}/tracklist-about.png`,
        duration: 216,
    },
    {
        id: 'skill',
        number: '02',
        title: 'SKILL',
        description: '생각을 구체적인 결과물로 만들어가는 도구들입니다.',
        image: `${imagePath}/tracklist-skill.png`,
        duration: 248,
    },
    {
        id: 'works',
        number: '03',
        title: 'WORKS',
        description: '아이디어가 하나의 경험이 되기까지의 기록입니다.',
        image: `${imagePath}/tracklist-works.png`,
        duration: 192,
    },
    {
        id: 'contact',
        number: '04',
        title: 'CONTACT',
        description: '새로운 인연과 이야기를 기다립니다.',
        image: `${imagePath}/tracklist-contact.png`,
        duration: 221,
    },
]

// 초 단위를 재생 시간으로 변환
const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60)
    const remaining = seconds % 60

    return `${minutes}:${String(remaining).padStart(2, '0')}`
}

export default function Index() {
    const [activeIndex, setActiveIndex] = useState(0)
    const [elapsedSeconds, setElapsedSeconds] = useState(0)
    const [isPreviewing, setIsPreviewing] = useState(false)
    const elapsedMsRef = useRef(0)

    const sectionRef = useRef(null)
    const orbitRef = useRef(null)

    const activeTrack = tracks[activeIndex]

    // ========================================
    // 원형 재생바 및 재생 시간
    // ========================================

    // INDEX_HOVER_PREVIEW_V3: display-only playback while hovering or keyboard focusing.
    useEffect(() => {
        const section = sectionRef.current
        if (!section || !isPreviewing) return

        const media = window.matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)')
        const durationMs = activeTrack.duration * 1000
        let frameId = null
        let previousTime = null
        let lastSecond = Math.floor(elapsedMsRef.current / 1000)
        let inView = false
        let running = false

        const animate = (now) => {
            if (!running) return
            if (previousTime !== null) {
                elapsedMsRef.current = (elapsedMsRef.current + Math.max(0, now - previousTime)) % durationMs
            }
            previousTime = now
            const seconds = Math.floor(elapsedMsRef.current / 1000)
            const progress = (elapsedMsRef.current * 10 / durationMs) % 1
            orbitRef.current?.style.setProperty(
                '--orbit-angle',
                `${-90 + progress * 360}deg`
            )
            if (seconds !== lastSecond) {
                setElapsedSeconds(seconds)
                lastSecond = seconds
            }
            frameId = requestAnimationFrame(animate)
        }
        const pause = () => {
            running = false
            if (frameId !== null) cancelAnimationFrame(frameId)
            frameId = null
            previousTime = null
        }
        const syncPlayback = () => {
            const style = window.getComputedStyle(section)
            const canPlay = media.matches && !document.hidden && inView &&
                style.visibility === 'visible' && Number(style.opacity) >= 0.98
            if (!canPlay) pause()
            else if (!running) {
                running = true
                frameId = requestAnimationFrame(animate)
            }
        }
        const intersection = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting && entry.intersectionRatio >= 0.3
            syncPlayback()
        }, { threshold: [0, 0.3] })
        const visibility = new MutationObserver(syncPlayback)
        intersection.observe(section)
        visibility.observe(section, { attributes: true, attributeFilter: ['style', 'class'] })
        document.addEventListener('visibilitychange', syncPlayback)
        media.addEventListener('change', syncPlayback)
        return () => {
            intersection.disconnect()
            visibility.disconnect()
            document.removeEventListener('visibilitychange', syncPlayback)
            media.removeEventListener('change', syncPlayback)
            pause()
        }
    }, [activeIndex, activeTrack.duration, isPreviewing])

    // ========================================
    // 트랙 변경
    // ========================================

    const selectTrack = (index) => {
        if (index === activeIndex) return

        elapsedMsRef.current = 0
        setElapsedSeconds(0)
        setActiveIndex(index)

        orbitRef.current?.style.setProperty(
            '--orbit-angle',
            '-90deg'
        )
    }

    const moveToSection = (id) => {
        scrollToChapter(id)
    }

    return (
        <section
            ref={sectionRef}
            className="index"
            id="index"
            aria-labelledby="index-title"
        >
            <div className="index-stage">

                {/* 왼쪽 LP 영역 */}
                <div className="index-record" aria-hidden="true">

                    {/* 기존 LP 이미지 재사용 */}
                    <img
                        className="index-lp"
                        src="/images/common/lp.png"
                        alt=""
                    />

                    {/* 고정된 원형 재생바 */}
                    <div className="index-ring" />

                    {/* 회전하는 재생바 표시 */}
                    <div className="index-orbit" ref={orbitRef}>
                        <span className="index-marker" />
                    </div>

                    {/* 현재 트랙 */}
                    <div className="index-current-track">
                        <span className="track-number">
                            {activeTrack.number}.
                        </span>

                        <span className="track-name">
                            {activeTrack.title}
                        </span>
                    </div>

                    {/* 실시간 재생 시간 */}
                    <div className="index-duration">
                        <span>
                            {formatTime(elapsedSeconds)}
                        </span>

                        <span className="separator">/</span>

                        <span>
                            {formatTime(activeTrack.duration)}
                        </span>
                    </div>
                </div>

                {/* 오른쪽 콘텐츠 영역 */}
                <div className="index-content">
                    <h2 className="index-title" id="index-title">
                        IN MY<br />
                        OWN RHYTHM.
                    </h2>

                    <p className="index-description">
                        정해진 틀을 넘어 새로운 시선으로 바라보고,
                        디자인과 코드를 연결해 더 나은 경험을 만들어갑니다.
                    </p>

                    <nav
                        className="index-tracklist"
                        aria-label="포트폴리오 목차"
                    >
                        <h3 className="tracklist-title">
                            TRACKLIST
                        </h3>

                        <ul className="tracklist">
                            {tracks.map((track, index) => (
                                <li
                                    key={track.id}
                                    className={
                                        activeIndex === index
                                            ? 'track-item active'
                                            : 'track-item'
                                    }
                                >
                                    <button
                                        type="button"
                                        className="track-button"
                                        onMouseEnter={() => {
                                            selectTrack(index)
                                            setIsPreviewing(true)
                                        }}
                                        onMouseLeave={() => setIsPreviewing(false)}
                                        onFocus={(event) => {
                                            selectTrack(index)
                                            if (event.currentTarget.matches(':focus-visible')) {
                                                setIsPreviewing(true)
                                            }
                                        }}
                                        onBlur={() => setIsPreviewing(false)}
                                        onClick={() => {
                                            selectTrack(index)
                                            setIsPreviewing(false)
                                            moveToSection(track.id)
                                        }}
                                    >
                                        <img
                                            className="track-thumbnail"
                                            src={track.image}
                                            alt=""
                                        />

                                        <div className="track-info">
                                            <span className="track-title">
                                                {track.number}. {track.title}
                                            </span>

                                            <span className="track-description">
                                                {track.description}
                                            </span>
                                        </div>

                                        <span className="track-duration">
                                            {formatTime(track.duration)}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>
            </div>
        </section>
    )
}