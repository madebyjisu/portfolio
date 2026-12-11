import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import assert from 'node:assert/strict'

const marker = 'WORKS_TOUCH_NAVIGATION_V1'
const block = `    // WORKS_TOUCH_NAVIGATION_V1: keep native reading scroll, change tracks at the edges.
    useEffect(() => {
        if (!touchNavigationRef.current.pending) return
        touchNavigationRef.current.pending = false
        if (!window.matchMedia('(max-width: 1279px)').matches) return
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        sectionRef.current?.scrollIntoView({
            behavior: reduced ? 'instant' : 'smooth',
            block: 'start',
        })
    }, [activeIndex])

    useEffect(() => {
        const section = sectionRef.current
        if (!section || isQueueOpen) return
        const responsive = window.matchMedia('(max-width: 1279px)')
        let gesture = null

        const start = (event) => {
            gesture = null
            if (!responsive.matches || event.touches.length !== 1 ||
                performance.now() < touchNavigationRef.current.until) return
            if (!(event.target instanceof Element) ||
                event.target.closest('a, button, input, select, textarea, [contenteditable], .player-queue')) return

            const rect = section.getBoundingClientRect()
            const header = document.querySelector('.main-header')?.offsetHeight || 0
            const viewport = window.innerHeight
            const atTop = Math.abs(rect.top - header) <= 32
            const fits = rect.height <= viewport - header + 24
            const atBottom = rect.top <= header + 24 &&
                rect.bottom <= viewport + 24 &&
                (rect.bottom >= viewport - 72 || (fits && atTop))
            const canNext = atBottom && activeIndex < projects.length - 1
            const canPrevious = atTop && activeIndex > 0
            if (!canNext && !canPrevious) return

            const touch = event.touches[0]
            gesture = { x: touch.clientX, y: touch.clientY, canNext, canPrevious, direction: 0 }
        }

        const move = (event) => {
            if (!gesture) return
            if (!responsive.matches || event.touches.length !== 1 || !event.cancelable) {
                gesture = null
                return
            }
            const touch = event.touches[0]
            const dx = touch.clientX - gesture.x
            const dy = gesture.y - touch.clientY
            if (!gesture.direction) {
                if (Math.abs(dy) < 3 && Math.abs(dx) < 3) return
                if (Math.abs(dy) <= Math.abs(dx) * 1.15 ||
                    (dy > 0 && !gesture.canNext) || (dy < 0 && !gesture.canPrevious)) {
                    gesture = null
                    return
                }
                gesture.direction = Math.sign(dy)
            }
            event.preventDefault()
        }

        const end = (event) => {
            const current = gesture
            gesture = null
            if (!current?.direction || event.touches.length !== 0 || !responsive.matches) return
            const touch = event.changedTouches[0]
            if (!touch) return
            const dy = current.y - touch.clientY
            const dx = touch.clientX - current.x
            if (event.cancelable) event.preventDefault()
            if (Math.abs(dy) < 48 || Math.abs(dy) <= Math.abs(dx) * 1.15 ||
                Math.sign(dy) !== current.direction) return

            const nextIndex = activeIndex + current.direction
            if (nextIndex < 0 || nextIndex >= projects.length) return
            touchNavigationRef.current.pending = true
            touchNavigationRef.current.until = performance.now() + 550
            setActiveIndex(nextIndex)
            setElapsed(0)
            setIsQueueOpen(false)
        }

        const cancel = () => { gesture = null }
        section.addEventListener('touchstart', start, { passive: true })
        section.addEventListener('touchmove', move, { passive: false })
        section.addEventListener('touchend', end, { passive: false })
        section.addEventListener('touchcancel', cancel, { passive: true })
        return () => {
            section.removeEventListener('touchstart', start)
            section.removeEventListener('touchmove', move)
            section.removeEventListener('touchend', end)
            section.removeEventListener('touchcancel', cancel)
        }
    }, [activeIndex, isQueueOpen])

`

function patch(source) {
    if (source.includes(marker)) {
        assert(source.includes('const touchNavigationRef = useRef({ pending: false, until: 0 })'), 'Incomplete previous patch')
        assert(source.includes(block), 'Existing touch patch differs; refusing to overwrite')
        return source
    }
    const ref = '    const sectionRef = useRef(null)\n'
    const anchor = '    // 2. 화면 진입 감지\n'
    const divider = '    // ========================================\n' + anchor
    for (const text of [ref, divider]) {
        assert.equal(source.split(text).length, 2, 'Works.jsx differs from expected source; stopped without changes')
    }
    return source.replace(ref, ref + '    const touchNavigationRef = useRef({ pending: false, until: 0 })\n')
        .replace(divider, block + divider)
}

