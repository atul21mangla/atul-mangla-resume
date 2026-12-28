import type { ExperienceItem, ResumeData } from '../types/resume'

const MONTH_INDEX: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
}

function parseMonthYear(token: string): { year: number; month: number } | null {
  const cleaned = token.trim().toLowerCase()
  if (/present|current|now|till date/.test(cleaned)) {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  }
  const match = cleaned.match(/([a-z]{3,9})\s+(\d{4})/)
  if (match) {
    const m = MONTH_INDEX[match[1]]
    const y = Number(match[2])
    if (m !== undefined && !Number.isNaN(y)) return { year: y, month: m }
  }
  const yearOnly = cleaned.match(/^(\d{4})$/)
  if (yearOnly) {
    return { year: Number(yearOnly[1]), month: 0 }
  }
  return null
}

export function getPeriodMonths(period: string): number | null {
  const parts = period.split(/\s*[–—-]\s*/)
  if (parts.length < 2) return null
  const start = parseMonthYear(parts[0])
  const end = parseMonthYear(parts[1])
  if (!start || !end) return null
  const diff = (end.year - start.year) * 12 + (end.month - start.month) + 1
  return diff > 0 ? diff : null
}

export function formatMonths(totalMonths: number): string {
  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12
  if (years === 0) return `${months} mo${months > 1 ? 's' : ''}`
  if (months === 0) return `${years} yr${years > 1 ? 's' : ''}`
  return `${years} yr${years > 1 ? 's' : ''} ${months} mo${months > 1 ? 's' : ''}`
}

export function calculateTotalExperienceLabel(experience: ExperienceItem[]): string {
  const ranges: Array<[number, number]> = []
  for (const exp of experience) {
    const parts = exp.period.split(/\s*[–—-]\s*/)
    if (parts.length < 2) continue
    const start = parseMonthYear(parts[0])
    const end = parseMonthYear(parts[1])
    if (!start || !end) continue
    const s = start.year * 12 + start.month
    const e = end.year * 12 + end.month + 1
    if (e > s) ranges.push([s, e])
  }
  if (ranges.length === 0) return 'N/A'
  ranges.sort((a, b) => a[0] - b[0])
  const merged: Array<[number, number]> = [ranges[0]]
  for (let i = 1; i < ranges.length; i++) {
    const prev = merged[merged.length - 1]
    if (ranges[i][0] <= prev[1]) {
      prev[1] = Math.max(prev[1], ranges[i][1])
    } else {
      merged.push(ranges[i])
    }
  }
  const totalMonths = merged.reduce((sum, [s, e]) => sum + (e - s), 0)
  const years = totalMonths / 12
  if (years >= 1) {
    const whole = Math.floor(years)
    return `${whole}+ Yrs`
  }
  return formatMonths(totalMonths)
}

export function normalizeUrl(raw: string): string {
  if (!raw) return ''
  const trimmed = raw.trim()
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export function displayHandle(raw: string): string {
  return raw.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')
}

export function countTotalSkills(resume: ResumeData): number {
  const unique = new Set<string>()
  for (const group of resume.technicalSkills) {
    for (const item of group.items) {
      unique.add(item.trim().toLowerCase())
    }
  }
  return unique.size
}

export function sanitizeFileStem(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'resume'
  )
}

export function countLeadershipRoles(experience: ExperienceItem[], summary?: string): string {
  // Prefer explicit leadership duration stated in summary when present for resume accuracy
  if (summary) {
    const match = summary.match(
      /(?:approximately|approx\.?|about|~|over)?\s*(\d+(?:\.\d+)?\+?)\s*(?:years?|yrs?)\s*(?:in|of)\s*(?:technical\s+)?lead/i,
    )
    if (match) {
      return `~${match[1]} Yrs`
    }
  }
  const leadMonths = experience.reduce((sum, exp) => {
    const isLead = /lead|manager|architect|principal|head/i.test(exp.role)
    if (!isLead) return sum
    return sum + (getPeriodMonths(exp.period) ?? 0)
  }, 0)
  if (leadMonths === 0) return 'Hands-on'
  const years = Math.round(leadMonths / 12)
  return years >= 1 ? `~${years} Yrs` : formatMonths(leadMonths)
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
