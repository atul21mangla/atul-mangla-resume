import {
  Award,
  BadgeCheck,
  Briefcase,
  Contact,
  Copy,
  FileType2,
  Mail,
  MapPin,
  Phone,
  Sparkles,
} from 'lucide-react'
import type { ResumeData } from '../types/resume'
import { calculateTotalExperienceLabel, countLeadershipRoles } from '../utils/duration'
import { buildRecruiterPitch, type JdMatchResult } from '../utils/jdMatcher'
import { getProfileLinks } from '../utils/profileLinks'

interface BriefResumeViewProps {
  resume: ResumeData
  jdMatch: JdMatchResult | null
  onCopy: (text: string, label: string) => void
  onDownload: (format: 'pdf' | 'docx' | 'vcf') => void
}

export function BriefResumeView({
  resume,
  jdMatch,
  onCopy,
  onDownload,
}: BriefResumeViewProps) {
  const pitch = buildRecruiterPitch(resume, jdMatch)
  const totalExp = calculateTotalExperienceLabel(resume.experience)
  const leadExp = countLeadershipRoles(resume.experience, resume.summary)

  return (
    <main className="mx-auto max-w-4xl px-3 py-6 sm:px-6 sm:py-8">
      <div className="resume-card overflow-hidden rounded-2xl">
        <div
          className="border-b p-6 sm:p-7"
          style={{
            backgroundColor: 'var(--bg-surface-alt)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div
                className="mb-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-border)',
                  color: 'var(--accent)',
                }}
              >
                <Sparkles className="h-3 w-3" />
                Recruiter 60-Second Brief
              </div>
              <h1
                className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl"
                style={{ color: 'var(--ink-primary)' }}
              >
                {resume.name}
              </h1>
              <p className="mt-1 text-sm font-semibold" style={{ color: 'var(--accent)' }}>
                {resume.headline}
              </p>
              <div
                className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {resume.contact.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    {resume.contact.location}
                  </span>
                )}
                {resume.contact.phone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    {resume.contact.phone}
                  </span>
                )}
                {resume.contact.email && (
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    {resume.contact.email}
                  </span>
                )}
                {getProfileLinks(resume.contact).map(({ label, href }) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" className="hover:underline">
                    {label}
                  </a>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onCopy(pitch, 'Recruiter summary')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Pitch
              </button>
              <button
                type="button"
                onClick={() => onDownload('vcf')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--ink-secondary)',
                }}
              >
                <Contact className="h-3.5 w-3.5" />
                Save Contact
              </button>
            </div>
          </div>

          {resume.contact.availability && (
            <div
              className="mt-4 rounded-lg border px-3.5 py-2 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--status-bg)',
                borderColor: 'var(--status-border)',
                color: 'var(--status-ink)',
              }}
            >
              Availability: {resume.contact.availability}
            </div>
          )}
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-7">
          {/* Quick Metrics */}
          <div className="space-y-4">
            <h2
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: 'var(--ink-muted)' }}
            >
              Screening Highlights
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              <MetricBox label="Total Experience" value={totalExp} />
              <MetricBox label="Lead / Mentoring" value={leadExp} />
              <MetricBox label="Certifications" value={`${resume.certifications.length}`} />
              <MetricBox label="Awards" value={`${resume.awards.length}`} />
            </div>

            {jdMatch && jdMatch.totalKeywords > 0 && (
              <div
                className="rounded-xl border p-3.5"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-border)',
                }}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span style={{ color: 'var(--ink-primary)' }}>Active JD Match</span>
                  <span style={{ color: 'var(--accent)' }}>{jdMatch.score}%</span>
                </div>
                <p className="mt-1 text-[11.5px]" style={{ color: 'var(--ink-secondary)' }}>
                  {jdMatch.matched.length} of {jdMatch.totalKeywords} JD skills found directly on
                  resume.
                </p>
              </div>
            )}

            <div>
              <h3
                className="mb-2 text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--ink-muted)' }}
              >
                Primary Strengths
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {resume.coreCompetencies.slice(0, 7).map((c) => (
                  <span
                    key={c}
                    className="rounded-md border px-2 py-1 text-[11.5px] font-medium"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Career Timeline + Recognition */}
          <div className="space-y-4">
            <h2
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
              style={{ color: 'var(--ink-muted)' }}
            >
              <Briefcase className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              Career History
            </h2>
            <div className="space-y-2">
              {resume.experience.map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-start justify-between gap-2 rounded-lg border px-3 py-2"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="min-w-0">
                    <div
                      className="truncate text-xs font-bold"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {exp.company || exp.role}
                    </div>
                    <div className="truncate text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                      {exp.company ? exp.role : exp.location}
                    </div>
                  </div>
                  <span
                    className="shrink-0 text-[10.5px] font-semibold"
                    style={{ color: 'var(--accent)' }}
                  >
                    {exp.period}
                  </span>
                </div>
              ))}
            </div>

            {resume.certifications.length > 0 && (
              <div>
                <h3
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <BadgeCheck className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                  Certifications
                </h3>
                <ul className="space-y-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                  {resume.certifications.map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </div>
            )}

            {resume.awards.length > 0 && (
              <div>
                <h3
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <Award className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                  Awards
                </h3>
                <ul className="space-y-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                  {resume.awards.map((a) => (
                    <li key={a}>• {a}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t px-6 py-3.5 sm:px-7"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-surface-alt)',
          }}
        >
          <span className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
            Ready to share with hiring managers?
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onDownload('pdf')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-primary)',
              }}
            >
              <FileType2 className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              Download PDF
            </button>
            <button
              type="button"
              onClick={() => onDownload('docx')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-primary)',
              }}
            >
              <FileType2 className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              Download DOCX
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

function MetricBox({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="rounded-xl border p-3"
      style={{
        backgroundColor: 'var(--bg-surface-alt)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="text-[10.5px] font-medium" style={{ color: 'var(--ink-muted)' }}>
        {label}
      </div>
      <div
        className="font-display mt-0.5 text-lg font-bold"
        style={{ color: 'var(--ink-primary)' }}
      >
        {value}
      </div>
    </div>
  )
}
