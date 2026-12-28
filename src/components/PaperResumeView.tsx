import type { ResumeData } from '../types/resume'
import { displayHandle } from '../utils/duration'
import { getProfileLinks } from '../utils/profileLinks'
import { HighlightText } from './HighlightText'
import { ProjectLinks } from './ProjectLinks'

interface PaperResumeViewProps {
  resume: ResumeData
  highlightTerms: string[]
}

export function PaperResumeView({ resume, highlightTerms }: PaperResumeViewProps) {
  const accentColor = '#1e3a6d'

  return (
    <div className="mx-auto max-w-[820px] px-3 py-6 sm:px-6 sm:py-8">
      <article className="paper-sheet print-surface rounded-md px-6 py-8 sm:px-12 sm:py-10">
        {/* Centered classic header matching original PDF aesthetic */}
        <header className="mb-5 text-center">
          <h1
            className="text-[28px] font-bold tracking-[0.06em] sm:text-[32px]"
            style={{ color: accentColor }}
          >
            {resume.name}
          </h1>
          {resume.headline && (
            <p className="mt-1 text-[12px] font-bold tracking-[0.04em] text-slate-900 sm:text-[13px]">
              {resume.headline}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[11px] text-slate-600">
            {resume.contact.location && <span>{resume.contact.location}</span>}
            {resume.contact.phone && (
              <>
                <span className="text-slate-400">|</span>
                <a href={`tel:${resume.contact.phone.replace(/\s+/g, '')}`} className="hover:underline">
                  {resume.contact.phone}
                </a>
              </>
            )}
            {resume.contact.email && (
              <>
                <span className="text-slate-400">|</span>
                <a href={`mailto:${resume.contact.email}`} className="hover:underline">
                  {resume.contact.email}
                </a>
              </>
            )}
          </div>
          <div className="mt-1 flex flex-wrap justify-center gap-x-3 gap-y-0.5 text-[11px] text-slate-600 empty:hidden">
            {getProfileLinks(resume.contact).map(({ label, href }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" className="hover:underline">
                {displayHandle(href)}
              </a>
            ))}
          </div>

          {resume.contact.availability && (
            <p
              className="mt-1 text-[11px] font-semibold"
              style={{ color: accentColor }}
            >
              {resume.contact.availability}
            </p>
          )}
        </header>

        {/* Professional Summary */}
        {resume.summary && (
          <PaperSection title="Professional Summary" accentColor={accentColor}>
            <p className="text-[11.5px] leading-[1.52] text-slate-800">
              <HighlightText text={resume.summary} terms={highlightTerms} />
            </p>
          </PaperSection>
        )}

        {/* Core Competencies */}
        {resume.coreCompetencies.length > 0 && (
          <PaperSection title="Core Competencies" accentColor={accentColor}>
            <p className="text-[11.5px] leading-[1.52] text-slate-800">
              <HighlightText
                text={resume.coreCompetencies.join(' | ')}
                terms={highlightTerms}
              />
            </p>
          </PaperSection>
        )}

        {/* Technical Skills */}
        {resume.technicalSkills.length > 0 && (
          <PaperSection title="Technical Skills" accentColor={accentColor}>
            <div className="space-y-1.5">
              {resume.technicalSkills.map((group) => (
                <p key={group.category} className="text-[11.2px] leading-[1.48] text-slate-800">
                  <strong className="font-semibold text-slate-900">{group.category}: </strong>
                  <HighlightText text={group.items.join(', ')} terms={highlightTerms} />
                </p>
              ))}
            </div>
          </PaperSection>
        )}

        {/* Domain Knowledge */}
        {(resume.domainKnowledge.length > 0 || resume.leadership.length > 0) && (
          <PaperSection title="Domain Knowledge" accentColor={accentColor}>
            {resume.domainKnowledge.length > 0 && (
              <p className="text-[11.2px] leading-[1.48] text-slate-800">
                {resume.domainKnowledge.join(' | ')}
              </p>
            )}
            {resume.leadership.length > 0 && (
              <p className="mt-1.5 text-[11.2px] leading-[1.48] text-slate-800">
                <strong className="font-semibold text-slate-900">Leadership: </strong>
                <HighlightText text={resume.leadership.join(', ')} terms={highlightTerms} />
              </p>
            )}
          </PaperSection>
        )}

        {/* Professional Experience */}
        {resume.experience.length > 0 && (
          <PaperSection title="Professional Experience" accentColor={accentColor}>
            <div className="space-y-3.5">
              {resume.experience.map((exp) => (
                <div key={exp.id} className="avoid-break">
                  <h3 className="text-[11.8px] font-bold text-slate-900">
                    {[exp.role, exp.company, exp.location, exp.period]
                      .filter(Boolean)
                      .join(' | ')}
                  </h3>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11.2px] leading-[1.48] text-slate-800">
                    {exp.bullets.map((bullet, idx) => (
                      <li key={idx}>
                        <HighlightText text={bullet} terms={highlightTerms} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </PaperSection>
        )}

        {/* Selected Projects */}
        {resume.projects.length > 0 && (
          <PaperSection title="Selected Projects" accentColor={accentColor}>
            <div className="space-y-3.5">
              {resume.projects.map((proj) => (
                <div key={proj.id} className="avoid-break">
                  <h3 className="text-[11.8px] font-bold text-slate-900">
                    {[proj.name, proj.role].filter(Boolean).join(' | ')}
                  </h3>
                  {proj.description && (
                    <p className="mt-0.5 text-[11.2px] leading-[1.48] text-slate-800">
                      <HighlightText text={proj.description} terms={highlightTerms} />
                    </p>
                  )}
                  {proj.technologies.length > 0 && (
                    <p className="mt-0.5 text-[10.8px] leading-[1.45] text-slate-700">
                      <strong className="font-semibold text-slate-900">Technology: </strong>
                      <HighlightText
                        text={proj.technologies.join(', ')}
                        terms={highlightTerms}
                      />
                    </p>
                  )}
                  <ProjectLinks project={proj} className="mt-1 text-[10.8px] text-slate-700" />
                </div>
              ))}
            </div>
          </PaperSection>
        )}

        {/* Education (if uploaded) */}
        {resume.education && resume.education.length > 0 && (
          <PaperSection title="Education" accentColor={accentColor}>
            <div className="space-y-1.5">
              {resume.education.map((edu) => (
                <p key={edu.id} className="text-[11.2px] leading-[1.48] text-slate-800">
                  <strong className="font-semibold text-slate-900">{edu.degree}</strong>
                  {[edu.institution, edu.period, edu.details].filter(Boolean).length > 0 &&
                    ` | ${[edu.institution, edu.period, edu.details].filter(Boolean).join(' | ')}`}
                </p>
              ))}
            </div>
          </PaperSection>
        )}

        {/* Certifications & Awards */}
        {(resume.certifications.length > 0 || resume.awards.length > 0) && (
          <PaperSection title="Certifications & Awards" accentColor={accentColor}>
            {resume.certifications.length > 0 && (
              <p className="text-[11.2px] leading-[1.48] text-slate-800">
                <strong className="font-semibold text-slate-900">Certifications: </strong>
                {resume.certifications.join(' | ')}
              </p>
            )}
            {resume.awards.length > 0 && (
              <p className="mt-1.5 text-[11.2px] leading-[1.48] text-slate-800">
                <strong className="font-semibold text-slate-900">Awards: </strong>
                {resume.awards.join(' | ')}
              </p>
            )}
          </PaperSection>
        )}

        {/* Custom sections (if uploaded resume had extras) */}
        {resume.customSections?.map((sec) => (
          <PaperSection key={sec.id} title={sec.title} accentColor={accentColor}>
            <ul className="list-disc space-y-0.5 pl-4 text-[11.2px] leading-[1.48] text-slate-800">
              {sec.items.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </PaperSection>
        ))}

        <footer className="mt-8 border-t border-slate-200 pt-2.5 text-center text-[10px] text-slate-500">
          {resume.name} | Resume
        </footer>
      </article>
    </div>
  )
}

function PaperSection({
  title,
  accentColor,
  children,
}: {
  title: string
  accentColor: string
  children: React.ReactNode
}) {
  return (
    <section className="mt-4">
      <h2
        className="mb-2 border-b pb-0.5 text-[11.5px] font-bold uppercase tracking-[0.06em]"
        style={{ color: accentColor, borderColor: accentColor }}
      >
        {title}
      </h2>
      {children}
    </section>
  )
}
