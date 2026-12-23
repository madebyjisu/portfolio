import { Link } from 'react-router-dom'

const menus = [
    ['about', '01. ABOUT ME'],
    ['skill', '02. SKILL'],
    ['works', '03. WORKS'],
    ['contact', '04. CONTACT'],
]

// 기존 헤더 스타일 재사용
export function DetailHeader() {
    return (
        <header className="main-header cream">
            <div className="header-inner">
                <Link to="/" className="header-logo">
                    JISU
                </Link>

                <nav className="header-nav" aria-label="메인 메뉴">
                    <ul>
                        {menus.map(([id, label]) => (
                            <li key={id}>
                                <Link
                                    to={`/#${id}`}
                                    className={id === 'works' ? 'active' : ''}
                                >
                                    {label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </header>
    )
}

// 공통 섹션 타이틀
export function SectionHeading({
    index,
    title,
    description,
}) {
    return (
        <div className="detail-section-heading">
            <p className="detail-label">{index}</p>
            <h2>{title}</h2>

            {description && (
                <p className="detail-heading-description">
                    {description}
                </p>
            )}
        </div>
    )
}

// 공통 분석 항목
export function AnalysisItem({ item }) {
    return (
        <article className="detail-analysis-item">
            <p className="detail-label">{item.label}</p>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
        </article>
    )
}

// 공통 역할 카드
export function RoleCard({ item }) {
    return (
        <article className="detail-role-card">
            <p className="detail-label">{item.label}</p>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
        </article>
    )
}

// 이미지 및 캡션
export function DetailImage({ image }) {
    return (
        <figure className="detail-image">
            <img
                src={image.src}
                alt={image.caption}
                loading="lazy"
            />

            <figcaption>
                {image.caption}
            </figcaption>
        </figure>
    )
}

// 주요 기능 소개
export function FeatureRow({ feature, index }) {
    return (
        <article
            className={`detail-feature-row ${
                index % 2 !== 0 ? 'reverse' : ''
            }`}
        >
            <div
                className={`detail-feature-media ${feature.layout}`}
            >
                {feature.images.map((image) => (
                    <DetailImage
                        key={image.src}
                        image={image}
                    />
                ))}
            </div>

            <div className="detail-feature-description">
                <p className="detail-label">
                    FEATURE {String(index + 1).padStart(2, '0')}
                </p>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <hr />

                <span className="detail-feature-tech">
                    {feature.technology}
                </span>
            </div>
        </article>
    )
}

// 문제 해결 과정
export function TroubleshootingItem({ item, index }) {
    const steps = [
        {
            label: 'PROBLEM',
            title: '발생 문제',
            body: item.problem,
        },
        {
            label: 'SOLUTION',
            title: '해결 방식',
            body: item.solution,
        },
        {
            label: 'RESULT',
            title: '개선 내용',
            body: item.result,
        },
    ]

    return (
        <article className="detail-troubleshooting-item">
            <p className="detail-label">
                CASE {String(index + 1).padStart(2, '0')}
            </p>

            <h3 className="detail-issue-title">
                {item.title}
            </h3>

            <div className="detail-three-columns">
                {steps.map((step) => (
                    <AnalysisItem
                        key={step.label}
                        item={step}
                    />
                ))}
            </div>

            <hr />
        </article>
    )
}

// 깃허브 및 배포 사이트 버튼
export function DetailProjectButton({
    href,
    children,
    filled = false,
}) {
    const className =
        `detail-project-button ${filled ? 'filled' : ''}`

    if (!href) {
        return (
            <span
                className={`${className} disabled`}
                aria-disabled="true"
            >
                {children}
                <span className="detail-project-arrow" aria-hidden="true" />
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
            <span className="detail-project-arrow" aria-hidden="true" />
        </a>
    )
}

// ========================================
// 팀 프로젝트용 상세 페이지
// ========================================

export function CompactProjectSections({ detail }) {
    return (
        <>
            {/* 01. OVERVIEW & MY ROLE */}
            <section
                id="overview"
                className="detail-section"
            >
                <div className="detail-inner">

                    <SectionHeading
                        index="01 / OVERVIEW & MY ROLE"
                        title="프로젝트 개요 및 담당 역할"
                    />

                    <div className="detail-three-columns">
                        {detail.overview.items.map((item) => (
                            <AnalysisItem
                                key={item.label}
                                item={item}
                            />
                        ))}
                    </div>

                    <hr />

                    <div className="detail-tech-stack">
                        <p>TECH STACK</p>
                        <p>{detail.overview.techStack}</p>
                    </div>

                </div>
            </section>

            {/* 02. KEY FEATURES */}
            <section
                id="features"
                className="detail-section sky"
            >
                <div className="detail-inner">

                    <SectionHeading
                        index="02 / KEY FEATURES"
                        title="주요 기능 및 구현"
                        description={detail.featuresDescription}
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

            {/* 03. TROUBLESHOOTING & REVIEW */}
            <section
                id="review"
                className="detail-section"
            >
                <div className="detail-inner">

                    <SectionHeading
                        index="03 / TROUBLESHOOTING & REVIEW"
                        title="문제 해결 및 회고"
                    />

                    {detail.troubleshooting.map((item) => (
                        <article
                            className="detail-troubleshooting-item"
                            key={item.title}
                        >
                            <h3 className="detail-issue-title">
                                {item.title}
                            </h3>

                            <div className="detail-three-columns">

                                <AnalysisItem
                                    item={{
                                        label: 'PROBLEM',
                                        title: '발생 문제',
                                        body: item.problem,
                                    }}
                                />

                                <AnalysisItem
                                    item={{
                                        label: 'SOLUTION',
                                        title: '해결 방식',
                                        body: item.solution,
                                    }}
                                />

                                <AnalysisItem
                                    item={{
                                        label: 'RESULT',
                                        title: '개선 내용',
                                        body: item.result,
                                    }}
                                />

                            </div>
                        </article>
                    ))}

                    <hr />

                    <div className="detail-compact-review">
                        <p className="detail-label">
                            RETROSPECTIVE
                        </p>

                        <p className="detail-body">
                            {detail.review.body}
                        </p>
                    </div>

                </div>
            </section>
        </>
    )
}