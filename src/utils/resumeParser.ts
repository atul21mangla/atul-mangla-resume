import type {
  CustomSection,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ResumeData,
  SkillGroup,
} from '../types/resume'
import * as pdfjsLib from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

type SectionKey =
  | 'summary'
  | 'competencies'
  | 'skills'
  | 'domain'
  | 'leadership'
  | 'experience'
  | 'projects'
  | 'certifications'
  | 'awards'
  | 'certsandAwards'
  | 'education'
  | 'other'

const HEADER_PATTERNS: Array<{ key: SectionKey; pattern: RegExp }> = [
  {
    key: 'summary',
    pattern: /^(professional\s+summary|executive\s+summary|summary|profile|about\s+me|career\s+objective)$/i,
  },
  {
    key: 'competencies',
    pattern: /^(core\s+competencies|key\s+competencies|competencies|key\s+strengths|areas\s+of\s+expertise)$/i,
  },
  {
    key: 'skills',
    pattern: /^(technical\s+skills|skills|technology\s+stack|tech\s+stack|skills\s*&\s*tools|core\s+skills)$/i,
  },
  {
    key: 'domain',
    pattern: /^(domain\s+knowledge|domains|industry\s+experience|domain\s+expertise)$/i,
  },
  {
    key: 'experience',
    pattern: /^(professional\s+experience|work\s+experience|experience|employment\s+history|career\s+history)$/i,
  },
  {
    key: 'projects',
    pattern: /^(selected\s+projects|projects|key\s+projects|notable\s+projects|project\s+experience)$/i,
  },
  {
    key: 'certsandAwards',
    pattern: /^(certifications\s*(?:&|and)\s*awards|awards\s*(?:&|and)\s*certifications|honors\s*(?:&|and)\s*certifications)$/i,
  },
  {
    key: 'certifications',
    pattern: /^(certifications|certificates|licenses\s*(?:&|and)\s*certifications)$/i,
  },
  {
    key: 'awards',
    pattern: /^(awards|achievements|honors|awards\s*(?:&|and)\s*achievements|recognition)$/i,
  },
  {
    key: 'education',
    pattern: /^(education|academic\s+qualifications|academic\s+background)$/i,
  },
]

function detectSectionHeader(line: string): SectionKey | null {
  const cleaned = line.replace(/[:|•\-–—]+$/g, '').trim()
  if (cleaned.length < 3 || cleaned.length > 48) return null
  for (const { key, pattern } of HEADER_PATTERNS) {
    if (pattern.test(cleaned)) return key
  }
  return null
}

function cleanBullet(line: string): string {
  return line.replace(/^[\u2022\u2023\u25E6\u2043\u2219\u00B7\uf0b7•\-*▪◦]+\s*/, '').trim()
}

function isBulletLine(line: string): boolean {
  return /^[\u2022\u2023\u25E6\u2043\u2219\u00B7\uf0b7•\-*▪◦]\s*/.test(line.trim())
}

function splitPipeOrComma(text: string): string[] {
  const sep = text.includes('|') ? '|' : text.includes('•') ? '•' : ','
  return text
    .split(sep)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
}

function splitSmartComma(text: string): string[] {
  const out: string[] = []
  let depth = 0
  let buf = ''
  for (const ch of text) {
    if (ch === '(') depth++
    else if (ch === ')') depth = Math.max(0, depth - 1)
    if (ch === ',' && depth === 0) {
      if (buf.trim()) out.push(buf.trim())
      buf = ''
    } else {
      buf += ch
    }
  }
  if (buf.trim()) out.push(buf.trim())
  return out
}

