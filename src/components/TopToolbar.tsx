import {
  Check,
  ChevronDown,
  Contact,
  Download,
  FileCode2,
  FileJson,
  FileSpreadsheet,
  FileText,
  FileType2,
  LayoutTemplate,
  Palette,
  Printer,
  // Sparkles, // Temporarily commented out (JD Match)
  // Upload, // Temporarily commented out (Upload Resume)
  Zap,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { THEMES } from '../data/defaultResume'
import type { ResumeData, ThemeId, ViewMode } from '../types/resume'

interface TopToolbarProps {
  resume: ResumeData
  theme: ThemeId
  onThemeChange: (theme: ThemeId) => void
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
  // Temporarily commented out (JD Match & Upload features)
  // onOpenJdMatcher: () => void
  // jdMatchScore: number | null
  // onOpenUpload: () => void
  onDownload: (format: 'original' | 'pdf' | 'docx' | 'txt' | 'md' | 'json' | 'vcf' | 'print') => void
  isExporting: boolean
  isCustomVersion?: boolean
}

export function TopToolbar({
  resume,
  theme,
  onThemeChange,
  viewMode,
  onViewModeChange,
  // onOpenJdMatcher,
  // jdMatchScore,
  // onOpenUpload,
  onDownload,
  isExporting,
  isCustomVersion = false,
}: TopToolbarProps) {
  const [openMenu, setOpenMenu] = useState<'theme' | 'download' | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(null)
      }
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKey)
    }
  }, [])

  const currentTheme = THEMES.find((t) => t.id === theme) ?? THEMES[0]

  const viewOptions: Array<{ id: ViewMode; label: string; icon: typeof LayoutTemplate }> = [
    { id: 'modern', label: 'Modern', icon: LayoutTemplate },
    { id: 'paper', label: 'ATS Paper', icon: FileText },
    { id: 'brief', label: 'Brief', icon: Zap },
  ]

  return (
    <header
      className="no-print sticky top-0 z-40 border-b backdrop-blur-md transition-colors"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div
        ref={menuRef}
        className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6"
      >
        {/* Left: minimal identity */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold tracking-tight text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            {resume.name
              .split(/\s+/)
              .slice(0, 2)
              .map((n) => n[0])
              .join('')
              .toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className="truncate text-sm font-semibold tracking-tight"
                style={{ color: 'var(--ink-primary)' }}
              >
                {resume.name
                  .toLowerCase()
                  .replace(/\b\w/g, (c) => c.toUpperCase())}
              </span>
              {isCustomVersion && (
                <span
                  className="hidden rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide sm:inline-block"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent-border)',
                    color: 'var(--accent)',
                  }}
                >
                  Updated
                </span>
              )}
            </div>
            <p
              className="hidden truncate text-[11px] sm:block"
              style={{ color: 'var(--ink-muted)' }}
            >
              Interactive Resume
            </p>
          </div>
        </div>

        {/* Center: View mode segmented control */}
        <div
          className="hidden items-center rounded-lg border p-0.5 md:flex"
          style={{
            backgroundColor: 'var(--bg-surface-alt)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {viewOptions.map((opt) => {
            const Icon = opt.icon
            const active = viewMode === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onViewModeChange(opt.id)}
                className="flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all"
                style={{
                  backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--ink-muted)',
                  boxShadow: active ? '0 1px 3px rgba(15, 23, 42, 0.08)' : 'none',
                }}
              >
                <Icon className="h-3.5 w-3.5" />
                {opt.label}
              </button>
            )
          })}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* JD Match button (temporarily commented out)
          <button
            type="button"
            onClick={onOpenJdMatcher}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: jdMatchScore !== null ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
              borderColor: jdMatchScore !== null ? 'var(--accent-border)' : 'var(--border-subtle)',
              color: jdMatchScore !== null ? 'var(--accent)' : 'var(--ink-secondary)',
            }}
            title="Match a Job Description against this resume"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">JD Match</span>
            {jdMatchScore !== null && (
              <span
                className="rounded px-1.5 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: '#ffffff',
                }}
              >
                {jdMatchScore}%
              </span>
            )}
          </button>
          */}

          {/* Theme Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'theme' ? null : 'theme')}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-secondary)',
              }}
              aria-expanded={openMenu === 'theme'}
              title="Change theme"
            >
              <Palette className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              <span className="hidden md:inline">{currentTheme.name}</span>
              <ChevronDown className="h-3 w-3 opacity-60" />
            </button>

            {openMenu === 'theme' && (
              <div
                className="absolute right-0 z-50 mt-2 w-56 rounded-xl border p-1.5"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  boxShadow: 'var(--shadow-pop)',
                }}
              >
                <div
                  className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Choose Theme
                </div>
                {THEMES.map((t) => {
                  const active = t.id === theme
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        onThemeChange(t.id)
                        setOpenMenu(null)
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-6 w-6 items-center justify-center rounded-md border"
                          style={{
                            backgroundColor: t.swatchBg,
                            borderColor: 'var(--border-strong)',
                          }}
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: t.swatchAccent }}
                          />
                        </span>
                        <div>
                          <div
                            className="text-xs font-semibold"
                            style={{ color: 'var(--ink-primary)' }}
                          >
                            {t.name}
                          </div>
                          <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                            {t.tagline}
                          </div>
                        </div>
                      </div>
                      {active && <Check className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Upload / Update Resume (temporarily commented out)
          <button
            type="button"
            onClick={onOpenUpload}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-secondary)',
            }}
            title="Upload a new resume (PDF, DOCX, JSON, TXT)"
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Upload</span>
          </button>
          */}

          {/* Download Dropdown */}
          <div className="relative">
            <button
              type="button"
              disabled={isExporting}
              onClick={() => setOpenMenu(openMenu === 'download' ? null : 'download')}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
              style={{ backgroundColor: 'var(--accent)' }}
              aria-expanded={openMenu === 'download'}
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isExporting ? 'Preparing...' : 'Download'}</span>
              <ChevronDown className="h-3 w-3 opacity-80" />
            </button>

            {openMenu === 'download' && (
              <div
                className="absolute right-0 z-50 mt-2 w-64 rounded-xl border p-1.5"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  boxShadow: 'var(--shadow-pop)',
                }}
              >
                <div
                  className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Download Resume
                </div>

                {resume.hasOriginalFile && (
                  <DownloadOption
                    icon={FileText}
                    label="Original Uploaded File"
                    sub={resume.sourceFileName || 'Exact uploaded copy'}
                    onClick={() => {
                      onDownload('original')
                      setOpenMenu(null)
                    }}
                    accent
                  />
                )}

                <DownloadOption
                  icon={FileType2}
                  label="Full Resume (PDF)"
                  sub="Clean ATS-ready vector PDF"
                  onClick={() => {
                    onDownload('pdf')
                    setOpenMenu(null)
                  }}
                />
                <DownloadOption
                  icon={FileSpreadsheet}
                  label="Word Document (.docx)"
                  sub="Editable in Word / Google Docs"
                  onClick={() => {
                    onDownload('docx')
                    setOpenMenu(null)
                  }}
                />
                <DownloadOption
                  icon={Printer}
                  label="Print / Save as PDF"
                  sub="Exact formatted A4 layout"
                  onClick={() => {
                    onDownload('print')
                    setOpenMenu(null)
                  }}
                />

                <div
                  className="my-1.5 border-t"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
                <div
                  className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Structured & Recruiter Formats
                </div>

                <DownloadOption
                  icon={FileText}
                  label="ATS Plain Text (.txt)"
                  sub="Best for job portal pasting"
                  onClick={() => {
                    onDownload('txt')
                    setOpenMenu(null)
                  }}
                />
                <DownloadOption
                  icon={FileCode2}
                  label="Markdown (.md)"
                  sub="Clean text with formatting"
                  onClick={() => {
                    onDownload('md')
                    setOpenMenu(null)
                  }}
                />
                <DownloadOption
                  icon={FileJson}
                  label="Backup Data (.json)"
                  sub="Re-upload anytime losslessly"
                  onClick={() => {
                    onDownload('json')
                    setOpenMenu(null)
                  }}
                />
                <DownloadOption
                  icon={Contact}
                  label="Contact Card (.vcf)"
                  sub="Save directly to phone contacts"
                  onClick={() => {
                    onDownload('vcf')
                    setOpenMenu(null)
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile view mode strip */}
      <div
        className="flex border-t px-3 py-1.5 md:hidden"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-surface-alt)',
        }}
      >
        <div className="flex w-full gap-1">
          {viewOptions.map((opt) => {
            const Icon = opt.icon
            const active = viewMode === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onViewModeChange(opt.id)}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium"
                style={{
                  backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--ink-muted)',
                  border: active ? '1px solid var(--border-subtle)' : '1px solid transparent',
                }}
              >
                <Icon className="h-3 w-3" />
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>
    </header>
  )
}

interface DownloadOptionProps {
  icon: typeof FileText
  label: string
  sub: string
  onClick: () => void
  accent?: boolean
}

function DownloadOption({ icon: Icon, label, sub, onClick, accent }: DownloadOptionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:opacity-90"
      style={{
        backgroundColor: accent ? 'var(--accent-soft)' : 'transparent',
      }}
      onMouseEnter={(e) => {
        if (!accent) e.currentTarget.style.backgroundColor = 'var(--bg-surface-alt)'
      }}
      onMouseLeave={(e) => {
        if (!accent) e.currentTarget.style.backgroundColor = 'transparent'
      }}
    >
      <Icon
        className="mt-0.5 h-4 w-4 shrink-0"
        style={{ color: accent ? 'var(--accent)' : 'var(--ink-muted)' }}
      />
      <div className="min-w-0">
        <div
          className="truncate text-xs font-semibold"
          style={{ color: accent ? 'var(--accent)' : 'var(--ink-primary)' }}
        >
          {label}
        </div>
        <div className="truncate text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>
          {sub}
        </div>
      </div>
    </button>
  )
}
