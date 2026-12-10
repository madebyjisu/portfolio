import Intro from '../sections/Intro.jsx'
import Header from '../components/Header.jsx'
import About from '../sections/About.jsx'
import Skill from '../sections/Skill.jsx'
import useChapterScroll from '../hooks/useChapterScroll.js'

export default function HomePage() {

    useChapterScroll()

    return (
        <main className="home-page" id="top">
            <Intro />

            <div className="main-content">
                <Header />
                <About />
                <Skill />
            </div>
        </main>
    )
}