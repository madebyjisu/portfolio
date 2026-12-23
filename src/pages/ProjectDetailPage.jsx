import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { projects } from '../data/projects.js'
import { projectDetails } from '../data/projectDetails.js'

import {
  DetailHeader,
  SectionHeading,
  AnalysisItem,
  RoleCard,
  DetailImage,
  FeatureRow,
  TroubleshootingItem,
  DetailProjectButton,
  CompactProjectSections,
} from '../components/ProjectDetailSections.jsx'

import NotFoundPage from './NotFoundPage.jsx'
import './scss/ProjectDetailPage.scss'
import './scss/NationalMuseum.scss'

const sectionMenus = [
  ['overview', 'OVERVIEW'],
  ['role', 'MY ROLE'],
  ['features', 'FEATURES'],
  ['responsive', 'RESPONSIVE'],
  ['troubleshooting', 'TROUBLESHOOTING'],
  ['review', 'REVIEW'],
]

const compactSectionMenus = [
  ['overview', 'OVERVIEW & MY ROLE'],
  ['features', 'FEATURES'],
  ['review', 'TROUBLESHOOTING & REVIEW'],
]

// ========================================
// 상세 페이지 내부 내비게이션
// ========================================

function DetailNavigation({ menus }) {
  const [activeSection, setActiveSection] =
    useState('overview')

  useEffect(() => {
    const updateActiveSection = () => {
      let current = menus[0]?.[0]

      const headerHeight =
        document.querySelector('.main-header')
          ?.offsetHeight || 90

      const navHeight =
        document.querySelector('.detail-navigation')
          ?.offsetHeight || 80

      // 페이지 최하단 도달 여부 확인
      const isAtBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 8

      // 최하단에서는 마지막 메뉴 활성화
      if (isAtBottom) {
        setActiveSection(menus[menus.length - 1][0])
        return
      }

      // 기존 섹션 활성화 조건
      menus.forEach(([id]) => {
        const section = document.getElementById(id)

        if (
          section &&
          section.getBoundingClientRect().top
          <= headerHeight + navHeight + 40
        ) {
          current = id
        }
      })

      setActiveSection(current)
    }

    updateActiveSection()

    window.addEventListener('scroll', updateActiveSection, {
      passive: true,
    })

    window.addEventListener('resize', updateActiveSection)

    return () => {
      window.removeEventListener(
        'scroll',
        updateActiveSection
      )

      window.removeEventListener(
        'resize',
        updateActiveSection
      )
    }
  }, [menus])

  const moveToSection = (e, id) => {
    e.preventDefault()

    document.getElementById(id)?.scrollIntoView({
      behavior: window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches ? 'instant' : 'smooth',
      block: 'start',
    })
  }

  return (
    <nav
      className="detail-navigation"
      aria-label="프로젝트 상세 목차"
    >
      <ul className="detail-inner">
        {menus.map(([id, label]) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className={
                activeSection === id
                  ? 'active'
                  : ''
              }
              aria-current={
                activeSection === id
                  ? 'location'
                  : undefined
              }
              onClick={(e) =>
                moveToSection(e, id)
              }
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

// ========================================
// 상세 페이지
// ========================================

export default function ProjectDetailPage() {
  const { slug } = useParams()

  const projectIndex = projects.findIndex(
    (item) => item.slug === slug
  )

  const project = projects[projectIndex]
  const detail = projectDetails[slug]

  const isCompact = detail?.variant === 'compact'

  const previousProject = projects[projectIndex - 1]
  const nextProject = projects[projectIndex + 1]

  // 다른 프로젝트 상세 페이지로 이동하면 상단에서 시작
  useLayoutEffect(() => {
    if (projectIndex >= 0) {
      try {
        sessionStorage.setItem('portfolio-active-project', slug)
      } catch {
        // Keep navigation available even when storage is blocked.
      }
    }

    window.scrollTo({
      top: 0,
      behavior: 'instant',
    })
  }, [slug, projectIndex])

  if (!project) {
    return <NotFoundPage />
  }

  // 아직 상세 데이터가 작성되지 않은 프로젝트
  if (!detail) {
    return (
      <div className="project-detail-page">
        <DetailHeader />

        <main className="detail-inner detail-pending">
          <Link to="/#works">
            ← BACK TO WORKS
          </Link>

          <h1>{project.title}</h1>
          {project.pdf ? (
            <a href={project.pdf} target="_blank" rel="noopener noreferrer">
              VIEW PORTFOLIO ↗
            </a>
          ) : (
            <p>상세 페이지 준비 중입니다.</p>
          )}
        </main>
      </div>
    )
  }

  return (
    <div
      className={`project-detail-page${isCompact ? ' compact' : ''}`}
      data-project={slug}
    >

      <DetailHeader />

      <main>

        {/* ========================================
                    프로젝트 커버
                ======================================== */}

        <section className="detail-cover">
          <div className="detail-inner">

            <Link
              to="/#works"
              className="detail-back"
            >
              ← BACK TO WORKS
            </Link>

            <div className="detail-cover-title">
              <p className="detail-label">
                TRACK {project.number || '01'} /
                PROJECT ARCHIVE
              </p>

              <h1>{project.title}</h1>

              <h2>{project.subtitle}</h2>

              <p>{detail.tagline}</p>

              <div className="detail-cover-buttons">
                <DetailProjectButton
                  href={project.github}
                >
                  GITHUB ↗
                </DetailProjectButton>

                <DetailProjectButton
                  href={project.website}
                  filled
                >
                  PLAY PROJECT ↗
                </DetailProjectButton>
              </div>
            </div>

            {/* 노트북 및 모바일 목업 */}
            <div className={`detail-cover-media ${detail.cover.phone ? '' : 'single-device'
              }`}>
              <img
                className="detail-laptop"
                src={detail.cover.laptop}
                alt={`${project.title} 데스크톱 메인 화면`}
              />

              {detail.cover.phone && (
                <img
                  className="detail-phone"
                  src={detail.cover.phone}
                  alt={`${project.title} 모바일 화면`}
                />
              )}
            </div>

            {/* 프로젝트 기본 정보 */}
            <dl className="detail-metadata">
              {detail.metadata.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>

          </div>
        </section>

        <DetailNavigation
          key={slug}
          menus={
            isCompact
              ? compactSectionMenus
              : sectionMenus
          }
        />
        {isCompact ? (
          <CompactProjectSections detail={detail} />
        ) : (
          <>



            {/* ========================================
                    01. OVERVIEW
                ======================================== */}

            <section
              id="overview"
              className="detail-section"
            >
              <div className="detail-inner">

                <SectionHeading
                  index="01 / OVERVIEW"
                  title="프로젝트 개요"
                  description={detail.overview.description}
                />

                <hr />

                <div className="detail-three-columns">
                  {detail.overview.items.map((item) => (
                    <AnalysisItem
                      key={item.label}
                      item={item}
                    />
                  ))}
                </div>

              </div>
            </section>

            {/* ========================================
                    02. MY ROLE
                ======================================== */}

            <section
              id="role"
              className="detail-section sky"
            >
              <div className="detail-inner">

                <SectionHeading
                  index="02 / MY ROLE"
                  title={detail.role.title}
                  description={detail.role.description}
                />

                <div className="detail-three-columns">
                  {detail.role.items.map((item) => (
                    <RoleCard
                      key={item.label}
                      item={item}
                    />
                  ))}
                </div>

                <hr />

                <div className="detail-tech-stack">
                  <p>TECH STACK</p>
                  <p>{detail.role.techStack}</p>
                </div>

              </div>
            </section>

            {/* ========================================
                    03. KEY FEATURES
                ======================================== */}

            <section
              id="features"
              className="detail-section"
            >
              <div className="detail-inner">

                <SectionHeading
                  index="03 / KEY FEATURES"
                  title="주요 기능 및 구현"
                  description="실제 구현 화면을 중심으로 핵심 기능을 소개합니다."
                />

                <div className="detail-feature-list">
                  {detail.features.map((feature, index) => (
                    <FeatureRow
                      key={feature.title}
                      feature={feature}
                      index={index}
                    />
                  ))}
                </div>

              </div>
            </section>

            {/* ========================================
                    04. RESPONSIVE
                ======================================== */}

            <section
              id="responsive"
              className="detail-section sky"
            >
              <div className="detail-inner">

                <SectionHeading
                  index="04 / RESPONSIVE WEB"
                  title="반응형 웹 구현"
                  description={detail.responsive.description}
                />

                <div className="detail-device-grid">
                  {detail.responsive.images.map((image) => (
                    <DetailImage
                      key={image.src}
                      image={image}
                    />
                  ))}
                </div>

                <p className="detail-body">
                  {detail.responsive.body}
                </p>

              </div>
            </section>

            {/* ========================================
                    05. TROUBLESHOOTING
                ======================================== */}

            <section
              id="troubleshooting"
              className="detail-section"
            >
              <div className="detail-inner">

                <SectionHeading
                  index="05 / TROUBLESHOOTING"
                  title="문제 해결 과정"
                  description="실제 개발 과정에서 확인한 문제와 수정 내용을 중심으로 기록합니다."
                />

                {detail.troubleshooting.map((item, index) => (
                  <TroubleshootingItem
                    key={item.title}
                    item={item}
                    index={index}
                  />
                ))}

              </div>
            </section>

            {/* ========================================
                    06. REVIEW
                ======================================== */}

            <section
              id="review"
              className="detail-section sky"
            >
              <div className="detail-inner">

                <SectionHeading
                  index="06 / RETROSPECTIVE"
                  title="프로젝트 회고"
                />

                <p className="detail-review-body">
                  {detail.review.body}
                </p>

                <p className="detail-body">
                  NEXT STEP / {detail.review.nextStep}
                </p>

              </div>
            </section>
          </>
        )}
      </main>

      {/* ========================================
                이전 / 다음 프로젝트
            ======================================== */}

      <footer className="detail-project-navigation">
        <div className="detail-inner">

          {previousProject ? (
            <Link
              to={`/projects/${previousProject.slug}`}
            >
              ← PREV TRACK {previousProject.number}
              {' / '}
              {previousProject.track}
            </Link>
          ) : (
            <Link to="/#works">
              ← BACK TO WORKS
            </Link>
          )}

          {isCompact && previousProject && (
            <Link to="/#works">
              BACK TO WORKS
            </Link>
          )}

          {nextProject?.pdf ? (
            <a href={nextProject.pdf} target="_blank" rel="noopener noreferrer">
              NEXT TRACK {nextProject.number}
              {' / '}
              {nextProject.track} →
            </a>
          ) : nextProject ? (
            <Link
              to={`/projects/${nextProject.slug}`}
            >
              NEXT TRACK {nextProject.number}
              {' / '}
              {nextProject.track} →
            </Link>
          ) : (
            <span className="detail-end-of-playlist">
              END OF PLAYLIST
            </span>
          )}

        </div>
      </footer>

    </div>
  )
}