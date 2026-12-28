import {
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  ExternalLink,
  FolderGit2,
  Globe,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ResumeData } from '../types/resume'
import {
  calculateTotalExperienceLabel,
  countLeadershipRoles,
  countTotalSkills,
  formatMonths,
  getPeriodMonths,
} from '../utils/duration'
import { getProfileLinks } from '../utils/profileLinks'
import { HighlightText } from './HighlightText'
import { ProjectLinks } from './ProjectLinks'

interface ModernResumeViewProps {
  resume: ResumeData
  highlightTerms: string[]
  activeSkillFilter: string
  onSkillFilterChange: (skill: string) => void
  onCopy: (text: string, label: string) => void
  jdMatchedTerms: string[]
}

export function ModernResumeView({
  resume,
  highlightTerms,
  activeSkillFilter,
  onSkillFilterChange,
  onCopy,
  jdMatchedTerms,
}: ModernResumeViewProps) {
  const [skillQuery, setSkillQuery] = useState('')
  const [collapsedExp, setCollapsedExp] = useState<Record<string, boolean>>({})
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({})

  const totalExpLabel = useMemo(
    () => calculateTotalExperienceLabel(resume.experience),
    [resume.experience],
  )
  const leadLabel = useMemo(
    () => countLeadershipRoles(resume.experience, resume.summary),
    [resume.experience, resume.summary],
  )
  const skillCount = useMemo(() => countTotalSkills(resume), [resume])

  const filteredSkillGroups = useMemo(() => {
    const q = skillQuery.trim().toLowerCase()
    if (!q) return resume.technicalSkills
    return resume.technicalSkills
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (i) => i.toLowerCase().includes(q) || g.category.toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.items.length > 0)
  }, [resume.technicalSkills, skillQuery])

  const matchCountForTerm = (term: string): number => {
    if (!term.trim()) return 0
    const q = term.toLowerCase()
    let count = 0
    for (const exp of resume.experience) {
      if (exp.bullets.some((b) => b.toLowerCase().includes(q))) count++
    }
    for (const proj of resume.projects) {
      if (
        proj.description.toLowerCase().includes(q) ||
        proj.technologies.some((t) => t.toLowerCase().includes(q))
      ) {
        count++
      }
    }
    return count
  }

  const filterHitCount = activeSkillFilter ? matchCountForTerm(activeSkillFilter) : 0

  const allExpCollapsed =
    resume.experience.length > 0 &&
    resume.experience.every((e) => Boolean(collapsedExp[e.id]))

  const toggleAllExp = () => {
    if (allExpCollapsed) {
      setCollapsedExp({})
    } else {
      const next: Record<string, boolean> = {}
      resume.experience.forEach((e) => {
        next[e.id] = true
      })
      setCollapsedExp(next)
    }
  }

  const navItems = [
    resume.summary && { id: 'summary', label: 'Summary' },
    resume.technicalSkills.length > 0 && { id: 'skills', label: 'Skills' },
    (resume.domainKnowledge.length > 0 || resume.leadership.length > 0) && {
      id: 'domains',
      label: 'Domains',
    },
    resume.experience.length > 0 && { id: 'experience', label: 'Experience' },
    resume.projects.length > 0 && { id: 'projects', label: 'Projects' },
    (resume.certifications.length > 0 || resume.awards.length > 0) && {
      id: 'recognition',
      label: 'Certs & Awards',
    },
  ].filter(Boolean) as Array<{ id: string; label: string }>

  return (
    <main className="mx-auto max-w-5xl space-y-5 px-3 py-5 sm:px-6 sm:py-8">
      {/* MASTHEAD CARD */}
      <section className="resume-card print-surface relative overflow-hidden rounded-2xl p-6 sm:p-8">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
          style={{
            background:
              'linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 55%, transparent))',
          }}
        />

        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            {resume.contact.availability && (
              <div
                className="mb-3 inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1 text-[11.5px] font-medium"
                style={{
                  backgroundColor: 'var(--status-bg)',
                  borderColor: 'var(--status-border)',
                  color: 'var(--status-ink)',
                }}
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                <span className="leading-snug">{resume.contact.availability}</span>
              </div>
            )}

            <h1
              className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl"
              style={{ color: 'var(--ink-primary)' }}
            >
              {resume.name}
            </h1>

            {resume.headline && (
              <p
                className="mt-1.5 text-sm font-semibold tracking-wide sm:text-[15px]"
                style={{ color: 'var(--accent)' }}
              >
                {resume.headline}
              </p>
            )}

            {/* Contact Chips with one-click copy */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {resume.contact.location && (
                <span
                  className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                  {resume.contact.location}
                </span>
              )}

              {resume.contact.phone && (
                <button
                  type="button"
                  onClick={() => onCopy(resume.contact.phone, 'Phone number')}
                  className="group inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--ink-secondary)',
                  }}
                  title="Click to copy phone number"
                >
                  <Phone className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                  <span>{resume.contact.phone}</span>
                  <Copy className="h-3 w-3 opacity-40 transition-opacity group-hover:opacity-100" />
                </button>
              )}

              {resume.contact.email && (
                <button
                  type="button"
                  onClick={() => onCopy(resume.contact.email, 'Email address')}
                  className="group inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--ink-secondary)',
                  }}
                  title="Click to copy email address"
                >
                  <Mail className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                  <span>{resume.contact.email}</span>
                  <Copy className="h-3 w-3 opacity-40 transition-opacity group-hover:opacity-100" />
                </button>
              )}

              {getProfileLinks(resume.contact).map(({ label, href }) => {
                const Icon = profileIcons[label]
                return (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors hover:opacity-85"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    <span aria-hidden="true">
                      <Icon className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    </span>
                    <span>{label}</span>
                    <ExternalLink aria-hidden="true" className="h-3 w-3 opacity-45" />
                  </a>
                )
              })}
            </div>
          </div>

          {/* Quick Recruiter Snapshot Stats */}
          <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:grid-cols-4 lg:w-[270px] lg:grid-cols-2">
            <StatTile label="Experience" value={totalExpLabel} icon={Briefcase} />
            <StatTile label="Leadership" value={leadLabel} icon={Users} />
            <StatTile label="Tech Skills" value={`${skillCount}+`} icon={Code2} />
            <StatTile label="Projects" value={`${resume.projects.length}`} icon={FolderGit2} />
          </div>
        </div>

        {/* Section jump bar */}
        {navItems.length > 0 && (
          <div
            className="no-print mt-5 flex flex-wrap items-center gap-1.5 border-t pt-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <span
              className="mr-1 text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--ink-muted)' }}
            >
              Jump:
            </span>
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--ink-secondary)',
                }}
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </section>

      {/* ACTIVE HIGHLIGHT / FILTER BANNER */}
      {(activeSkillFilter || jdMatchedTerms.length > 0) && (
        <div
          className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-xs"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent-border)',
            color: 'var(--ink-primary)',
          }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
            {activeSkillFilter ? (
              <span>
                Highlighting <strong>{activeSkillFilter}</strong> across{' '}
                <strong>{filterHitCount}</strong> role/project{' '}
                {filterHitCount === 1 ? 'entry' : 'entries'}.
              </span>
            ) : (
              <span>
                Highlighting <strong>{jdMatchedTerms.length}</strong> JD matched keywords across
                this resume.
              </span>
            )}
          </div>
          {activeSkillFilter && (
            <button
              type="button"
              onClick={() => onSkillFilterChange('')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-secondary)',
              }}
            >
              <X className="h-3 w-3" />
              Clear filter
            </button>
          )}
        </div>
      )}

      {/* SUMMARY & CORE COMPETENCIES */}
      {(resume.summary || resume.coreCompetencies.length > 0) && (
        <section id="summary" className="resume-card avoid-break scroll-mt-20 rounded-2xl p-5 sm:p-7">
          {resume.summary && (
            <>
              <SectionHeading title="Professional Summary" icon={Layers} />
              <p
                className="text-[14.5px] leading-[1.72]"
                style={{ color: 'var(--ink-secondary)' }}
              >
                <HighlightText text={resume.summary} terms={highlightTerms} />
              </p>
            </>
          )}

          {resume.coreCompetencies.length > 0 && (
            <div
              className={resume.summary ? 'mt-5 border-t pt-5' : ''}
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <h3
                className="mb-2.5 text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--ink-muted)' }}
              >
                Core Competencies
              </h3>
              <div className="flex flex-wrap gap-2">
                {resume.coreCompetencies.map((comp) => (
                  <span
                    key={comp}
                    className="rounded-lg border px-3 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent-border)',
                      color: 'var(--accent)',
                    }}
                  >
                    <HighlightText text={comp} terms={highlightTerms} />
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TECHNICAL SKILLS */}
      {resume.technicalSkills.length > 0 && (
        <section id="skills" className="resume-card scroll-mt-20 rounded-2xl p-5 sm:p-7">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SectionHeading title="Technical Skills" icon={Code2} noMargin />
            <div className="no-print relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                style={{ color: 'var(--ink-muted)' }}
              />
              <input
                type="text"
                value={skillQuery}
                onChange={(e) => setSkillQuery(e.target.value)}
                placeholder="Filter skills (e.g. Azure, React)..."
                className="w-full rounded-lg border py-1.5 pl-8 pr-7 text-xs outline-none transition-colors focus:ring-2"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--ink-primary)',
                }}
              />
              {skillQuery && (
                <button
                  type="button"
                  onClick={() => setSkillQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                  style={{ color: 'var(--ink-muted)' }}
                  aria-label="Clear skill search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <p className="no-print mb-4 text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
            Tip: Click any skill pill to highlight where it was used across experience and projects.
          </p>

          {filteredSkillGroups.length === 0 ? (
            <p className="py-4 text-center text-xs" style={{ color: 'var(--ink-muted)' }}>
              No skills match &ldquo;{skillQuery}&rdquo;.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredSkillGroups.map((group) => (
                <div
                  key={group.category}
                  className="avoid-break rounded-xl border p-3.5"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <h3
                    className="mb-2.5 text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {group.category}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => {
                      const cleanToken = item.replace(/\([^)]*\)/g, '').trim()
                      const isActive =
                        activeSkillFilter &&
                        activeSkillFilter.toLowerCase() === item.toLowerCase()
                      const isJdHit = jdMatchedTerms.some(
                        (t) =>
                          item.toLowerCase().includes(t.toLowerCase()) ||
                          cleanToken.toLowerCase() === t.toLowerCase(),
                      )
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => onSkillFilterChange(isActive ? '' : item)}
                          className="cursor-pointer rounded-md border px-2 py-1 text-[11.5px] font-medium transition-all hover:opacity-90"
                          style={{
                            backgroundColor: isActive
                              ? 'var(--accent)'
                              : isJdHit
                                ? 'var(--highlight-bg)'
                                : 'var(--bg-surface)',
                            borderColor: isActive
                              ? 'var(--accent)'
                              : isJdHit
                                ? 'var(--accent-border)'
                                : 'var(--border-subtle)',
                            color: isActive
                              ? '#ffffff'
                              : isJdHit
                                ? 'var(--highlight-ink)'
                                : 'var(--ink-secondary)',
                          }}
                        >
                          {item}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* DOMAIN KNOWLEDGE & LEADERSHIP */}
      {(resume.domainKnowledge.length > 0 || resume.leadership.length > 0) && (
        <section id="domains" className="resume-card avoid-break scroll-mt-20 rounded-2xl p-5 sm:p-7">
          <div className={`grid gap-5 ${
            resume.domainKnowledge.length > 0 && resume.leadership.length > 0 ? 'md:grid-cols-2' : ''
          }`}>
            {resume.domainKnowledge.length > 0 && (
              <div>
                <SectionHeading title="Domain Knowledge" icon={Globe} />
                <ul className="flex flex-wrap gap-2">
                  {resume.domainKnowledge.map((domain) => (
                    <li
                      key={domain}
                      className="rounded-lg border px-2.5 py-1.5 text-xs font-medium"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      <HighlightText text={domain} terms={highlightTerms} />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {resume.leadership.length > 0 && (
              <div>
                <SectionHeading title="Leadership & Delivery" icon={Users} />
                <div className="flex flex-wrap gap-1.5">
                  {resume.leadership.map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      <HighlightText text={item} terms={highlightTerms} />
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* PROFESSIONAL EXPERIENCE */}
      {resume.experience.length > 0 && (
        <section id="experience" className="resume-card scroll-mt-20 rounded-2xl p-5 sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-2">
            <SectionHeading title="Professional Experience" icon={Briefcase} noMargin />
            <button
              type="button"
              onClick={toggleAllExp}
              className="no-print cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-secondary)',
              }}
            >
              {allExpCollapsed ? 'Expand all' : 'Collapse all'}
            </button>
          </div>

          <div className="relative space-y-5 pl-5 sm:pl-6">
            {/* Timeline rail */}
            <div
              className="absolute bottom-2 left-[7px] top-2 w-px sm:left-[9px]"
              style={{ backgroundColor: 'var(--border-strong)' }}
            />

            {resume.experience.map((exp, idx) => {
              const months = getPeriodMonths(exp.period)
              const durationStr = months ? formatMonths(months) : ''
              const isCollapsed = Boolean(collapsedExp[exp.id])
              const isHighlighted =
                activeSkillFilter &&
                exp.bullets.some((b) => b.toLowerCase().includes(activeSkillFilter.toLowerCase()))

              return (
                <div
                  key={exp.id}
                  className="avoid-break relative rounded-xl border p-4 transition-colors sm:p-5"
                  style={{
                    backgroundColor: isHighlighted ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    borderColor: isHighlighted ? 'var(--accent-border)' : 'var(--border-subtle)',
                  }}
                >
                  {/* Timeline node */}
                  <span
                    className="absolute -left-[19px] top-5 flex h-3 w-3 items-center justify-center rounded-full border-2 sm:-left-[21px]"
                    style={{
                      backgroundColor: idx === 0 ? 'var(--accent)' : 'var(--bg-surface)',
                      borderColor: 'var(--accent)',
                    }}
                  />

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <h3
                        className="font-display text-[15px] font-bold leading-snug sm:text-base"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        {exp.role}
                      </h3>
                      <div
                        className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {exp.company && (
                          <span
                            className="inline-flex items-center gap-1 font-semibold"
                            style={{ color: 'var(--accent)' }}
                          >
                            <Building2 className="h-3.5 w-3.5" />
                            {exp.company}
                          </span>
                        )}
                        {exp.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {exp.location}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {exp.period && (
                        <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                          <span
                            className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-subtle)',
                              color: 'var(--ink-secondary)',
                            }}
                          >
                            <Calendar className="h-3 w-3" style={{ color: 'var(--accent)' }} />
                            {exp.period}
                          </span>
                          {durationStr && (
                            <span
                              className="rounded-md px-2 py-1 text-[10.5px] font-semibold"
                              style={{
                                backgroundColor: 'var(--badge-bg)',
                                color: 'var(--badge-ink)',
                              }}
                            >
                              {durationStr}
                            </span>
                          )}
                        </div>
                      )}
                      {exp.bullets.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setCollapsedExp((prev) => ({ ...prev, [exp.id]: !prev[exp.id] }))
                          }
                          className="no-print cursor-pointer rounded-md p-1 transition-colors"
                          style={{ color: 'var(--ink-muted)' }}
                          aria-label={isCollapsed ? 'Expand role details' : 'Collapse role details'}
                        >
                          {isCollapsed ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronUp className="h-4 w-4" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {!isCollapsed && exp.bullets.length > 0 && (
                    <ul className="mt-3 space-y-1.5 pl-4">
                      {exp.bullets.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="list-disc text-[13.5px] leading-[1.62]"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          <HighlightText text={bullet} terms={highlightTerms} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* SELECTED PROJECTS */}
      {resume.projects.length > 0 && (
        <section id="projects" className="resume-card scroll-mt-20 rounded-2xl p-5 sm:p-7">
          <SectionHeading title="Selected Projects" icon={FolderGit2} />
          <div className="grid gap-4 md:grid-cols-2">
            {resume.projects.map((proj, idx) => {
              const isExpanded = Boolean(expandedProjects[proj.id])
              const maxChips = isExpanded ? proj.technologies.length : 10
              const visibleTech = proj.technologies.slice(0, maxChips)
              const hiddenCount = proj.technologies.length - visibleTech.length
              const isFeatured = idx === 0 && resume.projects.length % 2 === 1
              const isHighlighted =
                activeSkillFilter &&
                (proj.description.toLowerCase().includes(activeSkillFilter.toLowerCase()) ||
                  proj.technologies.some((t) =>
                    t.toLowerCase().includes(activeSkillFilter.toLowerCase()),
                  ))

              return (
                <article
                  key={proj.id}
                  className={`avoid-break flex flex-col rounded-xl border p-4 sm:p-5 ${
                    isFeatured ? 'md:col-span-2' : ''
                  }`}
                  style={{
                    backgroundColor: isHighlighted ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    borderColor: isHighlighted ? 'var(--accent-border)' : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3
                      className="font-display text-[15px] font-bold sm:text-base"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {proj.name}
                    </h3>
                    {proj.role && (
                      <span
                        className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          borderColor: 'var(--accent-border)',
                          color: 'var(--accent)',
                        }}
                      >
                        {proj.role}
                      </span>
                    )}
                  </div>

                  {proj.description && (
                    <p
                      className="mt-2.5 text-[13.2px] leading-[1.64]"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      <HighlightText text={proj.description} terms={highlightTerms} />
                    </p>
                  )}

                  {proj.technologies.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap gap-1.5 pt-1">
                      {visibleTech.map((tech) => {
                        const hit = highlightTerms.some(
                          (h) => h.length >= 2 && tech.toLowerCase().includes(h.toLowerCase()),
                        )
                        return (
                          <button
                            key={tech}
                            type="button"
                            onClick={() =>
                              onSkillFilterChange(
                                activeSkillFilter.toLowerCase() === tech.toLowerCase() ? '' : tech,
                              )
                            }
                            className="font-mono-tech cursor-pointer rounded border px-1.5 py-0.5 text-[10.5px] font-medium transition-colors"
                            style={{
                              backgroundColor: hit ? 'var(--highlight-bg)' : 'var(--bg-surface)',
                              borderColor: hit ? 'var(--accent-border)' : 'var(--border-subtle)',
                              color: hit ? 'var(--highlight-ink)' : 'var(--ink-muted)',
                            }}
                          >
                            {tech}
                          </button>
                        )
                      })}
                      {hiddenCount > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedProjects((prev) => ({ ...prev, [proj.id]: true }))
                          }
                          className="cursor-pointer rounded border px-2 py-0.5 text-[10.5px] font-semibold"
                          style={{
                            backgroundColor: 'var(--badge-bg)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--accent)',
                          }}
                        >
                          +{hiddenCount} more
                        </button>
                      )}
                      {isExpanded && proj.technologies.length > 10 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedProjects((prev) => ({ ...prev, [proj.id]: false }))
                          }
                          className="cursor-pointer rounded border px-2 py-0.5 text-[10.5px] font-semibold"
                          style={{
                            backgroundColor: 'var(--badge-bg)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--ink-muted)',
                          }}
                        >
                          Show less
                        </button>
                      )}
                    </div>
                  )}
                  <ProjectLinks project={proj} className="mt-3.5 text-xs text-[var(--accent)]" />
                </article>
              )
            })}
          </div>
        </section>
      )}

      {/* EDUCATION (if present in uploaded resume) */}
      {resume.education && resume.education.length > 0 && (
        <section className="resume-card avoid-break rounded-2xl p-5 sm:p-7">
          <SectionHeading title="Education" icon={GraduationCap} />
          <div className="space-y-3">
            {resume.education.map((edu) => (
              <div
                key={edu.id}
                className="flex flex-col justify-between gap-1 rounded-xl border p-3.5 sm:flex-row sm:items-center"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div>
                  <div className="text-sm font-bold" style={{ color: 'var(--ink-primary)' }}>
                    {edu.degree}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {[edu.institution, edu.details].filter(Boolean).join(' · ')}
                  </div>
                </div>
                {edu.period && (
                  <span
                    className="text-xs font-semibold"
                    style={{ color: 'var(--accent)' }}
                  >
                    {edu.period}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CERTIFICATIONS & AWARDS */}
      {(resume.certifications.length > 0 || resume.awards.length > 0) && (
        <section
          id="recognition"
          className="resume-card avoid-break scroll-mt-20 rounded-2xl p-5 sm:p-7"
        >
          <div className="grid gap-5 md:grid-cols-2">
            {resume.certifications.length > 0 && (
              <div>
                <SectionHeading title="Certifications" icon={BadgeCheck} />
                <ul className="space-y-2.5">
                  {resume.certifications.map((cert) => (
                    <li
                      key={cert}
                      className="flex items-start gap-2.5 rounded-xl border p-3 text-[13px] font-medium"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      <BadgeCheck
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: 'var(--accent)' }}
                      />
                      <span>{cert}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {resume.awards.length > 0 && (
              <div>
                <SectionHeading title="Awards & Recognition" icon={Award} />
                <ul className="space-y-2.5">
                  {resume.awards.map((award) => (
                    <li
                      key={award}
                      className="flex items-start gap-2.5 rounded-xl border p-3 text-[13px] font-medium"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      <Award
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: 'var(--accent)' }}
                      />
                      <span>{award}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* CUSTOM SECTIONS (if any in uploaded resume) */}
      {resume.customSections?.map((sec) => (
        <section key={sec.id} className="resume-card avoid-break rounded-2xl p-5 sm:p-7">
          <SectionHeading title={sec.title} icon={Layers} />
          <ul className="space-y-1.5 pl-4">
            {sec.items.map((item, idx) => (
              <li
                key={idx}
                className="list-disc text-[13.5px] leading-relaxed"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {item}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}

function SectionHeading({
  title,
  icon: Icon,
  noMargin,
}: {
  title: string
  icon: typeof Layers
  noMargin?: boolean
}) {
  return (
    <div className={`flex items-center gap-2 ${noMargin ? '' : 'mb-3.5'}`}>
      <span
        className="flex h-7 w-7 items-center justify-center rounded-lg"
        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
      >
        <Icon className="h-4 w-4" />
      </span>
      <h2
        className="font-display text-base font-bold tracking-tight sm:text-[17px]"
        style={{ color: 'var(--ink-primary)' }}
      >
        {title}
      </h2>
    </div>
  )
}

function StatTile({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: string
  icon: typeof Briefcase
}) {
  return (
    <div
      className="rounded-xl border p-3"
      style={{
        backgroundColor: 'var(--bg-surface-alt)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-1.5">
        <Icon className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
        <span className="text-[10.5px] font-medium" style={{ color: 'var(--ink-muted)' }}>
          {label}
        </span>
      </div>
      <div
        className="font-display mt-1 text-base font-bold tracking-tight"
        style={{ color: 'var(--ink-primary)' }}
      >
        {value}
      </div>
    </div>
  )
}

const profileIcons = {
  LinkedIn: LinkedInIcon,
  GitHub: GitHubIcon,
  LeetCode: Code2,
  Portfolio: Globe,
}

function LinkedInIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  )
}

function GitHubIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
    </svg>
  )
}
