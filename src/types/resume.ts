export type ThemeId = 'executive' | 'midnight' | 'emerald' | 'classic'

export type ViewMode = 'modern' | 'paper' | 'brief'

export interface ContactInfo {
  location: string
  phone: string
  email: string
  linkedin: string
  github: string
  leetcode?: string
  portfolio?: string
  availability: string
}

export interface SkillGroup {
  category: string
  items: string[]
}

export interface ExperienceItem {
  id: string
  role: string
  company: string
  location: string
  period: string
  bullets: string[]
}

export interface ProjectItem {
  id: string
  name: string
  role: string
  description: string
  technologies: string[]
  githubUrl?: string
  demoUrl?: string
}

export interface EducationItem {
  id: string
  degree: string
  institution: string
  period: string
  details?: string
}

export interface CustomSection {
  id: string
  title: string
  items: string[]
}

export interface ResumeData {
  id: string
  versionLabel: string
  updatedAt: string
  sourceFileName?: string
  sourceFileType?: 'pdf' | 'docx' | 'json' | 'txt' | 'manual' | 'default'
  hasOriginalFile?: boolean
  originalFileName?: string
  originalFileUrl?: string
  name: string
  headline: string
  contact: ContactInfo
  summary: string
  coreCompetencies: string[]
  technicalSkills: SkillGroup[]
  domainKnowledge: string[]
  leadership: string[]
  experience: ExperienceItem[]
  projects: ProjectItem[]
  certifications: string[]
  awards: string[]
  education?: EducationItem[]
  customSections?: CustomSection[]
  rawTextFallback?: string
}

export interface StoredResumeVersion {
  id: string
  label: string
  fileName?: string
  fileType: ResumeData['sourceFileType']
  savedAt: string
  hasOriginalFile: boolean
  data: ResumeData
}

export interface OriginalFileRecord {
  id: string
  fileName: string
  mimeType: string
  blob: Blob
}

export interface ThemeMeta {
  id: ThemeId
  name: string
  tagline: string
  swatchBg: string
  swatchAccent: string
  swatchInk: string
  isDark: boolean
}
