import type { OriginalFileRecord, ResumeData, StoredResumeVersion, ThemeId } from '../types/resume'

const DB_NAME = 'bipin_resume_studio_db'
const DB_VERSION = 1
const STORE_VERSIONS = 'versions'
const STORE_FILES = 'files'

const LS_ACTIVE_ID_KEY = 'resume_studio_active_id_v1'
const LS_THEME_KEY = 'resume_studio_theme_v1'

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser.'))
      return
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_VERSIONS)) {
        db.createObjectStore(STORE_VERSIONS, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(STORE_FILES)) {
        db.createObjectStore(STORE_FILES, { keyPath: 'id' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('Failed to open local storage database.'))
  })
}

export function loadSavedTheme(): ThemeId {
  try {
    const val = localStorage.getItem(LS_THEME_KEY)
    if (val === 'executive' || val === 'midnight' || val === 'emerald' || val === 'classic') {
      return val
    }
  } catch {
    // ignore storage errors
  }
  return 'executive'
}

export function saveTheme(theme: ThemeId): void {
  try {
    localStorage.setItem(LS_THEME_KEY, theme)
  } catch {
    // ignore storage errors
  }
}

export function getActiveResumeId(): string | null {
  try {
    return localStorage.getItem(LS_ACTIVE_ID_KEY)
  } catch {
    return null
  }
}

export function setActiveResumeId(id: string | null): void {
  try {
    if (id) localStorage.setItem(LS_ACTIVE_ID_KEY, id)
    else localStorage.removeItem(LS_ACTIVE_ID_KEY)
  } catch {
    // ignore storage errors
  }
}

export async function listStoredVersions(): Promise<StoredResumeVersion[]> {
  try {
    const db = await openDb()
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_VERSIONS, 'readonly')
      const req = tx.objectStore(STORE_VERSIONS).getAll()
      req.onsuccess = () => {
        const items = (req.result as StoredResumeVersion[]) ?? []
        items.sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime())
        resolve(items)
      }
      req.onerror = () => reject(req.error)
    })
  } catch {
    return []
  }
}

export async function saveResumeVersion(
  data: ResumeData,
  originalFile?: { fileName: string; mimeType: string; blob: Blob },
): Promise<StoredResumeVersion> {
  const db = await openDb()
  const version: StoredResumeVersion = {
    id: data.id,
    label: data.versionLabel,
    fileName: data.sourceFileName,
    fileType: data.sourceFileType,
    savedAt: data.updatedAt,
    hasOriginalFile: Boolean(originalFile || data.hasOriginalFile),
    data: {
      ...data,
      hasOriginalFile: Boolean(originalFile || data.hasOriginalFile),
    },
  }

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(
      originalFile ? [STORE_VERSIONS, STORE_FILES] : [STORE_VERSIONS],
      'readwrite',
    )
    tx.objectStore(STORE_VERSIONS).put(version)
    if (originalFile) {
      const record: OriginalFileRecord = {
        id: data.id,
        fileName: originalFile.fileName,
        mimeType: originalFile.mimeType,
        blob: originalFile.blob,
      }
      tx.objectStore(STORE_FILES).put(record)
    }
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save resume version.'))
  })

  setActiveResumeId(data.id)
  return version
}

export async function getOriginalFile(id: string): Promise<OriginalFileRecord | null> {
  try {
    const db = await openDb()
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_FILES, 'readonly')
      const req = tx.objectStore(STORE_FILES).get(id)
      req.onsuccess = () => resolve((req.result as OriginalFileRecord) ?? null)
      req.onerror = () => reject(req.error)
    })
  } catch {
    return null
  }
}

export async function deleteResumeVersion(id: string): Promise<void> {
  const db = await openDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_VERSIONS, STORE_FILES], 'readwrite')
    tx.objectStore(STORE_VERSIONS).delete(id)
    tx.objectStore(STORE_FILES).delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Failed to delete version.'))
  })
  if (getActiveResumeId() === id) {
    setActiveResumeId(null)
  }
}
