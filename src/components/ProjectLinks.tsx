import { ExternalLink } from 'lucide-react'
import type { ProjectItem } from '../types/resume'

interface ProjectLinksProps {
  project: ProjectItem
  className: string
}

export function ProjectLinks({ project, className }: ProjectLinksProps) {
  const links = [
    { label: 'GitHub', href: project.githubUrl },
    { label: 'Live demo', href: project.demoUrl },
  ].filter(({ href }) => href && /^https?:\/\//i.test(href))

  if (!links.length) return null

  return (
    <div className={`flex flex-wrap gap-x-4 gap-y-1.5 ${className}`}>
      {links.map(({ label, href }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={`${label} for ${project.name}`}
          className="inline-flex items-center gap-1 font-semibold hover:underline"
        >
          {label}
          <ExternalLink aria-hidden="true" className="h-3 w-3" />
        </a>
      ))}
    </div>
  )
}
