const museumPath = '/images/projects/national-museum'

export const nationalMuseum = {
    variant: 'compact',
    tagline: '정보 접근성과 콘텐츠 가독성을 개선한 웹퍼블리싱 팀 프로젝트',

    cover: {
        laptop: `${museumPath}/museum-mockup-laptop.png`,
    },

    metadata: [
        ['TYPE', '5인 팀 프로젝트'],
        ['PERIOD', '2026.07 – 08'],
        ['CONTRIBUTION', '20%'],
        ['WORK HOURS', '약 110h'],
        ['ROLE', 'UI/UX · 웹퍼블리싱'],
    ],

    // 01. OVERVIEW & MY ROLE
    overview: {
        items: [
            {
                label: 'PROBLEM',
                title: '정보 탐색 및 가독성',
                body: '관람 정보와 전시 콘텐츠를 쉽게 찾을 수 있도록 기존 사이트의 정보 구조를 분석했습니다.',
            },
            {
                label: 'GOAL',
                title: '직관적인 디지털 관람 경험',
                body: '관람에 필요한 정보를 명확히 구분하고 시각적 위계와 일관성을 개선했습니다.',
            },
            {
                label: 'MY ROLE',
                title: '메인 일부 및 서브 페이지',
                body: '5인 팀에서 메인 온라인 전시관 섹션과 관람안내·로그인 페이지의 UI 설계 및 웹퍼블리싱을 담당했습니다.',
            },
        ],
        techStack: 'Figma / HTML / CSS / JavaScript',
    },

    // 02. KEY FEATURES
    featuresDescription: '팀 프로젝트에서 직접 담당한 기능을 중심으로 소개합니다.',
    features: [
        {
            title: '온라인 전시관 인터랙션',
            description: '온라인 전시관 콘텐츠를 슬라이드 형태로 구성하고 JavaScript를 활용해 탐색 인터랙션을 구현했습니다. 콘텐츠와 조작 요소가 명확히 구분되도록 배치했습니다.',
            technology: 'HTML · CSS · JavaScript',
            layout: 'stack',
            images: [
                {
                    src: `${museumPath}/museum-exhibition.png`,
                    caption: 'ONLINE EXHIBITION / SLIDER',
                },
            ],
        },
        {
            title: '관람안내 · 로그인 UI 퍼블리싱',
            description: '관람 정보는 카드형 레이아웃으로 정리하고, 로그인 페이지는 입력 폼과 버튼을 포함한 UI를 구현했습니다. 두 서브 페이지에 공통 스타일을 적용했습니다. 실제 회원 인증 연동은 구현 범위에서 제외했습니다.',
            technology: 'Figma · HTML · CSS',
            layout: 'museum-pair',
            images: [
                {
                    src: `${museumPath}/museum-visit-info.png`,
                    caption: 'VISITOR INFORMATION',
                },
                {
                    src: `${museumPath}/museum-login.png`,
                    caption: 'LOGIN UI',
                },
            ],
        },
    ],

    // 03. TROUBLESHOOTING & REVIEW
    troubleshooting: [
        {
            title: '팀 작업의 공통 UI 통일',
            problem: '팀원별로 제작한 화면의 공통 요소에 스타일 차이가 있었습니다.',
            solution: '불일치한 요소를 확인해 팀원과 공유하고 공통 스타일을 기준으로 수정했습니다.',
            result: '메인과 서브 페이지 사이의 디자인 일관성을 맞췄습니다.',
        },
    ],
    review: {
        body: '디자인을 실제 웹 화면으로 구현하며 마크업 구조와 CSS 레이아웃의 중요성을 배웠고, 팀 작업에서는 공통 규칙과 피드백이 완성도를 높인다는 점을 경험했습니다.',
    },
}
