import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const root = process.cwd();
const marker = 'PORTFOLIO_MOBILE_POLISH_V1';
const args = process.argv.slice(2);
const check = args.includes('--check');
if (args.some(arg => arg !== '--check')) throw new Error('Usage: node portfolio-mobile-polish.mjs [--check]');
const paths = {
  intro: 'src/sections/Intro.jsx',
  introStyle: 'src/sections/scss/Intro.scss',
  aboutStyle: 'src/sections/scss/About.scss',
  skillStyle: 'src/sections/scss/Skill.scss',
};
const original = Object.fromEntries(Object.entries(paths).map(([key, file]) => [key, fs.readFileSync(path.join(root, file), 'utf8')]));
const count = Object.values(original).filter(s => s.includes(marker)).length;
if (count === Object.keys(paths).length) {
  console.log('Already applied. No changes needed.');
  process.exit(0);
}
if (count) throw new Error('Partial application detected. No files changed. Restore or inspect before retrying.');
function requireText(key, anchor) {
  if (!original[key].replace(/\r\n/g, '\n').includes(anchor)) throw new Error(`Unexpected source: ${paths[key]} — no files changed.`);
}
requireText('intro', "'(min-width: 1280px) and (prefers-reduced-motion: no-preference)'");
requireText('intro', 'const lpText = lpTextRef.current');
requireText('intro', 'const cover = coverRef.current');
requireText('intro', 'context.startScrollTimeline()');
requireText('introStyle', 'PORTFOLIO_RESPONSIVE_V3');
requireText('introStyle', 'padding-top: clamp(145px, 35vw, 330px)');
requireText('aboutStyle', '.certificate-list { border-top: 1px solid $color-border; padding-top: 14px; }');
requireText('skillStyle', 'justify-content: flex-start;');
const anchor = '\n    return () => {\n      mm.revert()';
const entrance = `
    // ${marker}: responsive entrance only; no pin or scroll capture.
    mm.add(
      '(max-width: 1279px) and (prefers-reduced-motion: no-preference)',
      () => {
        if (skipEntrance) return

        // Keep the LP lettering hidden until the sleeve is in place.
        gsap.set(lpText.children, { autoAlpha: 0 })

        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from(lp, {
            y: () => intro.clientHeight * 0.65,
            autoAlpha: 0,
            duration: 0.95,
          })
          .from(cover, {
            y: () => intro.clientHeight * 0.55,
            duration: 0.85,
            ease: 'power2.out',
          }, '-=0.12')
          .to(lpText.children, {
            autoAlpha: 1,
            duration: 0.42,
            stagger: 0.12,
          }, '-=0.08')
      }
    )
`;
const normalized = original.intro.replace(/\r\n/g, '\n');
if (normalized.split(anchor).length !== 2) throw new Error('Unexpected Intro cleanup anchor. No files changed.');
const updated = {
  intro: normalized.replace(anchor, '\n' + entrance + anchor),
  introStyle: original.introStyle + `\n// ${marker}: center the complete LP/sleeve on the first viewport.
@media (max-width: 1279px) {
  .intro {
    box-sizing: border-box;
    height: auto;
    min-height: 100vh;
    min-height: 100svh;
    min-height: 100dvh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px 20px;

    .intro-stage {
      position: relative;
      inset: auto;
      flex: 0 1 auto;
      width: min(100%, 760px);
      width: min(100%, 760px, max(260px, calc((100dvh - 110px) * 1.25)));
      height: auto;
      margin: 0 auto;
      padding-top: 0;
      transform: none;
      container-type: inline-size;
    }

    // Reserve the visible LP portion using the stage width, not screen width.
    .intro-stage::before {
      content: '';
      display: block;
      width: 100%;
      aspect-ratio: 5 / 2;
    }

    .lp { top: 0; left: 50%; width: 82%; }
    .lp-img img { display: block; }
    .cover { margin: 0; }

    // Scale typography with the sleeve, including short landscape viewports.
    .lp-title { font-size: clamp(13px, 3.5cqw, 32px); }
    .lp-signature { font-size: clamp(15px, 4cqw, 36px); }
    .lp-slogan { font-size: clamp(11px, 2.8cqw, 24px); }
    .lp-copyright, .lp-edition { font-size: clamp(7px, 1.35cqw, 12px); }
    .nav-title { font-size: clamp(10px, 2.65cqw, 20px); }
    .nav-desc { font-size: clamp(9px, 2.25cqw, 15px); }
  }
}
`,
  aboutStyle: original.aboutStyle + `\n// ${marker}: restore spacing overridden by .about-history ul.
@media (max-width: 767px) {
  .about .about-history .certificate-list {
    padding-top: 18px;
  }
}
`,
  skillStyle: original.skillStyle + `\n// ${marker}: center all icon groups on tablet/mobile.
@media (max-width: 1279px) {
  .skill .skill-icons {
    justify-content: center;
  }
}
`,
};
// Preserve line endings in Windows checkouts.
for (const key of Object.keys(paths)) {
  if (original[key].includes('\r\n')) updated[key] = updated[key].replace(/\r?\n/g, '\r\n');
  console.log(`${check ? 'CHECK' : 'PATCH'}: ${paths[key]}`);
}
if (check) {
  console.log('All four source checks passed. No files changed.');
  process.exit(0);
}
const backup = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-mobile-polish-'));
for (const [key, file] of Object.entries(paths)) {
  const dest = path.join(backup, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, original[key]);
}
try {
  for (const [key, file] of Object.entries(paths)) fs.writeFileSync(path.join(root, file), updated[key]);
} catch (error) {
  for (const [key, file] of Object.entries(paths)) fs.writeFileSync(path.join(root, file), original[key]);
  throw error;
}
console.log('Applied successfully. Backup:', backup);
console.log('Next: npm run build, npm run dev');