function parseExperience(lines: string[]): ExperienceItem[] {
  const items: ExperienceItem[] = []
  let current: ExperienceItem | null = null
  const periodRegex =
    /(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+\d{4}\s*[–—-]\s*((jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+\d{4}|present|current|now|till\s+date)|\b(20\d{2}|19\d{2})\s*[–—-]\s*(20\d{2}|19\d{2}|present|current)\b/i

  const flush = () => {
    if (current) {
      items.push(current)
      current = null
    }
  }

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue

    const hasPeriod = periodRegex.test(line)
    const isHeaderLine = !isBulletLine(line) && (hasPeriod || (line.includes('|') && line.split('|').length >= 3))

    if (isHeaderLine) {
      flush()
      const parts = line.split('|').map((p) => p.trim()).filter(Boolean)
      if (parts.length >= 4) {
        current = {
          id: `exp-${items.length + 1}-${Date.now()}`,
          role: parts[0],
          company: parts[1],
          location: parts[2],
          period: parts.slice(3).join(' | '),
          bullets: [],
        }
      } else if (parts.length === 3) {
        current = {
          id: `exp-${items.length + 1}-${Date.now()}`,
          role: parts[0],
          company: parts[1],
          location: '',
          period: parts[2],
          bullets: [],
        }
      } else {
        const periodMatch = line.match(periodRegex)
        const period = periodMatch ? periodMatch[0].trim() : ''
        const rest = period ? line.replace(periodMatch![0], '').replace(/[|,]+$/, '').trim() : line
        current = {
          id: `exp-${items.length + 1}-${Date.now()}`,
          role: rest || line,
          company: '',
          location: '',
          period,
          bullets: [],
        }
      }
      continue
    }

    if (!current) {
      current = {
        id: `exp-${items.length + 1}-${Date.now()}`,
        role: line,
        company: '',
        location: '',
        period: '',
        bullets: [],
      }
      continue
    }

    if (isBulletLine(line)) {
      current.bullets.push(cleanBullet(line))
    } else if (current.bullets.length > 0) {
      current.bullets[current.bullets.length - 1] += ` ${line}`
    } else {
      current.bullets.push(line)
    }
  }
  flush()
  return items
}

function parseProjects(lines: string[]): ProjectItem[] {
  const items: ProjectItem[] = []
  let current: ProjectItem | null = null
  let readingTech = false

  const flush = () => {
    if (current) {
      current.description = current.description.trim()
      items.push(current)
      current = null
      readingTech = false
    }
  }

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue

    const isTechStart = /^(technology|technologies|tech\s*stack|tools|stack)\s*:/i.test(line)
    if (isTechStart && current) {
      readingTech = true
      const rest = line.replace(/^(technology|technologies|tech\s*stack|tools|stack)\s*:\s*/i, '')
      current.technologies.push(...splitSmartComma(rest))
      continue
    }

    if (line.includes('|') && !isBulletLine(line) && !readingTech) {
      const parts = line.split('|').map((p) => p.trim())
      if (parts.length === 2 && parts[0].length < 70 && parts[1].length < 60) {
        flush()
        current = {
          id: `proj-${items.length + 1}-${Date.now()}`,
          name: parts[0],
          role: parts[1],
          description: '',
          technologies: [],
        }
        continue
      }
    }

    if (readingTech && current) {
      // If a brand new title line appears (short, has pipe) handled above. Otherwise append tech.
      if (line.includes('|') && line.split('|').length === 2 && line.length < 90) {
        const parts = line.split('|').map((p) => p.trim())
        flush()
        current = {
          id: `proj-${items.length + 1}-${Date.now()}`,
          name: parts[0],
          role: parts[1],
          description: '',
          technologies: [],
        }
      } else {
        current.technologies.push(...splitSmartComma(line))
      }
      continue
    }

    if (!current) {
      current = {
        id: `proj-${items.length + 1}-${Date.now()}`,
        name: line,
        role: '',
        description: '',
        technologies: [],
      }
      continue
    }

    const cleaned = isBulletLine(line) ? cleanBullet(line) : line
    current.description = current.description ? `${current.description} ${cleaned}` : cleaned
  }

  flush()
  // Deduplicate/clean technologies
  for (const proj of items) {
    proj.technologies = proj.technologies
      .map((t) => t.replace(/\.$/, '').trim())
      .filter((t) => t.length > 0)
  }
  return items
}

function parseSkills(lines: string[]): SkillGroup[] {
  const groups: SkillGroup[] = []
  let current: SkillGroup | null = null

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const colonIdx = line.indexOf(':')
    if (colonIdx > 1 && colonIdx < 40 && !line.slice(0, colonIdx).includes(',')) {
      const category = line.slice(0, colonIdx).trim()
      const rest = line.slice(colonIdx + 1).trim()
      current = {
        category,
        items: rest ? splitSmartComma(rest) : [],
      }
      groups.push(current)
    } else if (current) {
      current.items.push(...splitSmartComma(line))
    } else {
      current = { category: 'Skills', items: splitSmartComma(line) }
      groups.push(current)
    }
  }
  return groups.map((g) => ({
    ...g,
    items: g.items.map((i) => i.trim()).filter(Boolean),
  }))
}

