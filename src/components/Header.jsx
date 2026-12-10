import { useEffect, useRef, useState } from 'react'
import './scss/Header.scss'

const menus = [
    { id: 'about', label: '01. ABOUT ME' },
    { id: 'skill', label: '02. SKILL' },
    { id: 'works', label: '03. WORKS' },
    { id: 'contact', label: '04. CONTACT' },
]

export default function Header() {
    const [activeMenu, setActiveMenu] = useState('about')
    const headerRef = useRef(null)

    // 스크롤 위치에 따른 활성 메뉴 변경
    useEffect(() => {
        function updateActiveMenu() {
            const headerHeight =
                headerRef.current?.offsetHeight || 90

            let current = 'about'

            menus.forEach(({ id }) => {
                const section = document.getElementById(id)

                if (
                    section &&
                    section.getBoundingClientRect().top
                    <= headerHeight + 80
                ) {
                    current = id
                }
            })

            setActiveMenu(current)
        }

        updateActiveMenu()

        window.addEventListener('scroll', updateActiveMenu, {
            passive: true,
        })

        window.addEventListener('resize', updateActiveMenu)

        return () => {
            window.removeEventListener('scroll', updateActiveMenu)
            window.removeEventListener('resize', updateActiveMenu)
        }
    }, [])

    // 메뉴 클릭 시 해당 섹션 이동
    const moveToSection = (e, id) => {
        e.preventDefault()

        const section = document.getElementById(id)

        if (!section) return

        section.scrollIntoView({
            behavior: window.matchMedia(
                '(prefers-reduced-motion: reduce)'
            ).matches ? 'instant' : 'smooth',
            block: 'start',
        })
    }

    // 로고 클릭 시 인트로 이동
    const moveToTop = (e) => {
        e.preventDefault()

        window.scrollTo({
            top: 0,
            behavior: window.matchMedia(
                '(prefers-reduced-motion: reduce)'
            ).matches ? 'instant' : 'smooth',
        })
    }

    return (
        <header
            ref={headerRef}
            className={`main-header ${['skill', 'contact'].includes(activeMenu)
                    ? 'sky'
                    : 'cream'
                }`}
        >
            <div className="header-inner">
                <a
                    href="#top"
                    className="header-logo"
                    onClick={moveToTop}
                >
                    JISU
                </a>

                <nav
                    className="header-nav"
                    aria-label="메인 내비게이션"
                >
                    <ul>
                        {menus.map((menu) => (
                            <li key={menu.id}>
                                <a
                                    href={`#${menu.id}`}
                                    className={
                                        activeMenu === menu.id
                                            ? 'active'
                                            : ''
                                    }
                                    aria-current={
                                        activeMenu === menu.id
                                            ? 'location'
                                            : undefined
                                    }
                                    onClick={(e) =>
                                        moveToSection(e, menu.id)
                                    }
                                >
                                    {menu.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </header>
    )
}