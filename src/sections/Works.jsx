import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap, useGSAP } from '../hooks/gsap.js'
import { installWorksTouchLock } from '../hooks/worksTouchLock.js'
import { projects } from '../data/projects.js'
import { icons } from '../data/icons.js'
import './scss/Works.scss'

// 재생 시간 형식 변환
const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60)
    const remaining = Math.floor(seconds % 60)

    return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`
}

// 공통 플레이어 버튼
function PlayerButton({
    icon,
    label,
    onClick,
    active = false,
    pressed,
    expanded,
    children,
}) {
    return (
        <button
            type="button"
            className={`player-button ${active ? 'active' : ''}`}
            aria-label={label}
            aria-pressed={pressed}
            aria-expanded={expanded}
            title={label}
            onClick={onClick}
        >
            {icon ? <img src={icon} alt="" /> : children}
        </button>
    )
}

// 프로젝트 외부 링크
function ProjectLink({ href, children, primary = false }) {
    const className =
        `project-link ${primary ? 'primary' : ''}`

    if (!href) {
        return (
            <span
                className={`${className} disabled`}
                aria-disabled="true"
            >
                {children}
                <img src={icons.arrowUpRight} alt="" />
            </span>
        )
    }

    return (
        <a
            className={className}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
        >
            {children}
            <img src={icons.arrowUpRight} alt="" />
        </a>
    )
}

export default function Works() {
    const sectionRef = useRef(null)
    const touchNavigationRef = useRef(null)
    const touchStateRef = useRef({ index: 0, count: projects.length, queueOpen: false })

    const [activeIndex, setActiveIndex] = useState(() => {
        try {
            const savedSlug = sessionStorage.getItem('portfolio-active-project')
            const savedIndex = projects.findIndex((item) => item.slug === savedSlug)
            return savedIndex >= 0 ? savedIndex : 0
        } catch {
            return 0
        }
    })
    const [isPlaying, setIsPlaying] = useState(true)
    const [isRepeat, setIsRepeat] = useState(false)
    const [isQueueOpen, setIsQueueOpen] = useState(false)
    const [isVisible, setIsVisible] = useState(false)
    const [elapsed, setElapsed] = useState(0)

    const project = projects[activeIndex]

    // Remember the current track in this browser tab.
    useEffect(() => {
        try {
            sessionStorage.setItem('portfolio-active-project', project.slug)
        } catch {
            // Storage can be unavailable in restricted browser environments.
        }
    }, [project.slug])

    const progress =
        (elapsed / project.duration) * 100

    // ========================================
    // 1. 프로젝트 변경
    // ========================================

    const selectProject = (index) => {
        setActiveIndex(
            (index + projects.length) % projects.length
        )

        setElapsed(0)
        setIsQueueOpen(false)
    }

    const nextProject = () => {
        selectProject(activeIndex + 1)
    }

    const previousProject = () => {
        selectProject(activeIndex - 1)
    }

    // ========================================
    // 스크롤을 통한 프로젝트 변경
    // ========================================

    useEffect(() => {
        const handleChapterStep = (event) => {
            const direction = event.detail.direction
            const nextIndex = activeIndex + direction

            // 첫 번째 또는 마지막 프로젝트에서는
            // 기존 챕터 스크롤 허용
            if (
                nextIndex < 0 ||
                nextIndex >= projects.length
            ) return

            // WORKS 내부에서 프로젝트 변경
            event.preventDefault()

            setActiveIndex(nextIndex)
            setElapsed(0)
            setIsQueueOpen(false)
        }

        window.addEventListener(
            'works:chapter-step',
            handleChapterStep
        )

        return () => {
            window.removeEventListener(
                'works:chapter-step',
                handleChapterStep
            )
        }
    }, [activeIndex])

    // WORKS_TOUCH_LOCK_V2: a single stable controller survives track changes.
    useEffect(() => {
        const section = sectionRef.current
        if (!section) return
        const controller = installWorksTouchLock(section, {
            getState: () => touchStateRef.current,
            onStep: (index) => {
                setActiveIndex(index)
                setElapsed(0)
                setIsQueueOpen(false)
            },
        })
        touchNavigationRef.current = controller
        return () => {
            controller.destroy()
            touchNavigationRef.current = null
        }
    }, [])

    useEffect(() => {
        touchStateRef.current = { index: activeIndex, count: projects.length, queueOpen: isQueueOpen }
        touchNavigationRef.current?.projectChanged()
    }, [activeIndex, isQueueOpen])

    // ========================================
    // 2. 화면 진입 감지
    // ========================================

    useEffect(() => {
        const section = sectionRef.current

        if (!section) return

        const observer = new IntersectionObserver(
            ([entry]) => {
                setIsVisible(entry.isIntersecting)
            },
            {
                threshold: 0.3,
            }
        )

        observer.observe(section)

        return () => observer.disconnect()
    }, [])

    // ========================================
    // 3. 재생 시간
    // ========================================

    useEffect(() => {
        if (!isPlaying || !isVisible) return

        const timer = window.setInterval(() => {
            setElapsed((current) =>
                Math.min(current + 1, project.duration)
            )
        }, 1000)

        return () => window.clearInterval(timer)
    }, [isPlaying, isVisible, project.duration])

    // 재생 종료 처리
    useEffect(() => {
        if (
            !isPlaying ||
            !isVisible ||
            elapsed < project.duration
        ) return

        const timer = window.setTimeout(() => {
            if (!isRepeat) {
                setActiveIndex((current) =>
                    (current + 1) % projects.length
                )
                setIsQueueOpen(false)
            }

            setElapsed(0)
        }, 300)

        return () => window.clearTimeout(timer)
    }, [
        elapsed,
        project.duration,
        isPlaying,
        isVisible,
        isRepeat,
    ])

    // ========================================
    // 4. 프로젝트 전환 애니메이션
    // ========================================

    useGSAP(() => {
        if (!isVisible) return

        const mm = gsap.matchMedia(sectionRef.current)

        mm.add(
            '(prefers-reduced-motion: no-preference)',
            () => {
                gsap.fromTo(
                    ['.player-cover', '.project-info'],
                    {
                        autoAlpha: 0,
                        y: 12,
                    },
                    {
                        autoAlpha: 1,
                        y: 0,
                        duration: 0.45,
                        stagger: 0.08,
                        ease: 'power2.out',
                    }
                )
            }
        )

        return () => mm.revert()

    }, {
        scope: sectionRef,
        dependencies: [activeIndex, isVisible],
        revertOnUpdate: true,
    })

    const metadata = [
        ['TYPE', project.type],
        ['ROLE', project.role],
        ['CONTRIBUTION', project.contribution],
        ['PERIOD', project.period],
        ['TOOLS', project.tools],
    ]

    return (
        <section
            ref={sectionRef}
            id="works"
            className={`works ${project.theme}`}
            aria-label="Selected Works"
        >
            <div className="works-stage">

                {/* 웨이브 배경 */}
                <img
                    className="works-wave"
                    src="/images/works/wave.png"
                    alt=""
                />

                {/* 좌우 아카이브 문구 */}
                <span className="works-archive">
                    DESIGN ARCHIVE · 2024–2026
                </span>

                <span className="works-track-count">
                    SELECTED WORKS — {project.number} / {String(projects.length).padStart(2, '0')}
                </span>

                {/* 왼쪽 LP 플레이어 */}
                <div className="works-player">

                    {/* 회전하는 LP판 */}
                    <div className="player-record">
                        <img
                            src={project.record}
                            alt=""
                            className={
                                isPlaying && isVisible
                                    ? 'spinning'
                                    : ''
                            }
                        />
                    </div>

                    <div className="player-body">

                        {/* 프로젝트 대표 이미지 */}
                        <div className="player-cover">
                            <img
                                src={project.cover}
                                alt={project.pdf ? 'DOONUT 브랜드 간판 목업' : `${project.name} 메인 화면`}
                            />
                        </div>

                        {/* 앨범 제목 */}
                        <div className="player-title">
                            <h3>{project.name}</h3>
                            <p>JISU DESIGN LAB.</p>
                        </div>

                        {/* 재생바 */}
                        <div className="player-progress">
                            <input
                                type="range"
                                min="0"
                                max={project.duration}
                                value={elapsed}
                                aria-label="프로젝트 재생 위치"
                                aria-valuetext={formatTime(elapsed)}
                                onChange={(e) =>
                                    setElapsed(Number(e.target.value))
                                }
                                style={{
                                    '--progress': `${progress}%`,
                                }}
                            />

                            <div className="player-time">
                                <span>{formatTime(elapsed)}</span>
                                <span>{formatTime(project.duration)}</span>
                            </div>
                        </div>

                        {/* 플레이어 조작 버튼 */}
                        <div className="player-controls">

                            <PlayerButton
                                icon={icons.playerRepeat}
                                label="현재 프로젝트 반복"
                                active={isRepeat}
                                pressed={isRepeat}
                                onClick={() =>
                                    setIsRepeat((value) => !value)
                                }
                            />

                            <PlayerButton
                                icon={icons.playerPrevious}
                                label="이전 프로젝트"
                                onClick={previousProject}
                            />

                            <PlayerButton
                                icon={
                                    isPlaying
                                        ? icons.playerPause
                                        : null
                                }
                                label={
                                    isPlaying
                                        ? '일시정지'
                                        : '재생'
                                }
                                onClick={() =>
                                    setIsPlaying((value) => !value)
                                }
                            >
                                <span className="player-play-symbol" />
                            </PlayerButton>

                            <PlayerButton
                                icon={icons.playerNext}
                                label="다음 프로젝트"
                                onClick={nextProject}
                            />

                            <PlayerButton
                                icon={icons.playerQueue}
                                label="재생 목록"
                                active={isQueueOpen}
                                expanded={isQueueOpen}
                                onClick={() =>
                                    setIsQueueOpen((value) => !value)
                                }
                            />
                        </div>

                        {/* 프로젝트 재생 목록 */}
                        {isQueueOpen && (
                            <div className="player-queue">
                                <h3>TRACKLIST</h3>

                                <ul>
                                    {projects.map((item, index) => (
                                        <li key={item.slug}>
                                            <button
                                                type="button"
                                                className={
                                                    activeIndex === index
                                                        ? 'active'
                                                        : ''
                                                }
                                                onClick={() =>
                                                    selectProject(index)
                                                }
                                            >
                                                <span>{item.number}.</span>
                                                <span>{item.name}</span>
                                                <span>
                                                    {formatTime(item.duration)}
                                                </span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>

                {/* 오른쪽 프로젝트 소개 */}
                <article className="project-info">

                    <p className="project-discipline">
                        {project.discipline}
                    </p>

                    <h2 className="project-title">
                        {project.name}
                    </h2>

                    <p className="project-track">
                        TRACK {project.number} · {project.track}
                    </p>

                    {/* WORKS_INTRO_COMPACT_V1 */}
                    <div className="project-summary">
                        <p className="project-concept">{project.concept}</p>
                        <div className="project-description">
                            {project.description.map((text) => (
                                <p key={text}>{text}</p>
                            ))}
                        </div>
                        <p className="project-keywords">{project.keywords}</p>
                    </div>

                    <dl className="project-metadata">
                        {metadata.map(([label, value]) => (
                            <div key={label}>
                                <dt>{label}</dt>
                                <dd>{value}</dd>
                            </div>
                        ))}
                    </dl>

                    {/* 프로젝트 이동 링크 */}
                    <div className="project-links">

                        {project.pdf ? (
                            <ProjectLink href={project.pdf} primary>
                                VIEW PORTFOLIO
                            </ProjectLink>
                        ) : (
                            <>
                                <Link
                                    className="project-link"
                                    to={`/projects/${project.slug}`}
                                >
                                    VIEW DETAILS
                                    <img src={icons.arrowUpRight} alt="" />
                                </Link>

                                <ProjectLink href={project.github}>
                                    GITHUB
                                </ProjectLink>

                                <ProjectLink href={project.website} primary>
                                    PLAY PROJECT
                                </ProjectLink>
                            </>
                        )}

                    </div>
                </article>
            </div>
        </section>
    )
}