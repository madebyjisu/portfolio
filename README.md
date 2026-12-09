# Portfolio

React, JavaScript/JSX, Vite, Sass 기반 포트폴리오입니다.

```sh
npm run dev
npm run build
npm run lint
```

## 라우팅과 파일 구조

- `/`는 홈, `/projects/smallstuff`, `/projects/coupang-play`, `/projects/national-museum`은 프로젝트 상세 경로입니다.
- `src/data/projects.js`에서 프로젝트를 관리합니다. `ProjectDetailPage.jsx`에서 URL의 `slug`로 해당 데이터를 선택합니다.
- `src/components/`에는 공통 컴포넌트, `src/sections/`에는 화면 섹션, `src/pages/`에는 라우트 화면을 둡니다.
- `src/hooks/gsap.js`에서 등록된 `gsap`, `ScrollTrigger`, `useGSAP`를 가져올 수 있습니다.
- [Vercel SPA 가이드](https://vercel.com/docs/frameworks/frontend/vite#using-vite-to-make-spas)의 rewrite를 `vercel.json`에 적용했습니다.

## SCSS

`global.scss`는 폰트, 리셋, 기본 타이포그래피와 공통 스타일을 한 번 로드합니다. 각 스타일 파일에서는 `styles/_index.scss`를 통해 변수와 믹스인을 가져옵니다.

```scss
@use '../styles' as styles;

.project-title {
  @include styles.text-style('Portfolio/Detail/Section title');
}

.project-content {
  @include styles.inner;
}
```

`_variables.scss`의 맵 키는 [Figma 스타일 가이드](https://www.figma.com/design/Noz23pdzfcl3LSSj7ThQjh?node-id=187-143)의 컬러 변수 32개와 등록 텍스트 스타일 56개의 원래 이름을 사용합니다. Figma의 Auto 행간은 CSS `normal`로, 퍼센트 행간은 단위 없는 배율로 옮겼습니다. 모듈 구성은 Smallstuff의 `@forward`와 Sass 맵 방식을 참고했습니다. [Smallstuff SCSS](https://github.com/madebyjisu/smallstuff/tree/main/src/styles)

`inner()`의 기본 최대 폭은 1400px입니다. `$gutter`로 필요한 좌우 여백을 전달할 수 있습니다. `mobile`, `tablet`, `desktop` 믹스인의 경계는 768px과 1280px입니다. 반응형 좌우 여백, 소형 화면 헤더 높이와 반응형 타이포그래피 재정의 값은 확인된 시안이 없어 미정입니다.

## 에셋 경로

- **웹폰트** · `_fonts.scss`에서 Pretendard, SUITE Variable, Mona12의 공식 CSS와 Google Fonts CSS를 각각 한 번 불러옵니다. 일반 한글 본문과 기존 Noto Sans KR 상세 스타일은 Pretendard를 사용하며, 상세 스타일의 크기와 굵기 등은 Figma 값을 따릅니다. [Google Fonts](https://developers.google.com/fonts/docs/css2) · [Pretendard](https://github.com/orioncactus/pretendard) · [SUITE](https://github.com/sun-typeface/SUITE) · [Mona12](https://github.com/MonadABXY/mona-font/blob/main/web/mona.css)
- **Google Fonts 굵기** · 최종 시안 기준으로 Orbit 400, Raleway 300·400·500·600, Lora 400·500·600, Archivo 400·600, DM Sans 300·500, Oswald 500·600, JetBrains Mono 400을 요청합니다. 등록 스타일 `DMsans`의 400은 최종 시안에서 사용되지 않아 로딩 목록에서 제외했습니다.
- **폰트 재사용** · `@include styles.font-family(styles.$font-suite)`처럼 폰트 스택을 전달합니다. 인수를 생략하면 기본 Pretendard가 적용됩니다.
- **PORTFOLIO 로고** · 제공된 `public/images/intro/portfolio.svg`를 홈에 표시합니다. SVG에 포함된 곡선을 사용하므로 Liquid Wave 웹폰트가 필요하지 않습니다.
- **SVG** · `src/data/icons.js`에 플레이어, 외부 링크, 스킬 아이콘의 예정 파일명을 정리했습니다. 원본 SVG는 `public/icons/`에 배치합니다.
- **이미지** · 다음은 최종 시안에서 식별된 레이어를 바탕으로 제안한 내보내기 이름입니다. `public/images/`에 배치하고, 최종 확장자는 내보낸 원본 형식에 맞춥니다.

- **공통** · `contact-stamp.webp`, `contact-envelope.webp`, `work-dot-wave.webp`, `lp-about.webp`, `lp-cover.webp`, `lp-index.webp`, `tracklist-about.webp`, `tracklist-contact.webp`, `tracklist-works.webp`, `tracklist-skill.webp`
- **Smallstuff** · `smallstuff-mockup-phone.webp`, `smallstuff-mockup-laptop.webp`, `smallstuff-measurements.webp`, `smallstuff-fit-results.webp`, `smallstuff-mypage.webp`, `smallstuff-pet-profile.webp`, `smallstuff-checkout.webp`, `smallstuff-cart.webp`, `smallstuff-chat-entry.webp`, `smallstuff-chat-detail.webp`, `smallstuff-product-card-code.webp`, `smallstuff-card-wishlist.webp`, `smallstuff-card-default.webp`, `smallstuff-card-sale.webp`, `smallstuff-responsive-desktop.webp`, `smallstuff-responsive-tablet.webp`, `smallstuff-responsive-mobile.webp`
- **Coupang Play** · `coupang-mockup-laptop.webp`, `coupang-login.webp`, `coupang-profile-select.webp`, `coupang-profile-create.webp`, `coupang-profile-edit.webp`, `coupang-mypage.webp`, `coupang-watch-history.webp`, `coupang-purchases.webp`, `coupang-billing-history.webp`
- **국립중앙박물관** · `museum-mockup-laptop.webp`, `museum-exhibition.webp`, `museum-visit-info.webp`, `museum-login.webp`
