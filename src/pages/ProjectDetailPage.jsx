import { Link, useParams } from 'react-router-dom'
import { projects } from '../data/projects.js'
import NotFoundPage from './NotFoundPage.jsx'

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const project = projects.find((item) => item.slug === slug)

  if (!project) {
    return <NotFoundPage />
  }

  return (
    <main className="inner">
      <h1>{project.title}</h1>
      <p>{project.subtitle}</p>
      <Link to="/">홈으로</Link>
    </main>
  )
}
