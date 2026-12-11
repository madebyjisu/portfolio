import { nationalMuseum } from './nationalMuseum.js'

const smallstuffPath = '/images/projects/smallstuff'

const smallstuff = {
    tagline: '좋은 점은 지키고, 고르는 과정은 보완하다.',

    cover: {
        laptop: `${smallstuffPath}/smallstuff-mockup-laptop.png`,
        phone: `${smallstuffPath}/smallstuff-mockup-phone.png`,
    },

    metadata: [
        ['TYPE', '개인 프로젝트'],
        ['PERIOD', '2026.11 – 12'],
        ['CONTRIBUTION', '100%'],
        ['WORK HOURS', '약 160h'],
        ['ROLE', '기획 · 디자인 · 퍼블리싱 · 개발'],
    ],

    // 01. OVERVIEW
    overview: {
        description:
            '반려견의 신체 치수와 생활 환경에 맞는 상품 선택부터 주문, 선물하기, 구매 후 관리까지 연결되는 쇼핑 흐름을 구현했습니다.',

        items: [
            {
                label: 'PROBLEM',
                title: '사이즈 선택의 어려움',
                body: '반려견의 치수와 상품 실측을 직접 대조해야 하고, 계단 높이가 적절한지 판단하기 어렵습니다.',
            },
            {
                label: 'GOAL',
                title: '확신 있는 상품 선택',
                body: '등록한 반려견 정보와 상품 데이터를 비교하여 구매 판단에 필요한 근거를 제공합니다.',
            },
            {
                label: 'DIRECTION',
                title: '브랜드 아이덴티티 유지',
                body: '사진 중심의 무채색 디자인을 유지하면서 상품 비교, 반복되는 주문 정보 입력 및 구매 후 관리 동선을 보완했습니다.',
            },
        ],
    },

    // 02. MY ROLE
    role: {
        title: '기획부터 구현까지',
        description:
            '서비스 분석, UI 설계, 웹퍼블리싱, 프런트엔드 구현 및 배포까지 전 과정을 단독으로 담당했습니다.',

        items: [
            {
                label: '01 PLANNING',
                title: '서비스 기획',
                body: '기존 서비스 분석 · 문제 정의 · 구매 흐름 및 맞춤 비교 기능 설계',
            },
            {
                label: '02 DESIGN',
                title: 'UI 디자인',
                body: 'Figma 와이어프레임 · 디자인 시스템 · 공통 UI 및 반응형 설계',
            },
            {
                label: '03 DEVELOPMENT',
                title: '웹 구현',
                body: 'React · TypeScript · SCSS 기반 반응형 구현 · Firebase 연동 및 상태 관리 · Vercel 배포',
            },
        ],

        techStack:
            'Figma / React / TypeScript / SCSS / Zustand / Firebase / Gemini (Firebase AI Logic) / Swiper / Vercel',
    },

    // 03. FEATURES
    features: [
        {
            title: '반려견 맞춤 사이즈 비교',
            description:
                '상품별 치수 측정 안내 이미지와 실측표를 제공하고, 등록한 반려견의 목둘레·가슴둘레·등길이를 상품 치수와 비교해 추천 사이즈를 안내합니다. 계단 상품은 반려견 체형과 단 높이 등 규격을 비교하도록 구현했습니다.',
            technology:
                'React · TypeScript · 상품 JSON · Firebase',

            layout: 'stack',
            images: [
                {
                    src: `${smallstuffPath}/smallstuff-measurements.png`,
                    caption: '01 / SIZE CHART',
                },
                {
                    src: `${smallstuffPath}/smallstuff-fit-results.png`,
                    caption: '02 / FIT COMPARISON',
                },
            ],
        },

        {
            title: '회원 인증 및 마이페이지 관리',
            description:
                '이메일·Google 로그인과 회원별 데이터 관리를 구현했습니다. 등록한 반려견 정보는 상품 비교에 활용하고, 기본 주문자 정보와 배송지는 저장하여 일반 주문서에 자동으로 불러오도록 연결했습니다.',
            technology: 'Firebase Auth · Firestore · Zustand',

            layout: 'stack',
            images: [
                {
                    src: `${smallstuffPath}/smallstuff-mypage.png`,
                    caption: 'MY PAGE / OVERVIEW',
                },
                {
                    src: `${smallstuffPath}/smallstuff-pet-profile.png`,
                    caption: 'REGISTERED PET PROFILE',
                },
            ],
        },

        {
            title: '주문 · 가상 결제 및 구매 후 관리',
            description:
                '상품 옵션·수량과 쿠폰·적립금을 주문 금액에 연동하고, 30,000원 선물 쿠폰의 남은 금액은 가상 결제 완료 시 적립금으로 전환합니다. 선물은 직접 배송지를 입력하거나 수령인이 공유 링크에서 등록할 수 있으며, 주문내역의 상품별 교환·반품 신청과 조건에 따른 배송지 변경도 구현했습니다.',
            technology: 'React · Zustand · Firestore',

            layout: 'pair',
            images: [
                {
                    src: `${smallstuffPath}/smallstuff-cart.png`,
                    caption: 'SHOPPING CART',
                },
                {
                    src: `${smallstuffPath}/smallstuff-checkout.png`,
                    caption: 'ORDER / CHECKOUT',
                },
            ],
        },

        {
            title: 'AI 쇼핑 상담',
            description:
                '상품 탐색 중 상담 패널에서 사이즈·배송 등 궁금한 내용을 질문할 수 있습니다. Firebase AI Logic의 Gemini와 상품 데이터를 연동하고, 판매 중이며 품절되지 않은 상품을 추천 후보로 제한했습니다.',
            technology: 'Firebase AI Logic · Gemini · TypeScript',

            layout: 'chat',
            images: [
                {
                    src: `${smallstuffPath}/smallstuff-chat-entry.png`,
                    caption: 'AI SHOPPING ASSISTANT',
                },
                {
                    src: `${smallstuffPath}/smallstuff-chat-detail.png`,
                    caption: 'CHAT UI / DETAIL',
                },
            ],
        },

        {
            title: '재사용 가능한 상품 카드',
            description:
                'TypeScript Props의 variant로 메인·상품 목록·위시리스트의 카드 유형을 구분했습니다. 하나의 ProductCard에서 가격, 할인율, 품절 및 추천 사이즈를 조건부 렌더링해 UI 일관성과 재사용성을 높였습니다.',
            technology: 'React · TypeScript · SCSS',

            layout: 'component',
            images: [
                {
                    src: `${smallstuffPath}/smallstuff-product-card-code.png`,
                    caption: 'PRODUCTCARD.TSX / PROPS',
                },
                {
                    src: `${smallstuffPath}/smallstuff-card-default.png`,
                    caption: 'DEFAULT',
                },
                {
                    src: `${smallstuffPath}/smallstuff-card-sale.png`,
                    caption: 'SALE',
                },
                {
                    src: `${smallstuffPath}/smallstuff-card-wishlist.png`,
                    caption: 'WISHLIST',
                },
            ],
        },
    ],

    // 04. RESPONSIVE
    responsive: {
        description:
            '화면 너비에 따라 상품 목록, 메뉴 및 마이페이지의 구조와 여백을 조정했습니다.',

        images: [
            {
                src: `${smallstuffPath}/smallstuff-responsive-desktop.png`,
                caption: 'DESKTOP',
            },
            {
                src: `${smallstuffPath}/smallstuff-responsive-tablet.png`,
                caption: 'TABLET',
            },
            {
                src: `${smallstuffPath}/smallstuff-responsive-mobile.png`,
                caption: 'MOBILE',
            },
        ],

        body: 'PC · 태블릿 · 모바일에서 콘텐츠의 가독성과 조작 편의성을 고려해 메뉴, 버튼, 간격을 조정했습니다.',
    },

    // 05. TROUBLESHOOTING
    troubleshooting: [
        {
            title: 'AI 상품 추천 조건 보완',

            problem:
                '판매 대상과 품절 상태에 따라 추천 결과를 구분할 필요가 있었습니다.',

            solution:
                'variant의 saleStatus 및 soldOut 조건을 함께 확인하도록 필터를 수정했습니다.',

            result:
                '판매 중이며 품절되지 않은 상품을 추천 대상으로 제한했습니다.',
        },
        {
            title: '모바일 마이페이지 레이아웃 개선',

            problem:
                '좁은 화면에서 기존 메뉴와 여백이 불편하게 보였습니다.',

            solution:
                '태블릿·모바일 전용 메뉴 구조와 버튼 너비, 간격을 조정했습니다.',

            result:
                '작은 화면에서도 메뉴와 콘텐츠를 더 간결하게 탐색하도록 구성했습니다.',
        },
    ],

    // 06. REVIEW
    review: {
        body: '기획한 화면을 실제 데이터와 연결하며 UI뿐 아니라 상태 관리와 데이터 일관성이 사용자 경험에 중요하다는 점을 배웠습니다. 공통 UI와 반응형 레이아웃을 설계하고, 피드백을 반영해 배송지 입력과 주문 관리 동선을 보완했습니다. 가상 결제 기반의 시연용 프로젝트이며 실제 결제·배송·환불은 구현 범위에 포함하지 않았습니다.',

        nextStep:
            '실제 사용성 테스트를 통한 맞춤 비교 기준 검증 및 접근성 보완',
    },
}

