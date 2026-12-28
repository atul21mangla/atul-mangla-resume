import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')
const RESUME_DIR = path.join(ROOT_DIR, 'resume')
const PUBLIC_DIR = path.join(ROOT_DIR, 'public')
const OUTPUT_JSON = path.join(ROOT_DIR, 'src', 'data', 'activeResume.json')

const SUPPORTED_EXTENSIONS = new Set(['.pdf', '.docx', '.json', '.txt', '.md'])
const IGNORED_FILES = new Set(['readme.md', 'readme.txt', '.gitkeep', 'thumbs.db', '.ds_store'])

const HEADER_PATTERNS = [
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

function detectSectionHeader(line) {
  const cleaned = line.replace(/[:|•\-–—]+$/g, '').trim()
  if (cleaned.length < 3 || cleaned.length > 48) return null
  for (const { key, pattern } of HEADER_PATTERNS) {
    if (pattern.test(cleaned)) return key
  }
  return null
}

function cleanBullet(line) {
  return line.replace(/^[\u2022\u2023\u25E6\u2043\u2219\u00B7\uf0b7•\-*▪◦]+\s*/, '').trim()
}

function isBulletLine(line) {
  return /^[\u2022\u2023\u25E6\u2043\u2219\u00B7\uf0b7•\-*▪◦]\s*/.test(line.trim())
}

function splitPipeOrComma(text) {
  const sep = text.includes('|') ? '|' : text.includes('•') ? '•' : ','
  return text
    .split(sep)
    .map((s) => s.trim())
    .filter(Boolean)
}

function splitSmartComma(text) {
  const out = []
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

function parseExperience(lines) {
  const items = []
  let current = null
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
    const isHeaderLine =
      !isBulletLine(line) && (hasPeriod || (line.includes('|') && line.split('|').length >= 3))

    if (isHeaderLine) {
      flush()
      const parts = line
        .split('|')
        .map((p) => p.trim())
        .filter(Boolean)
      if (parts.length >= 4) {
        current = {
          id: `exp-${items.length + 1}`,
          role: parts[0],
          company: parts[1],
          location: parts[2],
          period: parts.slice(3).join(' | '),
          bullets: [],
        }
      } else if (parts.length === 3) {
        current = {
          id: `exp-${items.length + 1}`,
          role: parts[0],
          company: parts[1],
          location: '',
          period: parts[2],
          bullets: [],
        }
      } else {
        const periodMatch = line.match(periodRegex)
        const period = periodMatch ? periodMatch[0].trim() : ''
        const rest = period ? line.replace(periodMatch[0], '').replace(/[|,]+$/, '').trim() : line
        current = {
          id: `exp-${items.length + 1}`,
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
        id: `exp-${items.length + 1}`,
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

function parseProjects(lines) {
  const items = []
  let current = null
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
          id: `proj-${items.length + 1}`,
          name: parts[0],
          role: parts[1],
          description: '',
          technologies: [],
        }
        continue
      }
    }

    if (readingTech && current) {
      if (line.includes('|') && line.split('|').length === 2 && line.length < 90) {
        const parts = line.split('|').map((p) => p.trim())
        flush()
        current = {
          id: `proj-${items.length + 1}`,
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
        id: `proj-${items.length + 1}`,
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
  for (const proj of items) {
    proj.technologies = proj.technologies
      .map((t) => t.replace(/\.$/, '').trim())
      .filter(Boolean)
  }
  return items
}

function parseSkills(lines) {
  const groups = []
  let current = null

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const colonIdx = line.indexOf(':')
    if (colonIdx > 1 && colonIdx < 40 && !line.slice(0, colonIdx).includes(',')) {
      const category = line.slice(0, colonIdx).trim()
      const rest = line.slice(colonIdx + 1).trim()
      current = { category, items: rest ? splitSmartComma(rest) : [] }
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

function parseEducation(lines) {
  const items = []
  for (const raw of lines) {
    const line = cleanBullet(raw)
    if (!line) continue
    const parts = line.split('|').map((p) => p.trim())
    items.push({
      id: `edu-${items.length + 1}`,
      degree: parts[0] || line,
      institution: parts[1] || '',
      period: parts[2] || '',
      ...(parts.slice(3).join(' | ') ? { details: parts.slice(3).join(' | ') } : {}),
    })
  }
  return items
}

function parseResumeText(rawText, meta) {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => {
      if (!l) return false
      if (/^page\s+\d+\s*(of\s*\d+)?$/i.test(l)) return false
      if (/^[a-z\s]+\|\s*resume$/i.test(l)) return false
      return true
    })

  const headerLines = []
  const sections = []
  let activeSection = null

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

  const joinedHeader = headerLines.join('\n')
  const emailMatch = joinedHeader.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
  const phoneMatch = joinedHeader.match(/(?:\+?\d[\d\s\-()]{8,}\d)/)
  const linkedinMatch = joinedHeader.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s|]+/i)
  const githubMatch = joinedHeader.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s|]+/i)

  const name = headerLines[0] || 'Candidate Name'
  const headline = headerLines[1] && !headerLines[1].includes('@') ? headerLines[1] : ''
  const locationLine = headerLines.find(
    (l) => l.includes('|') && (l.includes('@') || /\d{8,}/.test(l.replace(/\D/g, ''))),
  )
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
  const coreCompetencies = []
  let technicalSkills = []
  const domainKnowledge = []
  const leadership = []
  let experience = []
  let projects = []
  const certifications = []
  const awards = []
  let education = []
  const customSections = []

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
        const domainBuf = []
        const leadBuf = []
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
        if (leadBuf.length > 0) leadership.push(...splitSmartComma(leadBuf.join(' ')))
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
          certifications.push(...splitPipeOrComma(l.replace(/^certifications?\s*:\s*/i, '').trim()))
        }
        break
      case 'awards':
        for (const l of sec.lines) {
          awards.push(...splitPipeOrComma(l.replace(/^awards?\s*:\s*/i, '').trim()))
        }
        break
      case 'certsandAwards': {
        const certBuf = []
        const awardBuf = []
        let target = 'cert'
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

  if (!summary && experience.length === 0 && technicalSkills.length === 0) {
    summary = lines.slice(2, 12).join(' ')
  }

  return {
    id: `folder-${meta.fileName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    versionLabel: meta.fileName.replace(/\.[^/.]+$/, ''),
    updatedAt: meta.mtimeIso,
    sourceFileName: meta.fileName,
    sourceFileType: meta.sourceFileType,
    hasOriginalFile: meta.hasOriginalFile,
    ...(meta.originalFileUrl ? { originalFileUrl: meta.originalFileUrl } : {}),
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
    ...(education.length ? { education } : {}),
    ...(customSections.length ? { customSections } : {}),
  }
}

async function extractPdfText(filePath) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  const data = new Uint8Array(fs.readFileSync(filePath))
  const loadingTask = pdfjs.getDocument({
    data,
    verbosity: 0,
    useSystemFonts: true,
    isEvalSupported: false,
  })
  const pdf = await loadingTask.promise
  const pages = []

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p)
    const content = await page.getTextContent()
    const rows = []

    for (const item of content.items) {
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

async function extractDocxText(filePath) {
  const mammoth = await import('mammoth')
  const result = await mammoth.extractRawText({ path: filePath })
  return result.value
}

function cleanOldPublicResumeFiles() {
  if (!fs.existsSync(PUBLIC_DIR)) return
  for (const name of fs.readdirSync(PUBLIC_DIR)) {
    if (/^current-resume\./i.test(name)) {
      fs.unlinkSync(path.join(PUBLIC_DIR, name))
    }
  }
}

export async function syncResumeFolder() {
  fs.mkdirSync(RESUME_DIR, { recursive: true })
  fs.mkdirSync(PUBLIC_DIR, { recursive: true })

  const entries = fs
    .readdirSync(RESUME_DIR, { withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => d.name)
    .filter((name) => {
      const lower = name.toLowerCase()
      if (IGNORED_FILES.has(lower)) return false
      const ext = path.extname(lower)
      return SUPPORTED_EXTENSIONS.has(ext)
    })

  if (entries.length === 0) {
    console.log('[resume-sync] No new resume file in /resume folder — keeping existing src/data/activeResume.json.')
    return { synced: false, fileName: null }
  }

  // Pick the newest file if multiple are accidentally left in /resume
  const ranked = entries
    .map((name) => {
      const fullPath = path.join(RESUME_DIR, name)
      const stat = fs.statSync(fullPath)
      return { name, fullPath, mtimeMs: stat.mtimeMs, mtimeIso: stat.mtime.toISOString() }
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs)

  const selected = ranked[0]
  if (ranked.length > 1) {
    console.warn(
      `[resume-sync] Multiple files found in /resume. Using newest: "${selected.name}". Tip: delete old files from /resume.`,
    )
  }

  const ext = path.extname(selected.name).toLowerCase()
  let parsedData

  if (ext === '.json') {
    const raw = JSON.parse(fs.readFileSync(selected.fullPath, 'utf8'))
    if (!raw || typeof raw !== 'object' || typeof raw.name !== 'string') {
      throw new Error(`[resume-sync] Invalid JSON resume in resume/${selected.name} (missing "name").`)
    }
    const originalFileName = raw.originalFileName
    let originalFileUrl
    if (originalFileName !== undefined) {
      if (
        typeof originalFileName !== 'string' ||
        !/^[\w .()-]+\.(pdf|docx)$/i.test(originalFileName)
      ) {
        throw new Error('[resume-sync] originalFileName must be a PDF or DOCX filename.')
      }
      const originalPath = path.join(RESUME_DIR, 'originals', originalFileName)
      if (!fs.statSync(originalPath, { throwIfNoEntry: false })?.isFile()) {
        throw new Error(`[resume-sync] Missing original file in resume/originals/${originalFileName}.`)
      }
      const publicName = `current-resume${path.extname(originalFileName).toLowerCase()}`
      cleanOldPublicResumeFiles()
      fs.copyFileSync(originalPath, path.join(PUBLIC_DIR, publicName))
      originalFileUrl = `/${publicName}`
    } else {
      cleanOldPublicResumeFiles()
    }
    parsedData = {
      id: `folder-${selected.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      versionLabel: selected.name.replace(/\.json$/i, ''),
      updatedAt: selected.mtimeIso,
      sourceFileName: selected.name,
      sourceFileType: 'json',
      hasOriginalFile: Boolean(originalFileUrl),
      ...(originalFileUrl ? { originalFileName, originalFileUrl } : {}),
      name: raw.name,
      headline: raw.headline ?? '',
      contact: {
        location: raw.contact?.location ?? '',
        phone: raw.contact?.phone ?? '',
        email: raw.contact?.email ?? '',
        linkedin: raw.contact?.linkedin ?? '',
        github: raw.contact?.github ?? '',
        leetcode: raw.contact?.leetcode ?? '',
        portfolio: raw.contact?.portfolio ?? '',
        availability: raw.contact?.availability ?? '',
      },
      summary: raw.summary ?? '',
      coreCompetencies: Array.isArray(raw.coreCompetencies) ? raw.coreCompetencies : [],
      technicalSkills: Array.isArray(raw.technicalSkills) ? raw.technicalSkills : [],
      domainKnowledge: Array.isArray(raw.domainKnowledge) ? raw.domainKnowledge : [],
      leadership: Array.isArray(raw.leadership) ? raw.leadership : [],
      experience: Array.isArray(raw.experience) ? raw.experience : [],
      projects: Array.isArray(raw.projects) ? raw.projects : [],
      certifications: Array.isArray(raw.certifications) ? raw.certifications : [],
      awards: Array.isArray(raw.awards) ? raw.awards : [],
      ...(Array.isArray(raw.education) && raw.education.length ? { education: raw.education } : {}),
      ...(Array.isArray(raw.customSections) && raw.customSections.length
        ? { customSections: raw.customSections }
        : {}),
    }
  } else {
    let text = ''
    let sourceFileType = 'txt'
    let hasOriginalFile = false
    let originalFileUrl

    if (ext === '.pdf') {
      text = await extractPdfText(selected.fullPath)
      sourceFileType = 'pdf'
      hasOriginalFile = true
    } else if (ext === '.docx') {
      text = await extractDocxText(selected.fullPath)
      sourceFileType = 'docx'
      hasOriginalFile = true
    } else {
      text = fs.readFileSync(selected.fullPath, 'utf8')
      sourceFileType = 'txt'
    }

    if (!text.trim()) {
      throw new Error(
        `[resume-sync] Could not extract readable text from resume/${selected.name}. Make sure it is text-based (not scanned image).`,
      )
    }

    cleanOldPublicResumeFiles()
    if (hasOriginalFile) {
      const publicName = `current-resume${ext}`
      fs.copyFileSync(selected.fullPath, path.join(PUBLIC_DIR, publicName))
      originalFileUrl = `/${publicName}`
    }

    parsedData = parseResumeText(text, {
      fileName: selected.name,
      mtimeIso: selected.mtimeIso,
      sourceFileType,
      hasOriginalFile,
      originalFileUrl,
    })
  }

  fs.mkdirSync(path.dirname(OUTPUT_JSON), { recursive: true })
  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(parsedData, null, 2), 'utf8')
  console.log(
    `[resume-sync] Synced "resume/${selected.name}" -> src/data/activeResume.json (${parsedData.experience.length} roles, ${parsedData.projects.length} projects, ${parsedData.technicalSkills.length} skill groups).`,
  )
  return { synced: true, fileName: selected.name }
}

// Run when invoked directly from CLI (npm run predev / prebuild / sync-resume)
const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isDirectRun) {
  syncResumeFolder().catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
}
