import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  FileJson,
  FileText,
  History,
  Info,
  Loader2,
  PencilLine,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ResumeData, StoredResumeVersion } from '../types/resume'
import { formatShortDate } from '../utils/duration'
import { downloadJson } from '../utils/exporters'
import { parseUploadedResumeFile, validateResumeJson } from '../utils/resumeParser'

interface UploadResumeModalProps {
  open: boolean
  onClose: () => void
  currentResume: ResumeData
  defaultResume: ResumeData
  versions: StoredResumeVersion[]
  onPublish: (
    data: ResumeData,
    originalFile?: { fileName: string; mimeType: string; blob: Blob },
  ) => Promise<void>
  onActivateVersion: (id: string) => void
  onDeleteVersion: (id: string) => Promise<void>
}

type TabId = 'upload' | 'edit' | 'versions'

export function UploadResumeModal(props: UploadResumeModalProps) {
  if (!props.open) return null
  return <UploadResumeModalInner key={props.currentResume.id} {...props} />
}

function UploadResumeModalInner({
  onClose,
  currentResume,
  defaultResume,
  versions,
  onPublish,
  onActivateVersion,
  onDeleteVersion,
}: UploadResumeModalProps) {
  const [tab, setTab] = useState<TabId>('upload')
  const [dragging, setDragging] = useState(false)
  const [parsing, setParsing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Pending uploaded preview
  const [pendingData, setPendingData] = useState<ResumeData | null>(null)
  const [pendingFile, setPendingFile] = useState<
    { fileName: string; mimeType: string; blob: Blob } | undefined
  >(undefined)

  // Quick edit form
  const [editMode, setEditMode] = useState<'form' | 'json'>('form')
  const [formState, setFormState] = useState(() => ({
    versionLabel: currentResume.versionLabel,
    name: currentResume.name,
    headline: currentResume.headline,
    location: currentResume.contact.location,
    phone: currentResume.contact.phone,
    email: currentResume.contact.email,
    linkedin: currentResume.contact.linkedin,
    github: currentResume.contact.github,
    availability: currentResume.contact.availability,
    summary: currentResume.summary,
  }))
  const [rawJson, setRawJson] = useState(() => JSON.stringify(currentResume, null, 2))

  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return
    setError('')
    setParsing(true)
    setPendingData(null)
    setPendingFile(undefined)
    try {
      const result = await parseUploadedResumeFile(file)
      setPendingData(result.data)
      setPendingFile(result.originalFile)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse resume file.')
    } finally {
      setParsing(false)
    }
  }

  const handlePublishUpload = async () => {
    if (!pendingData) return
    setSaving(true)
    setError('')
    try {
      await onPublish(pendingData, pendingFile)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save resume.')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveEdit = async () => {
    setError('')
    setSaving(true)
    try {
      if (editMode === 'json') {
        const parsed = JSON.parse(rawJson)
        const validated = validateResumeJson(parsed)
        if (!validated) {
          throw new Error('Invalid resume JSON. Make sure "name" and section arrays are valid.')
        }
        validated.sourceFileType = 'manual'
        validated.versionLabel = validated.versionLabel || `Edited (${formatShortDate(new Date().toISOString())})`
        await onPublish(validated)
        onClose()
        return
      }

      const updated: ResumeData = {
        ...currentResume,
        id: `edit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        versionLabel: formState.versionLabel.trim() || `Edited Resume`,
        updatedAt: new Date().toISOString(),
        sourceFileType: 'manual',
        hasOriginalFile: false,
        name: formState.name.trim() || currentResume.name,
        headline: formState.headline.trim(),
        contact: {
          location: formState.location.trim(),
          phone: formState.phone.trim(),
          email: formState.email.trim(),
          linkedin: formState.linkedin.trim(),
          github: formState.github.trim(),
          availability: formState.availability.trim(),
        },
        summary: formState.summary.trim(),
      }
      await onPublish(updated)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save edits.')
    } finally {
      setSaving(false)
    }
  }

  const tabs: Array<{ id: TabId; label: string; icon: typeof Upload }> = [
    { id: 'upload', label: 'Upload File', icon: Upload },
    { id: 'edit', label: 'Quick Edit', icon: PencilLine },
    { id: 'versions', label: `Versions (${versions.length + 1})`, icon: History },
  ]

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-pop)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Upload className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold" style={{ color: 'var(--ink-primary)' }}>
                Manage & Update Resume
              </h2>
              <p className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
                Upload a new resume anytime — it updates live immediately
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5"
            style={{ color: 'var(--ink-muted)' }}
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div
          className="flex gap-1 border-b px-5 pt-2"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-surface-alt)',
          }}
        >
          {tabs.map((t) => {
            const Icon = t.icon
            const active = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id)
                  setError('')
                }}
                className="flex cursor-pointer items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors"
                style={{
                  borderColor: active ? 'var(--accent)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--ink-muted)',
                }}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            )
          })}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {tab === 'upload' && (
            <>
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragging(false)
                  handleFileSelected(e.dataTransfer.files?.[0])
                }}
                onClick={() => fileInputRef.current?.click()}
                className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors"
                style={{
                  borderColor: dragging ? 'var(--accent)' : 'var(--border-strong)',
                  backgroundColor: dragging ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.json,.txt,.md"
                  className="hidden"
                  onChange={(e) => handleFileSelected(e.target.files?.[0])}
                />
                {parsing ? (
                  <>
                    <Loader2
                      className="h-8 w-8 animate-spin"
                      style={{ color: 'var(--accent)' }}
                    />
                    <p className="mt-3 text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
                      Parsing resume sections...
                    </p>
                  </>
                ) : (
                  <>
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-2xl"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      <FileText className="h-6 w-6" />
                    </div>
                    <p
                      className="mt-3 text-sm font-bold"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      Drop your new resume here, or click to browse
                    </p>
                    <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                      Supports <strong>.PDF</strong>, <strong>.DOCX</strong>,{' '}
                      <strong>.JSON</strong>, <strong>.TXT</strong>, and <strong>.MD</strong>
                    </p>
                    <p className="mt-2 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                      Uploaded PDF/DOCX is also stored so recruiters can download the exact original
                      file.
                    </p>
                  </>
                )}
              </div>

              {pendingData && (
                <div
                  className="space-y-3 rounded-xl border p-4"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--accent-border)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-1.5 text-xs font-bold"
                      style={{ color: 'var(--accent)' }}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Resume parsed successfully — Preview & Confirm
                    </div>
                    <span
                      className="rounded-md px-2 py-0.5 text-[10.5px] font-semibold uppercase"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--ink-muted)',
                      }}
                    >
                      {pendingData.sourceFileType}
                    </span>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <Field
                      label="Version Label"
                      value={pendingData.versionLabel}
                      onChange={(v) => setPendingData({ ...pendingData, versionLabel: v })}
                    />
                    <Field
                      label="Full Name"
                      value={pendingData.name}
                      onChange={(v) => setPendingData({ ...pendingData, name: v })}
                    />
                    <Field
                      label="Headline / Role"
                      value={pendingData.headline}
                      onChange={(v) => setPendingData({ ...pendingData, headline: v })}
                      className="sm:col-span-2"
                    />
                    <Field
                      label="Availability Banner"
                      value={pendingData.contact.availability}
                      onChange={(v) =>
                        setPendingData({
                          ...pendingData,
                          contact: { ...pendingData.contact, availability: v },
                        })
                      }
                      className="sm:col-span-2"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 text-center sm:grid-cols-4">
                    <MiniStat label="Skill Groups" value={pendingData.technicalSkills.length} />
                    <MiniStat label="Experience" value={pendingData.experience.length} />
                    <MiniStat label="Projects" value={pendingData.projects.length} />
                    <MiniStat
                      label="Certs & Awards"
                      value={pendingData.certifications.length + pendingData.awards.length}
                    />
                  </div>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={handlePublishUpload}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
                    style={{ backgroundColor: 'var(--accent)' }}
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    Publish Live on Website
                  </button>
                </div>
              )}

              <div
                className="flex items-start gap-2.5 rounded-xl border p-3.5 text-[11.5px] leading-relaxed"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--ink-secondary)',
                }}
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                <div>
                  <strong>How updates persist:</strong> Uploaded resumes are saved locally in your
                  browser (IndexedDB) and appear immediately even after refresh. To make an update
                  the permanent default for <em>all</em> public visitors after deploying, click{' '}
                  <strong>Download → Backup Data (.json)</strong> and replace the built-in resume
                  data file before redeploying.
                </div>
              </div>
            </>
          )}

          {tab === 'edit' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  Quickly update details or switch to raw JSON for full section editing.
                </p>
                <div
                  className="flex rounded-lg border p-0.5"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setEditMode('form')}
                    className="cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold"
                    style={{
                      backgroundColor: editMode === 'form' ? 'var(--bg-surface)' : 'transparent',
                      color: editMode === 'form' ? 'var(--accent)' : 'var(--ink-muted)',
                    }}
                  >
                    Form
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRawJson(JSON.stringify(currentResume, null, 2))
                      setEditMode('json')
                    }}
                    className="cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold"
                    style={{
                      backgroundColor: editMode === 'json' ? 'var(--bg-surface)' : 'transparent',
                      color: editMode === 'json' ? 'var(--accent)' : 'var(--ink-muted)',
                    }}
                  >
                    JSON
                  </button>
                </div>
              </div>

              {editMode === 'form' ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field
                    label="Version Label"
                    value={formState.versionLabel}
                    onChange={(v) => setFormState({ ...formState, versionLabel: v })}
                  />
                  <Field
                    label="Full Name"
                    value={formState.name}
                    onChange={(v) => setFormState({ ...formState, name: v })}
                  />
                  <Field
                    label="Headline"
                    value={formState.headline}
                    onChange={(v) => setFormState({ ...formState, headline: v })}
                    className="sm:col-span-2"
                  />
                  <Field
                    label="Location"
                    value={formState.location}
                    onChange={(v) => setFormState({ ...formState, location: v })}
                  />
                  <Field
                    label="Phone"
                    value={formState.phone}
                    onChange={(v) => setFormState({ ...formState, phone: v })}
                  />
                  <Field
                    label="Email"
                    value={formState.email}
                    onChange={(v) => setFormState({ ...formState, email: v })}
                  />
                  <Field
                    label="LinkedIn"
                    value={formState.linkedin}
                    onChange={(v) => setFormState({ ...formState, linkedin: v })}
                  />
                  <Field
                    label="GitHub"
                    value={formState.github}
                    onChange={(v) => setFormState({ ...formState, github: v })}
                  />
                  <Field
                    label="Availability Banner"
                    value={formState.availability}
                    onChange={(v) => setFormState({ ...formState, availability: v })}
                    className="sm:col-span-2"
                  />
                  <div className="sm:col-span-2">
                    <label
                      className="mb-1 block text-[11px] font-semibold"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      Professional Summary
                    </label>
                    <textarea
                      rows={4}
                      value={formState.summary}
                      onChange={(e) => setFormState({ ...formState, summary: e.target.value })}
                      className="w-full rounded-lg border px-3 py-2 text-xs leading-relaxed outline-none focus:ring-2"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--ink-primary)',
                      }}
                    />
                  </div>
                </div>
              ) : (
                <textarea
                  rows={14}
                  value={rawJson}
                  onChange={(e) => setRawJson(e.target.value)}
                  className="font-mono-tech w-full rounded-xl border p-3 text-[11px] leading-relaxed outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--ink-primary)',
                  }}
                />
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => downloadJson(currentResume)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  <FileJson className="h-3.5 w-3.5" />
                  Export JSON
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveEdit}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                  Save & Update Site
                </button>
              </div>
            </div>
          )}

          {tab === 'versions' && (
            <div className="space-y-2.5">
              {/* Uploaded versions */}
              {versions.map((ver) => {
                const isActive = currentResume.id === ver.id
                return (
                  <div
                    key={ver.id}
                    className="flex flex-col justify-between gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center"
                    style={{
                      backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      borderColor: isActive ? 'var(--accent-border)' : 'var(--border-subtle)',
                    }}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="truncate text-xs font-bold"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {ver.label}
                        </span>
                        {isActive && (
                          <span
                            className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase text-white"
                            style={{ backgroundColor: 'var(--accent)' }}
                          >
                            Live
                          </span>
                        )}
                        <span
                          className="rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--ink-muted)',
                          }}
                        >
                          {ver.fileType}
                        </span>
                      </div>
                      <div
                        className="mt-1 flex items-center gap-2 text-[11px]"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        <Clock className="h-3 w-3" />
                        <span>{formatShortDate(ver.savedAt)}</span>
                        {ver.fileName && <span>· {ver.fileName}</span>}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {!isActive && (
                        <button
                          type="button"
                          onClick={() => {
                            onActivateVersion(ver.id)
                            onClose()
                          }}
                          className="cursor-pointer rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--accent)',
                          }}
                        >
                          Use Live
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteVersion(ver.id)}
                        className="cursor-pointer rounded-lg border p-1.5 text-red-600 transition-colors hover:bg-red-50"
                        style={{ borderColor: 'var(--border-subtle)' }}
                        title="Delete saved version"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}

              {/* Built-in Default Resume */}
              <div
                className="flex flex-col justify-between gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center"
                style={{
                  backgroundColor:
                    currentResume.id === defaultResume.id
                      ? 'var(--accent-soft)'
                      : 'var(--bg-surface-alt)',
                  borderColor:
                    currentResume.id === defaultResume.id
                      ? 'var(--accent-border)'
                      : 'var(--border-subtle)',
                }}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold" style={{ color: 'var(--ink-primary)' }}>
                      {defaultResume.versionLabel}
                    </span>
                    {currentResume.id === defaultResume.id && (
                      <span
                        className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase text-white"
                        style={{ backgroundColor: 'var(--accent)' }}
                      >
                        Live
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                    Default resume built into this website
                  </p>
                </div>
                {currentResume.id !== defaultResume.id && (
                  <button
                    type="button"
                    onClick={() => {
                      onActivateVersion(defaultResume.id)
                      onClose()
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    <RotateCcw className="h-3 w-3" />
                    Restore Default
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  className = '',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  className?: string
}) {
  return (
    <div className={className}>
      <label
        className="mb-1 block text-[11px] font-semibold"
        style={{ color: 'var(--ink-muted)' }}
      >
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border px-3 py-1.5 text-xs outline-none focus:ring-2"
        style={{
          backgroundColor: 'var(--bg-surface-alt)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--ink-primary)',
        }}
      />
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div
      className="rounded-lg border px-2 py-2"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="text-sm font-bold" style={{ color: 'var(--ink-primary)' }}>
        {value}
      </div>
      <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
        {label}
      </div>
    </div>
  )
}