function parseEducation(lines: string[]): EducationItem[] {
  const items: EducationItem[] = []
  for (const raw of lines) {
    const line = cleanBullet(raw)
    if (!line) continue
    const parts = line.split('|').map((p) => p.trim())
    items.push({
      id: `edu-${items.length + 1}-${Date.now()}`,
      degree: parts[0] || line,
      institution: parts[1] || '',
      period: parts[2] || '',
      details: parts.slice(3).join(' | ') || undefined,
    })
  }
  return items
}

export function parseResumeText(
  rawText: string,
  meta: {
    fileName?: string
    sourceFileType: ResumeData['sourceFileType']
    hasOriginalFile?: boolean
  },
): ResumeData {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => {
      if (!l) return false
      // Filter common repeating footer lines like "Bipin Bihari | Resume" or page numbers
      if (/^page\s+\d+\s*(of\s*\d+)?$/i.test(l)) return false
      if (/^[a-z\s]+\|\s*resume$/i.test(l)) return false
      return true
    })

  // Split header lines vs body sections
  const headerLines: string[] = []
  const sections: Array<{ key: SectionKey; title: string; lines: string[] }> = []
  let activeSection: { key: SectionKey; title: string; lines: string[] } | null = null

  for (const line of lines) {
    const detected = detectSectionHeader(line)
    if (detected) {
      activeSection = { key: detected, title: line.replace(/[:|]+$/, '').trim(), lines: [] }
      sections.push(activeSection)
      continue
    }
    if (!activeSection) headerLines.push(line)
    else activeSection.lines.push(line)
  }

  // Extract contact & header info
  const joinedHeader = headerLines.join('\n')
  const emailMatch = joinedHeader.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
  const phoneMatch = joinedHeader.match(/(?:\+?\d[\d\s\-()]{8,}\d)/)
  const linkedinMatch = joinedHeader.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s|]+/i)
  const githubMatch = joinedHeader.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s|]+/i)

  const name = headerLines[0] || 'Candidate Name'
  const headline = headerLines[1] && !headerLines[1].includes('@') ? headerLines[1] : ''
  const locationLine = headerLines.find((l) => l.includes('|') && (l.includes('@') || /\d{8,}/.test(l.replace(/\D/g, ''))))
  let location = ''
  if (locationLine) {
    const first = locationLine.split('|')[0]?.trim()
    if (first && !first.includes('@') && !/\d{6,}/.test(first.replace(/\D/g, ''))) {
      location = first
    }
  }
  const availabilityLine =
    headerLines.find((l) => /open to|available|notice|immediate|opportunit/i.test(l)) || ''

  let summary = ''
  const coreCompetencies: string[] = []
  let technicalSkills: SkillGroup[] = []
  const domainKnowledge: string[] = []
  const leadership: string[] = []
  let experience: ExperienceItem[] = []
  let projects: ProjectItem[] = []
  const certifications: string[] = []
  const awards: string[] = []
  let education: EducationItem[] = []
  const customSections: CustomSection[] = []

  for (const sec of sections) {
    switch (sec.key) {
      case 'summary':
        summary = sec.lines.join(' ').trim()
        break
      case 'competencies':
        coreCompetencies.push(...splitPipeOrComma(sec.lines.join(' ')))
        break
      case 'skills':
        technicalSkills = parseSkills(sec.lines)
        break
      case 'domain': {
        const domainBuf: string[] = []
        const leadBuf: string[] = []
        let inLead = false
        for (const l of sec.lines) {
          if (/^leadership\s*:/i.test(l)) {
            inLead = true
            leadBuf.push(l.replace(/^leadership\s*:\s*/i, ''))
          } else if (inLead) {
            leadBuf.push(l)
          } else {
            domainBuf.push(l)
          }
        }
        domainKnowledge.push(...splitPipeOrComma(domainBuf.join(' ')))
        if (leadBuf.length > 0) {
          leadership.push(...splitSmartComma(leadBuf.join(' ')))
        }
        break
      }
      case 'experience':
        experience = parseExperience(sec.lines)
        break
      case 'projects':
        projects = parseProjects(sec.lines)
        break
      case 'certifications':
        for (const l of sec.lines) {
          const cleaned = l.replace(/^certifications?\s*:\s*/i, '').trim()
          certifications.push(...splitPipeOrComma(cleaned))
        }
        break
      case 'awards':
        for (const l of sec.lines) {
          const cleaned = l.replace(/^awards?\s*:\s*/i, '').trim()
          awards.push(...splitPipeOrComma(cleaned))
        }
        break
      case 'certsandAwards': {
        const certBuf: string[] = []
        const awardBuf: string[] = []
        let target: 'cert' | 'award' = 'cert'
        for (const l of sec.lines) {
          if (/^certifications?\s*:/i.test(l)) {
            target = 'cert'
            certBuf.push(l.replace(/^certifications?\s*:\s*/i, '').trim())
          } else if (/^awards?\s*:/i.test(l)) {
            target = 'award'
            awardBuf.push(l.replace(/^awards?\s*:\s*/i, '').trim())
          } else if (target === 'cert') {
            certBuf.push(l)
          } else {
            awardBuf.push(l)
          }
        }
        certifications.push(...splitPipeOrComma(certBuf.join(' ')))
        awards.push(...splitPipeOrComma(awardBuf.join(' ')))
        break
      }
      case 'education':
        education = parseEducation(sec.lines)
        break
      default:
        customSections.push({
          id: `custom-${customSections.length + 1}`,
          title: sec.title,
          items: sec.lines,
        })
    }
  }

  // Fallback: if nothing structured was detected, dump cleaned text into summary
  if (!summary && experience.length === 0 && technicalSkills.length === 0) {
    summary = lines.slice(2, 12).join(' ')
  }

  return {
    id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    versionLabel: meta.fileName ? meta.fileName.replace(/\.[^/.]+$/, '') : 'Uploaded Resume',
    updatedAt: new Date().toISOString(),
    sourceFileName: meta.fileName,
    sourceFileType: meta.sourceFileType,
    hasOriginalFile: meta.hasOriginalFile,
    name: name.toUpperCase(),
    headline,
    contact: {
      location,
      phone: phoneMatch ? phoneMatch[0].trim() : '',
      email: emailMatch ? emailMatch[0].trim() : '',
      linkedin: linkedinMatch ? linkedinMatch[0].trim() : '',
      github: githubMatch ? githubMatch[0].trim() : '',
      availability: availabilityLine,
    },
    summary,
    coreCompetencies: [...new Set(coreCompetencies)],
    technicalSkills,
    domainKnowledge: [...new Set(domainKnowledge)],
    leadership: [...new Set(leadership)],
    experience,
    projects,
    certifications: [...new Set(certifications)],
    awards: [...new Set(awards)],
    education: education.length > 0 ? education : undefined,
    customSections: customSections.length > 0 ? customSections : undefined,
    rawTextFallback: rawText,
  }
}

