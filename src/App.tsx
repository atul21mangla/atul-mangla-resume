import { CheckCircle2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { BriefResumeView } from './components/BriefResumeView'
// Temporarily commented out (JD Match & Upload features)
// import { JdMatcherDrawer } from './components/JdMatcherDrawer'
import { ModernResumeView } from './components/ModernResumeView'
import { PaperResumeView } from './components/PaperResumeView'
import { TopToolbar } from './components/TopToolbar'
// import { UploadResumeModal } from './components/UploadResumeModal'
import { DEFAULT_RESUME } from './data/defaultResume'
import type { ResumeData, ThemeId, ViewMode } from './types/resume'
// import type { StoredResumeVersion } from './types/resume'
import { formatShortDate } from './utils/duration'
import {
  downloadDocx,
  downloadJson,
  downloadMarkdown,
  downloadOriginalUploadedFile,
  downloadPdfAts,
  downloadPlainText,
  downloadVCard,
} from './utils/exporters'
// import { matchJobDescription } from './utils/jdMatcher'
import {
  // deleteResumeVersion,
  // getActiveResumeId,
  // listStoredVersions,
  loadSavedTheme,
  // saveResumeVersion,
  saveTheme,
  // setActiveResumeId,
} from './utils/storage'

export function App() {
  const [theme, setTheme] = useState<ThemeId>(() => loadSavedTheme())
  const [viewMode, setViewMode] = useState<ViewMode>('modern')
  // Always loads directly from /src/data/activeResume.json (synced from /resume folder)
  const resume: ResumeData = DEFAULT_RESUME

  const [activeSkillFilter, setActiveSkillFilter] = useState('')
  // Temporarily commented out (JD Match & Upload features)
  // const [versions, setVersions] = useState<StoredResumeVersion[]>([])
  // const [jdText, setJdText] = useState('')
  // const [jdDrawerOpen, setJdDrawerOpen] = useState(false)
  // const [uploadModalOpen, setUploadModalOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = useCallback((message: string) => {
    setToast(message)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  // Apply selected theme on root element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    saveTheme(theme)
  }, [theme])

  /*
  // Load any saved uploaded versions from IndexedDB on boot (temporarily commented out)
  useEffect(() => {
    let mounted = true
    ;(async () => {
      const saved = await listStoredVersions()
      if (!mounted) return
      setVersions(saved)
      const activeId = getActiveResumeId()
      if (activeId) {
        const match = saved.find((v) => v.id === activeId)
        if (match) setResume(match.data)
      }
    })()
    return () => {
      mounted = false
    }
  }, [])
  */

  // Update browser tab title dynamically from active resume
  useEffect(() => {
    const cleanName = resume.name
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase())
    document.title = `${cleanName} — Resume`
  }, [resume.name])

  // Temporarily commented out (JD Match)
  // const jdMatch = useMemo(() => matchJobDescription(resume, jdText), [resume, jdText])

  const highlightTerms = useMemo(() => {
    if (activeSkillFilter.trim()) return [activeSkillFilter.trim()]
    // if (jdMatch.totalKeywords > 0) return jdMatch.matched
    return []
  }, [activeSkillFilter])

  const handleCopy = useCallback(
    async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text)
        showToast(`${label} copied`)
      } catch {
        const ta = document.createElement('textarea')
        ta.value = text
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
        showToast(`${label} copied`)
      }
    },
    [showToast],
  )

  const handleDownload = useCallback(
    async (format: 'original' | 'pdf' | 'docx' | 'txt' | 'md' | 'json' | 'vcf' | 'print') => {
      if (format === 'print') {
        if (viewMode !== 'paper') {
          setViewMode('paper')
          setTimeout(() => window.print(), 120)
        } else {
          window.print()
        }
        return
      }

      setIsExporting(true)
      try {
        switch (format) {
          case 'original': {
            const ok = await downloadOriginalUploadedFile(resume)
            if (ok) showToast('Original resume file downloaded')
            else showToast('Original file unavailable — try Full Resume (PDF)')
            break
          }
          case 'pdf':
            await downloadPdfAts(resume)
            showToast('PDF resume downloaded')
            break
          case 'docx':
            await downloadDocx(resume)
            showToast('Word (.docx) resume downloaded')
            break
          case 'txt':
            downloadPlainText(resume)
            showToast('ATS plain text (.txt) downloaded')
            break
          case 'md':
            downloadMarkdown(resume)
            showToast('Markdown (.md) resume downloaded')
            break
          case 'json':
            downloadJson(resume)
            showToast('JSON backup downloaded')
            break
          case 'vcf':
            downloadVCard(resume)
            showToast('Contact card (.vcf) saved')
            break
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Download failed')
      } finally {
        setIsExporting(false)
      }
    },
    [resume, showToast, viewMode],
  )

  /*
  // Temporarily commented out (Upload / Version management handlers)
  const handlePublishResume = useCallback(
    async (
      data: ResumeData,
      originalFile?: { fileName: string; mimeType: string; blob: Blob },
    ) => {
      const saved = await saveResumeVersion(data, originalFile)
      setResume(saved.data)
      setActiveSkillFilter('')
      setVersions((prev) => [saved, ...prev.filter((v) => v.id !== saved.id)])
      showToast(`"${saved.label}" is now live on your resume site`)
    },
    [showToast],
  )

  const handleActivateVersion = useCallback(
    (id: string) => {
      if (id === DEFAULT_RESUME.id) {
        setResume(DEFAULT_RESUME)
        setActiveResumeId(null)
        setActiveSkillFilter('')
        showToast('Restored built-in default resume')
        return
      }
      const found = versions.find((v) => v.id === id)
      if (found) {
        setResume(found.data)
        setActiveResumeId(found.id)
        setActiveSkillFilter('')
        showToast(`Switched live resume to "${found.label}"`)
      }
    },
    [versions, showToast],
  )

  const handleDeleteVersion = useCallback(
    async (id: string) => {
      await deleteResumeVersion(id)
      const next = versions.filter((v) => v.id !== id)
      setVersions(next)
      if (resume.id === id) {
        setResume(DEFAULT_RESUME)
        setActiveResumeId(null)
      }
      showToast('Saved version deleted')
    },
    [versions, resume.id, showToast],
  )
  */

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      <TopToolbar
        resume={resume}
        theme={theme}
        onThemeChange={setTheme}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        // onOpenJdMatcher={() => setJdDrawerOpen(true)}
        // jdMatchScore={jdMatch.totalKeywords > 0 ? jdMatch.score : null}
        // onOpenUpload={() => setUploadModalOpen(true)}
        onDownload={handleDownload}
        isExporting={isExporting}
      />

      {viewMode === 'modern' && (
        <ModernResumeView
          resume={resume}
          highlightTerms={highlightTerms}
          activeSkillFilter={activeSkillFilter}
          onSkillFilterChange={setActiveSkillFilter}
          onCopy={handleCopy}
          jdMatchedTerms={[]}
        />
      )}

      {viewMode === 'paper' && (
        <PaperResumeView resume={resume} highlightTerms={highlightTerms} />
      )}

      {viewMode === 'brief' && (
        <BriefResumeView
          resume={resume}
          jdMatch={null}
          onCopy={handleCopy}
          onDownload={(fmt) => handleDownload(fmt)}
        />
      )}

      {/* Subtle clean footer */}
      <footer
        className="no-print mx-auto max-w-5xl px-4 pb-8 pt-2 text-center text-[11.5px]"
        style={{ color: 'var(--ink-muted)' }}
      >
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>
            {resume.name} · Resume
          </span>
          <span>•</span>
          <span>Updated {formatShortDate(resume.updatedAt)}</span>
        </div>
      </footer>

      {/* Temporarily commented out (JD Match Drawer & Upload Modal)
      <JdMatcherDrawer
        open={jdDrawerOpen}
        onClose={() => setJdDrawerOpen(false)}
        resume={resume}
        jdText={jdText}
        onJdTextChange={setJdText}
        result={jdMatch}
        onSelectKeyword={(kw) => {
          setActiveSkillFilter(kw)
          if (viewMode === 'brief') setViewMode('modern')
        }}
        onCopy={handleCopy}
      />

      <UploadResumeModal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        currentResume={resume}
        defaultResume={DEFAULT_RESUME}
        versions={versions}
        onPublish={handlePublishResume}
        onActivateVersion={handleActivateVersion}
        onDeleteVersion={handleDeleteVersion}
      />
      */}

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--ink-primary)',
            color: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-pop)',
          }}
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  )
}

export default App
