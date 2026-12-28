import { CheckCircle2, Copy, Sparkles, Trash2, X, XCircle } from 'lucide-react'
import { useEffect } from 'react'
import type { ResumeData } from '../types/resume'
import { buildRecruiterPitch, JD_PRESETS, type JdMatchResult } from '../utils/jdMatcher'

interface JdMatcherDrawerProps {
  open: boolean
  onClose: () => void
  resume: ResumeData
  jdText: string
  onJdTextChange: (text: string) => void
  result: JdMatchResult
  onSelectKeyword: (keyword: string) => void
  onCopy: (text: string, label: string) => void
}

export function JdMatcherDrawer({
  open,
  onClose,
  resume,
  jdText,
  onJdTextChange,
  result,
  onSelectKeyword,
  onCopy,
}: JdMatcherDrawerProps) {
  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  const scoreTone =
    result.score >= 75
      ? '#059669'
      : result.score >= 50
        ? '#d97706'
        : '#dc2626'

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-pop)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold" style={{ color: 'var(--ink-primary)' }}>
                Recruiter JD Matcher
              </h2>
              <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                Paste a job description to score & highlight fit
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5"
            style={{ color: 'var(--ink-muted)' }}
            aria-label="Close JD matcher"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Presets */}
          <div>
            <div
              className="mb-2 text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--ink-muted)' }}
            >
              Quick Role Presets
            </div>
            <div className="flex flex-wrap gap-1.5">
              {JD_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onJdTextChange(preset.text)}
                  className="cursor-pointer rounded-lg border px-2.5 py-1.5 text-[11.5px] font-medium transition-colors"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Textarea */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="jd-input"
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--ink-muted)' }}
              >
                Job Description
              </label>
              {jdText && (
                <button
                  type="button"
                  onClick={() => onJdTextChange('')}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <Trash2 className="h-3 w-3" />
                  Clear
                </button>
              )}
            </div>
            <textarea
              id="jd-input"
              rows={5}
              value={jdText}
              onChange={(e) => onJdTextChange(e.target.value)}
              placeholder="Paste required skills, tech stack, or full job description here..."
              className="w-full rounded-xl border p-3 text-xs leading-relaxed outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-primary)',
              }}
            />
          </div>

          {/* Results */}
          {result.totalKeywords > 0 ? (
            <div className="space-y-4">
              <div
                className="rounded-xl border p-4"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                      Keyword Match Score
                    </div>
                    <div className="font-display mt-0.5 text-3xl font-extrabold" style={{ color: scoreTone }}>
                      {result.score}%
                    </div>
                  </div>
                  <div className="text-right text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    <strong>{result.matched.length}</strong> / {result.totalKeywords} skills matched
                  </div>
                </div>
                <div
                  className="mt-3 h-2 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--border-subtle)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${result.score}%`, backgroundColor: scoreTone }}
                  />
                </div>
              </div>

              {result.matched.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-bold" style={{ color: '#059669' }}>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Matched on Resume ({result.matched.length})
                  </div>
                  <p className="mb-2 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                    Click any matched skill to jump-highlight it across the resume.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.matched.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          onSelectKeyword(term)
                          onClose()
                        }}
                        className="cursor-pointer rounded-md border px-2 py-1 text-[11px] font-semibold"
                        style={{
                          backgroundColor: 'var(--status-bg)',
                          borderColor: 'var(--status-border)',
                          color: 'var(--status-ink)',
                        }}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {result.missing.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-bold" style={{ color: '#dc2626' }}>
                    <XCircle className="h-3.5 w-3.5" />
                    Not Explicitly Listed ({result.missing.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.missing.map((term) => (
                      <span
                        key={term}
                        className="rounded-md border px-2 py-1 text-[11px] font-medium"
                        style={{
                          backgroundColor: 'var(--bg-surface-alt)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--ink-muted)',
                        }}
                      >
                        {term}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : jdText.trim() ? (
            <p
              className="rounded-xl border p-4 text-center text-xs"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-muted)',
              }}
            >
              No known technical keywords detected yet. Try adding specific technologies (e.g.
              .NET 8, React, Azure, SQL Server, Docker).
            </p>
          ) : null}
        </div>

        <div
          className="flex items-center justify-between gap-2 border-t px-5 py-3.5"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-surface-alt)',
          }}
        >
          <button
            type="button"
            onClick={() => onCopy(buildRecruiterPitch(resume, result), 'Recruiter match pitch')}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Recruiter Pitch
          </button>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border px-4 py-2 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-secondary)',
            }}
          >
            Done
          </button>
        </div>
      </aside>
    </div>
  )
}
