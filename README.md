# MADE BY JISU. | Web Publisher Portfolio

**IN MY OWN RHYTHM.**

디자인을 이해하고 직접 구현하는 웹퍼블리셔 강지수의 개인 포트폴리오입니다. LP와 플레이리스트를 모티프로, 자기소개부터 기술 역량과 프로젝트까지 하나의 앨범을 감상하듯 탐색할 수 있도록 기획하고 구현했습니다.

[**LIVE PORTFOLIO ↗**](https://madebyjisu-portfolio.vercel.app/) · [GITHUB ↗](https://github.com/madebyjisu/portfolio)

## 01. PROJECT OVERVIEW | 프로젝트 개요

| 구분 | 내용 |
| --- | --- |
| 프로젝트 | LP 콘셉트 개인 웹 포트폴리오 |
| 제작 연도 | 2026 |
| 프로젝트 유형 | 개인 프로젝트 · 기여도 100% |
| 담당 역할 | 콘셉트 기획, UI 디자인, 웹퍼블리싱, 프런트엔드 구현, 배포 |
| 반응형 기준 | Desktop 1280px 이상 / Tablet 768–1279px / Mobile 767px 이하 |

앨범 커버, LP판, 트랙 리스트, 음악 플레이어, 엽서의 시각적 요소를 웹 인터랙션과 연결했습니다. 화면 크기에 따라 콘텐츠가 읽기 쉽고 조작하기 편하도록 배치와 이동 방식을 조정했으며, 포트폴리오의 정보 전달과 시각적 일관성을 함께 고려했습니다.

## 02. TECH STACK | 기술 스택

![Figma](https://img.shields.io/badge/Figma-303030?style=flat-square&logo=figma&logoColor=white)
![React](https://img.shields.io/badge/React-CDDDE6?style=flat-square&logo=react&logoColor=303030)
![JavaScript](https://img.shields.io/badge/JavaScript-CDDDE6?style=flat-square&logo=javascript&logoColor=303030)
![SCSS](https://img.shields.io/badge/SCSS-CDDDE6?style=flat-square&logo=sass&logoColor=303030)
![GSAP](https://img.shields.io/badge/GSAP-303030?style=flat-square&logo=gsap&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-303030?style=flat-square&logo=vercel&logoColor=white)

| 구분 | 사용 기술 |
| --- | --- |
| Design | Figma |
| Frontend | React, JavaScript (JSX), Vite |
| Styling | SCSS, Sass Map, Mixin, CSS Container Query Units |
| Interaction | GSAP, ScrollTrigger, Pointer Events, requestAnimationFrame |
| Routing | React Router DOM |
| Version Control & Deployment | Git, GitHub, Vercel |

## 03. KEY FEATURES | 주요 구현

### INTRO & INDEX — LP 앨범 인터랙션

- GSAP과 ScrollTrigger를 이용해 LP판과 커버의 이동을 스크롤 흐름과 연결
- PC에서 INTRO → INDEX 전환을 약 3초로 조정하고 섹션 단위 탐색 구현
- 트랙 리스트와 메뉴를 통해 자기소개, 스킬, 프로젝트, 연락처로 이동
- 태블릿·모바일은 일반 스크롤 기반으로 구성하여 작은 화면의 조작 편의성 고려

### ABOUT ME — 자기소개 앨범

- LP와 앨범 커버 형태를 활용한 자기소개, 교육 이력, 자격증 및 핵심 강점 구성
- 화면 크기에 맞게 텍스트 크기와 줄 간격 조정
- PC에서 콘텐츠에 맞게 앨범 영역이 확장되도록 구성
- 섹션 진입 시 GSAP 등장 모션 적용

### SKILL — 연속 롤링 카드

- PC에서 기술 카드가 일정한 속도로 끊김 없이 세로 무한 반복 이동
- 카드 간격당 약 8초의 이동 시간, 별도 재생 대기 시간 없이 연속 이동
- 중앙 카드에 마우스를 올리면 현재 위치에서 정지하고 벗어나면 이어서 재생
- Pointer Events로 위아래 드래그 지원, 방향키 조작 및 키보드 포커스 시 일시정지
- IntersectionObserver와 페이지 가시성에 따라 불필요한 재생을 중단하고, ResizeObserver로 이동 거리 재계산
- 태블릿·모바일과 모션 감소 설정에서는 정적인 카드 목록 제공

### WORKS — 플레이리스트형 프로젝트 탐색

- 음악 플레이어를 모티프로 이전·다음 프로젝트 이동, 재생 UI 및 트랙 목록 구성
- 프로젝트 선택에 따라 소개 내용, 대표 이미지, 기술 스택, 외부 링크 갱신
- PC 섹션 이동과 모바일 터치 탐색에 맞춘 별도 인터랙션 처리
- 프로젝트별 상세 페이지에서 담당 역할, 주요 기능, 문제 해결 과정 및 회고 소개
- 실제 음악을 재생하는 서비스가 아닌 프로젝트 탐색을 위한 시각적 인터랙션

### CONTACT — 엽서형 연락처

- 엽서 형태의 연락처와 메시지 작성 UI 구성
- 이메일 주소 복사 및 mailto를 이용한 기본 메일 앱 연결
- 실제 서버 전송 기능이 아닌 사용자 메일 앱을 이용하는 방식

## 04. PROJECT ARCHIVE | 프로젝트 목록

| 프로젝트 | 유형 및 담당 역할 | 링크 |
| --- | --- | --- |
| SMALLSTUFF | 개인 · 기획, UI 디자인, 웹 구현, Firebase 연동 · 100% | [상세](https://madebyjisu-portfolio.vercel.app/projects/smallstuff) · [Demo](https://smallstuff-five.vercel.app/) · [GitHub](https://github.com/madebyjisu/smallstuff) |
| COUPANG PLAY | 6인 팀 · 회원 인증, 프로필 및 마이페이지 구현 · 25% | [상세](https://madebyjisu-portfolio.vercel.app/projects/coupang-play) · [Demo](https://coupangplay-ott-murex.vercel.app/) · [GitHub](https://github.com/madebyjisu/coupangplay-ott) |
| NATIONAL MUSEUM OF KOREA | 5인 팀 · 온라인 전시관, 관람안내 및 로그인 UI 퍼블리싱 · 20% | [상세](https://madebyjisu-portfolio.vercel.app/projects/national-museum) · [Demo](https://national-museum-of-korea.vercel.app/) · [GitHub](https://github.com/madebyjisu/National-Museum-of-Korea) |

## 05. DEVELOPMENT | 구현 포인트

### 디자인 시스템과 공통 컴포넌트

Figma 디자인을 바탕으로 SCSS 변수, Sass Map, Mixin을 사용해 색상, 폰트, 여백 및 반응형 기준을 관리했습니다. 상세 페이지는 공통 섹션 제목, 기능 소개, 역할 카드, 이미지, 문제 해결 컴포넌트를 재사용하고 프로젝트별 데이터를 분리했습니다.

### 반응형 레이아웃 및 정보 위계

PC의 LP 콘셉트와 인터랙션을 유지하면서 태블릿과 모바일은 자연스러운 스크롤과 콘텐츠 중심의 레이아웃으로 구성했습니다. 교사 피드백을 반영하여 자기소개 본문 가독성, 상세 페이지의 제목·본문·기술 스택 간격, 포인트 색상과 버튼의 대비를 개선했습니다.

### 인터랙션 관리 및 접근성 고려

섹션 이동, SKILL 카드 롤링, WORKS 터치 이동 로직을 별도의 훅으로 관리합니다. 이벤트 리스너 및 Observer의 정리, 모션 감소 설정, 키보드 포커스 표시, 이미지 대체 텍스트 등을 고려했습니다. 모든 환경의 접근성 검증이나 자동화 테스트를 완료한 것은 아닙니다.

## 06. PROJECT STRUCTURE | 폴더 구조

```text
src/
├── components/       # 헤더 및 프로젝트 상세 공통 컴포넌트
├── data/             # 프로젝트 정보, 상세 콘텐츠, 아이콘 경로
├── hooks/            # GSAP 설정, 섹션 이동 및 카드 인터랙션
├── pages/            # 홈, 프로젝트 상세, 404 페이지
├── sections/         # Intro, Index, About, Skill, Works, Contact
├── styles/           # SCSS 변수, Mixin, 폰트, 리셋, 공통 스타일
├── App.jsx           # 라우팅 구성
└── main.jsx          # 진입점
public/
├── icons/            # SVG 아이콘
├── images/           # LP, 커버, 목업 및 프로젝트 이미지
└── favicon.png       # 브라우저 파비콘
```

## 07. GETTING STARTED | 실행 방법

```bash
git clone https://github.com/madebyjisu/portfolio.git
cd portfolio
npm ci
npm run dev
```

```bash
npm run build    # 프로덕션 빌드
npm run lint     # ESLint 코드 검사
npm run preview  # 빌드 결과 로컬 확인
```

별도의 Firebase 프로젝트나 API 키 없이 포트폴리오 자체를 실행할 수 있습니다. 각 프로젝트의 외부 데모는 별도의 저장소 및 배포 환경에서 운영됩니다. Vercel의 SPA rewrite를 통해 상세 페이지 직접 접근과 새로고침을 지원하도록 설정했습니다.

## 08. RETROSPECTIVE | 회고 및 향후 개선

디자인을 코드로 구현하는 과정에서 시각적 완성도뿐 아니라 콘텐츠의 가독성, 화면별 동작 방식, 인터랙션의 안정성과 공통 컴포넌트 구조를 함께 고려했습니다. 반복적인 피드백을 반영하며 사용자에게 전달되는 정보의 위계와 작은 조작 요소의 중요성을 경험했습니다.

향후 다양한 기기 및 브라우저에서의 검증, 접근성 점검, 이미지 용량 최적화 등을 보완할 계획입니다. 소개한 리디자인 프로젝트는 교육 및 포트폴리오 목적의 작업이며, 관련 브랜드의 로고와 이미지는 각 권리자에게 귀속됩니다.

---

**강지수 | Web Publisher · Frontend Development**

[Portfolio](https://madebyjisu-portfolio.vercel.app/) · [GitHub — madebyjisu](https://github.com/madebyjisu)