function selfTest() {
    // Exercise the actual inserted effect with a small mocked touch environment.
    const source = '    const sectionRef = useRef(null)\n    // ========================================\n    // 2. 화면 진입 감지\n'
    const changed = patch(source)
    assert.equal(patch(changed), changed)
    assert.throws(() => patch('unexpected source'))
    const run = new Function('useEffect','sectionRef','touchNavigationRef','activeIndex','isQueueOpen','projects','setActiveIndex','setElapsed','setIsQueueOpen','window','document','performance','Element',block)
    class El { constructor(control = false) { this.control = control } closest() { return this.control ? this : null } }
    function scenario({index=0, top=-300, bottom=800, width=390, queue=false, control=false, multi=false, cancel=false, cancelable=true, dx=0, dy=100, expected=null, blocked=false} = {}) {
        const events = new Map(); let selected=null; let prevented=0; let reset=0; let scrolls=0
        const section={getBoundingClientRect:()=>({top,bottom,height:bottom-top}),addEventListener:(n,f)=>events.set(n,f),removeEventListener:(n)=>events.delete(n),scrollIntoView:()=>scrolls++}
        const state={current:{pending:false,until:0}}
        const clean=[]; const useEffect=f=>clean.push(f())
        const win={innerHeight:800,matchMedia:q=>({matches:q.includes('max-width')?width<=1279:false})}
        run(useEffect,{current:section},state,index,queue,[0,1,2],n=>selected=n,n=>{assert.equal(n,0);reset++},()=>{},win,{querySelector:()=>({offsetHeight:80})},{now:()=>1000},El)
        const touch=(x,y)=>({clientX:x,clientY:y}); const preventDefault=()=>prevented++
        events.get('touchstart')?.({target:new El(control),touches:multi?[touch(100,400),touch(200,400)]:[touch(100,400)]})
        events.get('touchmove')?.({touches:[touch(100+dx,400-dy)],cancelable,preventDefault})
        if(cancel) events.get('touchcancel')?.({})
        events.get('touchend')?.({touches:[],changedTouches:[touch(100+dx,400-dy)],cancelable:true,preventDefault})
        assert.equal(selected,expected,JSON.stringify({index,top,bottom,width,queue,control,multi,cancel,cancelable,dx,dy}))
        assert.equal(prevented>0,blocked)
        assert.equal(reset,expected===null?0:1)
        if(expected!==null){assert.equal(state.current.pending,true);run(useEffect,{current:section},state,expected,false,[0,1,2],()=>{},()=>{},()=>{},win,{querySelector:()=>({offsetHeight:80})},{now:()=>1000},El);assert.equal(scrolls,1);assert.equal(state.current.pending,false)}
        for(const f of clean) if(typeof f==='function') f()
        assert.equal(events.size,0)
    }
    scenario({expected:1,blocked:true})
    scenario({index:1,expected:2,blocked:true})
    scenario({index:2})
    scenario({index:1,top:80,bottom:1100,dy:-100,expected:0,blocked:true})
    scenario({index:0,top:80,bottom:1100,dy:-100})
    scenario({top:-150,bottom:1200})
    scenario({top:80,bottom:700,expected:1,blocked:true})
    scenario({width:1280})
    scenario({control:true})
    scenario({queue:true})
    scenario({multi:true})
    scenario({dx:200})
    scenario({cancel:true,blocked:true})
    scenario({cancelable:false})
    scenario({dy:20,blocked:true})
    console.log('PASS: 15 gesture scenarios, idempotent patch, cleanup and scroll reset')
}

if (process.argv.includes('--self-test')) {
    selfTest()
} else {
    try {
        const cwd=process.cwd()
        const file=path.join(cwd,'src','sections','Works.jsx')
        assert(fs.existsSync(file), 'Run from the portfolio project root (src/sections/Works.jsx not found).')
        const original=fs.readFileSync(file,'utf8')
        const crlf=original.includes('\r\n')
        const source=original.replace(/\r\n/g,'\n')
        const result=patch(source)
        if(result===source) console.log('Already applied. No changes made.')
        else if(process.argv.includes('--check')) console.log('OK: Works.jsx matches. No changes made.')
        else {
            const backup=fs.mkdtempSync(path.join(os.tmpdir(),'portfolio-works-touch-'))
            fs.writeFileSync(path.join(backup,'Works.jsx'),original)
            fs.writeFileSync(file,crlf?result.replace(/\n/g,'\r\n'):result,'utf8')
            console.log('Updated: src/sections/Works.jsx')
            console.log('Backup: '+backup)
            console.log('Next: npm run build && npm run dev')
        }
    } catch(error) { console.error(error.message); process.exitCode=1 }
}
