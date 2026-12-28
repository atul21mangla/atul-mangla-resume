import type { ReactNode } from 'react'

interface HighlightTextProps {
  text: string
  terms: string[]
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function HighlightText({ text, terms }: HighlightTextProps): ReactNode {
  const cleanTerms = Array.from(
    new Set(
      terms
        .map((t) => t.trim())
        .filter((t) => t.length >= 2),
    ),
  ).sort((a, b) => b.length - a.length)

  if (cleanTerms.length === 0 || !text) {
    return text
  }

  const pattern = new RegExp(
    `(?<![a-zA-Z0-9])(${cleanTerms.map(escapeRegex).join('|')})(?![a-zA-Z0-9])`,
    'gi',
  )
  const parts = text.split(pattern)

  return parts.map((part, idx) => {
    const isMatch = cleanTerms.some((t) => t.toLowerCase() === part.toLowerCase())
    if (isMatch) {
      return (
        <mark key={idx} className="resume-highlight">
          {part}
        </mark>
      )
    }
    return part
  })
}
