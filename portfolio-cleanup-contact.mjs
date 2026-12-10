import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const check = process.argv.includes('--check');
const fail = message => { throw new Error(message); };
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const pkg = JSON.parse(read('package.json'));
if (pkg.name !== 'portfolio') fail('Run in the portfolio project root.');
const marker = 'CONTACT_COPY_EMAIL_V1';
const jsxPath = 'src/sections/Contact.jsx';
const scssPath = 'src/sections/scss/Contact.scss';
const oldJsx = read(jsxPath);
const oldScss = read(scssPath);
function replaceOnce(s, needle, replacement) {
  if (s.split(needle).length !== 2) fail('Unexpected source: '+needle.slice(0,80));
  return s.replace(needle,replacement);
}
let jsx = oldJsx, scss = oldScss;
if (jsx.includes(marker) !== scss.includes(marker)) fail('Partial previous patch found; inspect Contact files.');
if (!jsx.includes(marker)) {
  jsx = replaceOnce(jsx, "import { useRef } from 'react'", "import { useRef, useState } from 'react'");
  jsx = replaceOnce(jsx, '    const sectionRef = useRef(null)', `    const sectionRef = useRef(null)
    // ${marker}: clipboard is a convenience; the mailto link remains available.
    const [copyStatus, setCopyStatus] = useState('idle')
    const copyEmail = async () => {
        try {
            await navigator.clipboard.writeText(email)
            setCopyStatus('copied')
        } catch {
            setCopyStatus('error')
        }
    }`);
  jsx = replaceOnce(jsx, '<dt>EMAIL</dt>', `<dt className="contact-email-label">
                                    EMAIL
                                    <button
                                        type="button"
                                        className="contact-copy"
                                        onClick={copyEmail}
                                        aria-label="이메일 주소 복사"
                                    >
                                        {copyStatus === 'copied' ? 'COPIED' : 'COPY'}
                                    </button>
                                    <span className="contact-copy-status" role="status">
                                        {copyStatus === 'copied' ? '이메일 주소를 복사했습니다.' : copyStatus === 'error' ? '복사할 수 없습니다. 이메일 주소를 직접 선택해 복사해 주세요.' : ''}
                                    </span>
                                </dt>`);
  scss += `\n\n// ${marker}\n.contact .contact-links {\n    .contact-email-label {\n        display: flex;\n        align-items: center;\n        justify-content: space-between;\n        gap: 6px;\n        position: relative;\n    }\n    .contact-copy {\n        appearance: none;\n        border: 0;\n        background: transparent;\n        padding: 2px 0;\n        color: $color-accent-text;\n        font: inherit;\n        font-size: max(10px, 0.625cqw);\n        line-height: 1.3;\n        text-decoration: underline;\n        text-underline-offset: 3px;\n        cursor: pointer;\n        &:focus-visible { outline: 2px solid $color-accent-text; outline-offset: 3px; }\n    }\n    .contact-copy-status {\n        position: absolute;\n        width: 1px;\n        height: 1px;\n        padding: 0;\n        overflow: hidden;\n        clip-path: inset(50%);\n        white-space: nowrap;\n    }\n    @media (max-width: 1279px) {\n        .contact-copy { min-height: 32px; padding-inline: 6px; font-size: 12px; }\n    }\n}\n`;
}
const candidates = [
 'public/images/projects/smallstuff/smallstuff-main-full.png',
 'public/images/projects/coupang-play/coupang-main-full.png',
 'public/images/projects/national-museum/museum-login-full.png',
 'public/images/projects/national-museum/museum-visit-info-full.png',
 'public/images/common/lp-2.png',
];
function walk(dir) {
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(path.join(dir,d.name)):d.isFile()?[path.join(dir,d.name)]:[]);
}
const sources = [...walk(path.join(root,'src')), ...walk(path.join(root,'public')), ...['index.html','vite.config.js','vercel.json'].map(p=>path.join(root,p)).filter(p=>fs.existsSync(p))].filter(p=>/\.(jsx?|tsx?|scss|sass|css|html|json|svg|mjs|cjs|vue|svelte|mdx)$/i.test(p));
const contents = sources.map(p=>({p,s:fs.readFileSync(p,'utf8')}));
const glob = contents.some(({s})=>/import\.meta\.glob|require\.context/.test(s));
const archive=[];
for(const p of candidates) {
  if(!fs.existsSync(path.join(root,p))) {console.log('ABSENT:',p);continue;}
  const name=path.basename(p);const stem=name.slice(0,name.lastIndexOf('.'));
  const refs=contents.filter(({s})=>s.includes(name)||s.includes(stem)|| (name==='lp-2.png' && /lp-\s*\$\{|lp-['"`]\s*\+/.test(s)) || (name.includes('-full') && /\$\{[^}]+\}-full|['"`]-full\./.test(s)));
  if(glob||refs.length) {console.log('KEEP (possible reference):',p,refs.map(x=>path.relative(root,x.p)).join(', '));continue;}
  archive.push(p);console.log('ARCHIVE:',p);
}
const changes = [[jsxPath,oldJsx,jsx],[scssPath,oldScss,scss]].filter(([,a,b])=>a!==b);
for(const [p] of changes) console.log('UPDATE:',p);
const bytes=archive.reduce((sum,p)=>sum+fs.statSync(path.join(root,p)).size,0);
console.log(`Archive candidates: ${archive.length}; ${(bytes/1048576).toFixed(2)} MiB. Contact files: ${changes.length}.`);
if (check) { console.log('CHECK ONLY: no changes.'); process.exit(0); }
if(!changes.length&&!archive.length){console.log('Nothing to change.');process.exit(0);}
const backup=fs.mkdtempSync(path.join(path.dirname(root),'portfolio-backup-'));
// Complete every backup before changing any project file.
for(const p of [...archive,...changes.map(([p])=>p)]) {
  const dest=path.join(backup,p);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,p),dest);
  if(fs.statSync(dest).size!==fs.statSync(path.join(root,p)).size)fail('Backup size mismatch: '+p);
}
try {
  for(const [p,,s] of changes) fs.writeFileSync(path.join(root,p),s,'utf8');
  for(const p of archive) fs.unlinkSync(path.join(root,p));
} catch(e) {
  for(const p of [...archive,...changes.map(([p])=>p)]) fs.copyFileSync(path.join(backup,p),path.join(root,p));
  throw e;
}
console.log('Backup (outside the project):',backup);
console.log('DONE. Run npm run build and test CONTACT in browser.');