const coupangPath = '/images/projects/coupang-play'

const coupangPlay = {
    variant: 'compact',

    tagline: '콘텐츠 탐색과 사용자별 이용 경험을 개선한 OTT 팀 프로젝트',

    cover: {
        laptop: `${coupangPath}/coupang-mockup-laptop.png`,
    },

    metadata: [
        ['TYPE', '6인 팀 프로젝트'],
        ['PERIOD', '2026.09 – 11'],
        ['CONTRIBUTION', '25%'],
        ['WORK HOURS', '약 140h'],
        ['ROLE', 'UI/UX · 프론트엔드'],
    ],

    // 01. OVERVIEW & MY ROLE
    overview: {
        items: [
            {
                label: 'PROBLEM',
                title: '탐색 및 개인 영역의 복잡성',
                body: '콘텐츠별 탐색 구조와 이용 조건을 구분하고 계정 기능에 쉽게 접근하도록 개선하고자 했습니다.',
            },
            {
                label: 'GOAL',
                title: '개인화된 OTT 이용 경험',
                body: '콘텐츠 분류와 이용 기록을 정리하고 사용자별 이용 흐름을 연결했습니다.',
            },
            {
                label: 'MY ROLE',
                title: '인증 및 마이페이지 담당',
                body: '6인 팀에서 로그인·회원가입, 프로필별 마이페이지, 사용자 데이터 및 결제 정보 연동을 담당했습니다.',
            },
        ],

        techStack:
            'Figma / React / JavaScript / SCSS / Zustand / Firebase / TMDB API',
    },

    // 02. KEY FEATURES
    featuresDescription:
        '팀 프로젝트에서 직접 담당한 기능을 중심으로 소개합니다.',

    features: [
        {
            title: '회원 인증 및 프로필 관리',

            description:
                'Firebase Auth로 로그인·회원가입을 구현하고 프로필 선택, 생성, 수정 화면을 연결했습니다. 계정 내 프로필별로 개인 데이터를 구분하도록 구성했습니다.',

            technology: 'React · Firebase Auth · Firestore',

            layout: 'auth-grid',

            images: [
                {
                    src: `${coupangPath}/coupang-login.png`,
                    caption: 'LOGIN',
                },
                {
                    src: `${coupangPath}/coupang-profile-select.png`,
                    caption: 'SELECT PROFILE',
                },
                {
                    src: `${coupangPath}/coupang-profile-create.png`,
                    caption: 'CREATE PROFILE',
                },
                {
                    src: `${coupangPath}/coupang-profile-edit.png`,
                    caption: 'EDIT PROFILE',
                },
            ],
        },

        {
            title: '마이페이지 및 시청 기록',

            description:
                '프로필별 시청 기록, 찜한 콘텐츠 등을 마이페이지에 표시했습니다. 콘텐츠의 재생 위치와 완료 여부를 저장해 시청 기록과 연동했습니다.',

            technology: 'React · Zustand · Firestore',

            layout: 'stack',

            images: [
                {
                    src: `${coupangPath}/coupang-mypage.png`,
                    caption: 'MY PAGE / OVERVIEW',
                },
                {
                    src: `${coupangPath}/coupang-watch-history.png`,
                    caption: 'WATCH HISTORY',
                },
            ],
        },

        {
            title: '개별 구매 및 결제 정보',

            description:
                '개별 구매 콘텐츠 목록과 구매 내역 화면을 구성하고 결제 정보를 연동해 사용자가 이용 내역을 확인하도록 구현했습니다.',

            technology: 'React · Firebase · Zustand',

            layout: 'stack',

            images: [
                {
                    src: `${coupangPath}/coupang-purchases.png`,
                    caption: 'PURCHASED CONTENT',
                },
                {
                    src: `${coupangPath}/coupang-billing-history.png`,
                    caption: 'PURCHASE HISTORY',
                },
            ],
        },
    ],

    // 03. TROUBLESHOOTING & REVIEW
    troubleshooting: [
        {
            title: '프로필별 데이터 구분',

            problem:
                '계정 내 여러 프로필이 각각의 시청·관심 내역을 관리해야 했습니다.',

            solution:
                'UID와 프로필 ID를 기준으로 데이터 저장 및 조회 경로를 구분했습니다.',

            result:
                '선택한 프로필의 데이터를 개인 영역에 표시하도록 구성했습니다.',
        },
    ],

    review: {
        body: '팀원들과 공통 구조를 맞추고 GitHub로 작업물을 통합하면서, 화면 구현뿐 아니라 데이터 흐름과 협업 시 일관된 코드 관리의 중요성을 배웠습니다.',
    },
}

export const projectDetails = {
    smallstuff,
    'coupang-play': coupangPlay,
    'national-museum': nationalMuseum,
}