export async function extractTextFromPdf(file: File): Promise<string> {
  const buffer = await file.arrayBuffer()
  const loadingTask = pdfjsLib.getDocument({ data: buffer })
  const pdf = await loadingTask.promise
  const pages: string[] = []

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p)
    const content = await page.getTextContent()
    const items = content.items as Array<{
      str?: string
      transform?: number[]
      hasEOL?: boolean
    }>

    // Group items by Y coordinate (with small tolerance) for accurate reading order
    const rows: Array<{ y: number; cells: Array<{ x: number; text: string }> }> = []
    for (const item of items) {
      if (!item.str || !item.str.trim()) continue
      const x = item.transform?.[4] ?? 0
      const y = Math.round((item.transform?.[5] ?? 0) / 3) * 3
      let row = rows.find((r) => Math.abs(r.y - y) <= 3)
      if (!row) {
        row = { y, cells: [] }
        rows.push(row)
      }
      row.cells.push({ x, text: item.str })
    }

    rows.sort((a, b) => b.y - a.y)
    const pageLines = rows.map((row) => {
      row.cells.sort((a, b) => a.x - b.x)
      return row.cells
        .map((c) => c.text)
        .join(' ')
        .replace(/\s+([,.;:!?])/g, '$1')
        .replace(/\s+/g, ' ')
        .trim()
    })
    pages.push(pageLines.join('\n'))
  }

  return pages.join('\n\n')
}

export async function extractTextFromDocx(file: File): Promise<string> {
  const mammoth = await import('mammoth')
  const buffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer: buffer })
  return result.value
}

export function validateResumeJson(parsed: unknown): ResumeData | null {
  if (!parsed || typeof parsed !== 'object') return null
  const obj = parsed as Record<string, unknown>
  if (typeof obj.name !== 'string' || !obj.name.trim()) return null
  return {
    id: `json-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    versionLabel:
      typeof obj.versionLabel === 'string' && obj.versionLabel.trim()
        ? obj.versionLabel
        : 'Imported JSON Resume',
    updatedAt: new Date().toISOString(),
    sourceFileName: typeof obj.sourceFileName === 'string' ? obj.sourceFileName : 'resume.json',
    sourceFileType: 'json',
    hasOriginalFile: false,
    name: obj.name,
    headline: typeof obj.headline === 'string' ? obj.headline : '',
    contact: {
      location: String((obj.contact as Record<string, unknown> | undefined)?.location ?? ''),
      phone: String((obj.contact as Record<string, unknown> | undefined)?.phone ?? ''),
      email: String((obj.contact as Record<string, unknown> | undefined)?.email ?? ''),
      linkedin: String((obj.contact as Record<string, unknown> | undefined)?.linkedin ?? ''),
      github: String((obj.contact as Record<string, unknown> | undefined)?.github ?? ''),
      availability: String((obj.contact as Record<string, unknown> | undefined)?.availability ?? ''),
    },
    summary: typeof obj.summary === 'string' ? obj.summary : '',
    coreCompetencies: Array.isArray(obj.coreCompetencies)
      ? obj.coreCompetencies.map(String)
      : [],
    technicalSkills: Array.isArray(obj.technicalSkills)
      ? (obj.technicalSkills as SkillGroup[])
      : [],
    domainKnowledge: Array.isArray(obj.domainKnowledge) ? obj.domainKnowledge.map(String) : [],
    leadership: Array.isArray(obj.leadership) ? obj.leadership.map(String) : [],
    experience: Array.isArray(obj.experience) ? (obj.experience as ExperienceItem[]) : [],
    projects: Array.isArray(obj.projects) ? (obj.projects as ProjectItem[]) : [],
    certifications: Array.isArray(obj.certifications) ? obj.certifications.map(String) : [],
    awards: Array.isArray(obj.awards) ? obj.awards.map(String) : [],
    education: Array.isArray(obj.education) ? (obj.education as EducationItem[]) : undefined,
    customSections: Array.isArray(obj.customSections)
      ? (obj.customSections as CustomSection[])
      : undefined,
  }
}

export async function parseUploadedResumeFile(file: File): Promise<{
  data: ResumeData
  originalFile?: { fileName: string; mimeType: string; blob: Blob }
}> {
  const lower = file.name.toLowerCase()
  if (lower.endsWith('.json')) {
    const text = await file.text()
    const parsedJson = JSON.parse(text)
    const valid = validateResumeJson(parsedJson)
    if (!valid) {
      throw new Error('Invalid JSON resume format. Expected at least a "name" field and sections.')
    }
    valid.sourceFileName = file.name
    valid.versionLabel = file.name.replace(/\.json$/i, '')
    return { data: valid }
  }

  if (lower.endsWith('.pdf')) {
    const text = await extractTextFromPdf(file)
    if (!text.trim()) {
      throw new Error(
        'Could not extract selectable text from this PDF (it may be scanned as an image). Try a text-based PDF, DOCX, or JSON file.',
      )
    }
    const data = parseResumeText(text, {
      fileName: file.name,
      sourceFileType: 'pdf',
      hasOriginalFile: true,
    })
    return {
      data,
      originalFile: {
        fileName: file.name,
        mimeType: file.type || 'application/pdf',
        blob: file,
      },
    }
  }

  if (lower.endsWith('.docx')) {
    const text = await extractTextFromDocx(file)
    if (!text.trim()) {
      throw new Error('Could not extract text from this DOCX file.')
    }
    const data = parseResumeText(text, {
      fileName: file.name,
      sourceFileType: 'docx',
      hasOriginalFile: true,
    })
    return {
      data,
      originalFile: {
        fileName: file.name,
        mimeType:
          file.type || 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        blob: file,
      },
    }
  }

  if (lower.endsWith('.txt') || lower.endsWith('.md')) {
    const text = await file.text()
    const data = parseResumeText(text, {
      fileName: file.name,
      sourceFileType: 'txt',
      hasOriginalFile: false,
    })
    return { data }
  }

  throw new Error('Unsupported file format. Upload a .pdf, .docx, .json, .txt, or .md resume.')
}
