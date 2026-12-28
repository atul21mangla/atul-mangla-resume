import type { Paragraph as DocxParagraph } from 'docx'
import type { ResumeData } from '../types/resume'
import { sanitizeFileStem } from './duration'
import { getProfileLinks } from './profileLinks'
import { getOriginalFile } from './storage'

function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function downloadOriginalUploadedFile(resume: ResumeData): Promise<boolean> {
  if (resume.originalFileUrl) {
    const link = document.createElement('a')
    link.href = resume.originalFileUrl
    link.download = resume.originalFileName || resume.sourceFileName || 'resume.pdf'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    return true
  }
  const record = await getOriginalFile(resume.id)
  if (!record) return false
  triggerBlobDownload(record.blob, record.fileName)
  return true
}

export function downloadJson(resume: ResumeData): void {
  const exportPayload = {
    versionLabel: resume.versionLabel,
    updatedAt: resume.updatedAt,
    name: resume.name,
    headline: resume.headline,
    contact: resume.contact,
    summary: resume.summary,
    coreCompetencies: resume.coreCompetencies,
    technicalSkills: resume.technicalSkills,
    domainKnowledge: resume.domainKnowledge,
    leadership: resume.leadership,
    experience: resume.experience,
    projects: resume.projects,
    certifications: resume.certifications,
    awards: resume.awards,
    ...(resume.education?.length ? { education: resume.education } : {}),
    ...(resume.customSections?.length ? { customSections: resume.customSections } : {}),
  }
  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' })
  triggerBlobDownload(blob, `${sanitizeFileStem(resume.name)}_resume.json`)
}

export function downloadPlainText(resume: ResumeData): void {
  const lines: string[] = []
  const contactLine = [
    resume.contact.location,
    resume.contact.phone,
    resume.contact.email,
    ...getProfileLinks(resume.contact).map(({ href }) => href),
  ]
    .filter(Boolean)
    .join(' | ')

  lines.push(resume.name)
  if (resume.headline) lines.push(resume.headline)
  if (contactLine) lines.push(contactLine)
  if (resume.contact.availability) lines.push(resume.contact.availability)
  lines.push('')

  if (resume.summary) {
    lines.push('PROFESSIONAL SUMMARY')
    lines.push('--------------------')
    lines.push(resume.summary)
    lines.push('')
  }

  if (resume.coreCompetencies.length) {
    lines.push('CORE COMPETENCIES')
    lines.push('-----------------')
    lines.push(resume.coreCompetencies.join(' | '))
    lines.push('')
  }

  if (resume.technicalSkills.length) {
    lines.push('TECHNICAL SKILLS')
    lines.push('----------------')
    for (const g of resume.technicalSkills) {
      lines.push(`${g.category}: ${g.items.join(', ')}`)
    }
    lines.push('')
  }

  if (resume.domainKnowledge.length || resume.leadership.length) {
    lines.push('DOMAIN KNOWLEDGE')
    lines.push('----------------')
    if (resume.domainKnowledge.length) lines.push(resume.domainKnowledge.join(' | '))
    if (resume.leadership.length) lines.push(`Leadership: ${resume.leadership.join(', ')}`)
    lines.push('')
  }

  if (resume.experience.length) {
    lines.push('PROFESSIONAL EXPERIENCE')
    lines.push('-----------------------')
    for (const exp of resume.experience) {
      lines.push([exp.role, exp.company, exp.location, exp.period].filter(Boolean).join(' | '))
      for (const b of exp.bullets) {
        lines.push(`- ${b}`)
      }
      lines.push('')
    }
  }

  if (resume.projects.length) {
    lines.push('SELECTED PROJECTS')
    lines.push('-----------------')
    for (const proj of resume.projects) {
      lines.push([proj.name, proj.role].filter(Boolean).join(' | '))
      if (proj.description) lines.push(proj.description)
      if (proj.technologies.length) lines.push(`Technology: ${proj.technologies.join(', ')}`)
      lines.push('')
    }
  }

  if (resume.education?.length) {
    lines.push('EDUCATION')
    lines.push('---------')
    for (const edu of resume.education) {
      lines.push([edu.degree, edu.institution, edu.period, edu.details].filter(Boolean).join(' | '))
    }
    lines.push('')
  }

  if (resume.certifications.length || resume.awards.length) {
    lines.push('CERTIFICATIONS & AWARDS')
    lines.push('-----------------------')
    if (resume.certifications.length) lines.push(`Certifications: ${resume.certifications.join(' | ')}`)
    if (resume.awards.length) lines.push(`Awards: ${resume.awards.join(' | ')}`)
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  triggerBlobDownload(blob, `${sanitizeFileStem(resume.name)}_ats_resume.txt`)
}

export function downloadMarkdown(resume: ResumeData): void {
  const lines: string[] = []
  const contactLine = [
    resume.contact.location,
    resume.contact.phone,
    resume.contact.email,
    ...getProfileLinks(resume.contact).map(({ href }) => href),
  ]
    .filter(Boolean)
    .join(' · ')

  lines.push(`# ${resume.name}`)
  if (resume.headline) lines.push(`**${resume.headline}**`)
  if (contactLine) lines.push(`\n${contactLine}`)
  if (resume.contact.availability) lines.push(`\n> ${resume.contact.availability}`)

  if (resume.summary) {
    lines.push('\n## Professional Summary\n')
    lines.push(resume.summary)
  }

  if (resume.coreCompetencies.length) {
    lines.push('\n## Core Competencies\n')
    lines.push(resume.coreCompetencies.join(' · '))
  }

  if (resume.technicalSkills.length) {
    lines.push('\n## Technical Skills\n')
    for (const g of resume.technicalSkills) {
      lines.push(`- **${g.category}:** ${g.items.join(', ')}`)
    }
  }

  if (resume.domainKnowledge.length || resume.leadership.length) {
    lines.push('\n## Domain Knowledge\n')
    if (resume.domainKnowledge.length) lines.push(resume.domainKnowledge.join(' · '))
    if (resume.leadership.length) lines.push(`\n- **Leadership:** ${resume.leadership.join(', ')}`)
  }

  if (resume.experience.length) {
    lines.push('\n## Professional Experience\n')
    for (const exp of resume.experience) {
      lines.push(`### ${exp.role} — ${exp.company}`)
      lines.push(`*${[exp.location, exp.period].filter(Boolean).join(' | ')}*\n`)
      for (const b of exp.bullets) {
        lines.push(`- ${b}`)
      }
      lines.push('')
    }
  }

  if (resume.projects.length) {
    lines.push('## Selected Projects\n')
    for (const proj of resume.projects) {
      lines.push(`### ${proj.name}${proj.role ? ` | ${proj.role}` : ''}`)
      if (proj.description) lines.push(proj.description)
      if (proj.technologies.length) lines.push(`\n**Technology:** ${proj.technologies.join(', ')}`)
      lines.push('')
    }
  }

  if (resume.certifications.length || resume.awards.length) {
    lines.push('## Certifications & Awards\n')
    if (resume.certifications.length)
      lines.push(`- **Certifications:** ${resume.certifications.join(' | ')}`)
    if (resume.awards.length) lines.push(`- **Awards:** ${resume.awards.join(' | ')}`)
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' })
  triggerBlobDownload(blob, `${sanitizeFileStem(resume.name)}_resume.md`)
}

export function downloadVCard(resume: ResumeData): void {
  const parts = resume.name.trim().split(/\s+/)
  const first = parts[0] || ''
  const last = parts.slice(1).join(' ')
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${last};${first};;;`,
    `FN:${resume.name}`,
    resume.headline ? `TITLE:${resume.headline}` : '',
    resume.contact.phone ? `TEL;TYPE=CELL:${resume.contact.phone}` : '',
    resume.contact.email ? `EMAIL;TYPE=INTERNET:${resume.contact.email}` : '',
    resume.contact.location ? `ADR;TYPE=HOME:;;${resume.contact.location};;;;` : '',
    ...getProfileLinks(resume.contact).map(({ href }) => `URL:${href}`),
    resume.contact.availability ? `NOTE:${resume.contact.availability}` : '',
    'END:VCARD',
  ].filter(Boolean)

  const blob = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' })
  triggerBlobDownload(blob, `${sanitizeFileStem(resume.name)}.vcf`)
}

export async function downloadPdfAts(resume: ResumeData): Promise<void> {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const marginX = 42
  const contentWidth = pageWidth - marginX * 2
  const bottomLimit = pageHeight - 40
  let y = 44

  const accent = [31, 61, 114] as const
  const ink = [20, 26, 36] as const
  const muted = [75, 85, 99] as const

  const ensureSpace = (needed: number) => {
    if (y + needed > bottomLimit) {
      doc.addPage()
      y = 44
    }
  }

  const addWrappedText = (
    text: string,
    opts: {
      fontSize?: number
      fontStyle?: 'normal' | 'bold' | 'italic'
      color?: readonly [number, number, number]
      lineHeight?: number
      indent?: number
      align?: 'left' | 'center'
    } = {},
  ) => {
    const fontSize = opts.fontSize ?? 9
    const lineHeight = opts.lineHeight ?? fontSize * 1.38
    const indent = opts.indent ?? 0
    doc.setFont('helvetica', opts.fontStyle ?? 'normal')
    doc.setFontSize(fontSize)
    const c = opts.color ?? ink
    doc.setTextColor(c[0], c[1], c[2])

    const lines: string[] = doc.splitTextToSize(text, contentWidth - indent)
    for (const line of lines) {
      ensureSpace(lineHeight)
      if (opts.align === 'center') {
        doc.text(line, pageWidth / 2, y, { align: 'center' })
      } else {
        doc.text(line, marginX + indent, y)
      }
      y += lineHeight
    }
  }

  const addSectionHeading = (title: string) => {
    ensureSpace(26)
    y += 8
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.5)
    doc.setTextColor(accent[0], accent[1], accent[2])
    doc.text(title.toUpperCase(), marginX, y)
    y += 4
    doc.setDrawColor(accent[0], accent[1], accent[2])
    doc.setLineWidth(0.75)
    doc.line(marginX, y, pageWidth - marginX, y)
    y += 12
  }

  // Masthead
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(accent[0], accent[1], accent[2])
  doc.text(resume.name.toUpperCase(), pageWidth / 2, y, { align: 'center' })
  y += 16

  if (resume.headline) {
    addWrappedText(resume.headline, {
      fontSize: 9.5,
      fontStyle: 'bold',
      color: ink,
      align: 'center',
      lineHeight: 13,
    })
  }

  const contactLine = [
    resume.contact.location,
    resume.contact.phone,
    resume.contact.email,
    ...getProfileLinks(resume.contact).map(({ href }) => href),
  ]
    .filter(Boolean)
    .join(' | ')

  if (contactLine) {
    addWrappedText(contactLine, {
      fontSize: 8.2,
      color: muted,
      align: 'center',
      lineHeight: 11.5,
    })
  }

  if (resume.contact.availability) {
    addWrappedText(resume.contact.availability, {
      fontSize: 8,
      fontStyle: 'bold',
      color: accent,
      align: 'center',
      lineHeight: 11.5,
    })
  }

  y += 4

  if (resume.summary) {
    addSectionHeading('Professional Summary')
    addWrappedText(resume.summary, { fontSize: 8.8, lineHeight: 12.2 })
  }

  if (resume.coreCompetencies.length) {
    addSectionHeading('Core Competencies')
    addWrappedText(resume.coreCompetencies.join(' | '), { fontSize: 8.6, lineHeight: 12 })
  }

  if (resume.technicalSkills.length) {
    addSectionHeading('Technical Skills')
    for (const g of resume.technicalSkills) {
      const fullLine = `${g.category}: ${g.items.join(', ')}`
      const lines: string[] = doc.splitTextToSize(fullLine, contentWidth)
      ensureSpace(lines.length * 11.5 + 2)
      doc.setFontSize(8.4)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(ink[0], ink[1], ink[2])
      const catLabel = `${g.category}: `
      const catWidth = doc.getTextWidth(catLabel)
      const firstLine = lines[0] ?? ''
      if (firstLine.startsWith(catLabel)) {
        doc.text(catLabel, marginX, y)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(muted[0], muted[1], muted[2])
        doc.text(firstLine.slice(catLabel.length), marginX + catWidth, y)
      } else {
        doc.setFont('helvetica', 'normal')
        doc.text(firstLine, marginX, y)
      }
      y += 11.2
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(muted[0], muted[1], muted[2])
      for (let i = 1; i < lines.length; i++) {
        ensureSpace(11.5)
        doc.text(lines[i], marginX, y)
        y += 11.2
      }
      y += 2
    }
  }

  if (resume.domainKnowledge.length || resume.leadership.length) {
    addSectionHeading('Domain Knowledge')
    if (resume.domainKnowledge.length) {
      addWrappedText(resume.domainKnowledge.join(' | '), { fontSize: 8.6, lineHeight: 12 })
    }
    if (resume.leadership.length) {
      y += 2
      addWrappedText(`Leadership: ${resume.leadership.join(', ')}`, {
        fontSize: 8.5,
        color: muted,
        lineHeight: 11.8,
      })
    }
  }

  if (resume.experience.length) {
    addSectionHeading('Professional Experience')
    for (const exp of resume.experience) {
      ensureSpace(34)
      addWrappedText([exp.role, exp.company, exp.location, exp.period].filter(Boolean).join(' | '), {
        fontSize: 8.9,
        fontStyle: 'bold',
        color: ink,
        lineHeight: 12.2,
      })
      for (const bullet of exp.bullets) {
        addWrappedText(`•  ${bullet}`, {
          fontSize: 8.4,
          color: muted,
          indent: 8,
          lineHeight: 11.5,
        })
      }
      y += 4
    }
  }

  if (resume.projects.length) {
    addSectionHeading('Selected Projects')
    for (const proj of resume.projects) {
      ensureSpace(38)
      addWrappedText([proj.name, proj.role].filter(Boolean).join(' | '), {
        fontSize: 8.9,
        fontStyle: 'bold',
        color: ink,
        lineHeight: 12,
      })
      if (proj.description) {
        addWrappedText(proj.description, { fontSize: 8.4, color: muted, lineHeight: 11.4 })
      }
      if (proj.technologies.length) {
        addWrappedText(`Technology: ${proj.technologies.join(', ')}`, {
          fontSize: 8,
          fontStyle: 'italic',
          color: accent,
          lineHeight: 10.8,
        })
      }
      y += 5
    }
  }

  if (resume.education?.length) {
    addSectionHeading('Education')
    for (const edu of resume.education) {
      addWrappedText([edu.degree, edu.institution, edu.period, edu.details].filter(Boolean).join(' | '), {
        fontSize: 8.6,
        lineHeight: 12,
      })
    }
  }

  if (resume.certifications.length || resume.awards.length) {
    addSectionHeading('Certifications & Awards')
    if (resume.certifications.length) {
      addWrappedText(`Certifications: ${resume.certifications.join(' | ')}`, {
        fontSize: 8.5,
        lineHeight: 12,
      })
    }
    if (resume.awards.length) {
      y += 2
      addWrappedText(`Awards: ${resume.awards.join(' | ')}`, {
        fontSize: 8.5,
        lineHeight: 12,
      })
    }
  }

  // Page footers
  const totalPages = doc.getNumberOfPages()
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    doc.setTextColor(120, 126, 138)
    doc.text(`${resume.name} | Resume  —  Page ${p} of ${totalPages}`, pageWidth / 2, pageHeight - 20, {
      align: 'center',
    })
  }

  doc.save(`${sanitizeFileStem(resume.name)}_resume.pdf`)
}

export async function downloadDocx(resume: ResumeData): Promise<void> {
  const {
    AlignmentType,
    BorderStyle,
    Document,
    Packer,
    Paragraph,
    TextRun,
  } = await import('docx')

  const accentHex = '1F3D72'
  const inkHex = '1A202C'
  const mutedHex = '4A5568'

  const sectionHeader = (title: string) =>
    new Paragraph({
      spacing: { before: 220, after: 80 },
      border: {
        bottom: {
          color: accentHex,
          space: 2,
          style: BorderStyle.SINGLE,
          size: 8,
        },
      },
      children: [
        new TextRun({
          text: title.toUpperCase(),
          bold: true,
          size: 20,
          color: accentHex,
          font: 'Calibri',
        }),
      ],
    })

  const children: DocxParagraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: resume.name.toUpperCase(),
          bold: true,
          size: 36,
          color: accentHex,
          font: 'Calibri',
        }),
      ],
    }),
  ]

  if (resume.headline) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 50 },
        children: [
          new TextRun({
            text: resume.headline,
            bold: true,
            size: 20,
            color: inkHex,
            font: 'Calibri',
          }),
        ],
      }),
    )
  }

  const contactLine = [
    resume.contact.location,
    resume.contact.phone,
    resume.contact.email,
    ...getProfileLinks(resume.contact).map(({ href }) => href),
  ]
    .filter(Boolean)
    .join(' | ')

  if (contactLine) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [
          new TextRun({ text: contactLine, size: 17, color: mutedHex, font: 'Calibri' }),
        ],
      }),
    )
  }

  if (resume.contact.availability) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: resume.contact.availability,
            bold: true,
            size: 17,
            color: accentHex,
            font: 'Calibri',
          }),
        ],
      }),
    )
  }

  if (resume.summary) {
    children.push(sectionHeader('Professional Summary'))
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({ text: resume.summary, size: 19, color: inkHex, font: 'Calibri' }),
        ],
      }),
    )
  }

  if (resume.coreCompetencies.length) {
    children.push(sectionHeader('Core Competencies'))
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: resume.coreCompetencies.join(' | '),
            size: 19,
            color: inkHex,
            font: 'Calibri',
          }),
        ],
      }),
    )
  }

  if (resume.technicalSkills.length) {
    children.push(sectionHeader('Technical Skills'))
    for (const group of resume.technicalSkills) {
      children.push(
        new Paragraph({
          spacing: { after: 45 },
          children: [
            new TextRun({
              text: `${group.category}: `,
              bold: true,
              size: 18,
              color: inkHex,
              font: 'Calibri',
            }),
            new TextRun({
              text: group.items.join(', '),
              size: 18,
              color: mutedHex,
              font: 'Calibri',
            }),
          ],
        }),
      )
    }
  }

  if (resume.domainKnowledge.length || resume.leadership.length) {
    children.push(sectionHeader('Domain Knowledge'))
    if (resume.domainKnowledge.length) {
      children.push(
        new Paragraph({
          spacing: { after: 45 },
          children: [
            new TextRun({
              text: resume.domainKnowledge.join(' | '),
              size: 18,
              color: inkHex,
              font: 'Calibri',
            }),
          ],
        }),
      )
    }
    if (resume.leadership.length) {
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({ text: 'Leadership: ', bold: true, size: 18, color: inkHex, font: 'Calibri' }),
            new TextRun({
              text: resume.leadership.join(', '),
              size: 18,
              color: mutedHex,
              font: 'Calibri',
            }),
          ],
        }),
      )
    }
  }

  if (resume.experience.length) {
    children.push(sectionHeader('Professional Experience'))
    for (const exp of resume.experience) {
      children.push(
        new Paragraph({
          spacing: { before: 90, after: 30 },
          children: [
            new TextRun({
              text: [exp.role, exp.company, exp.location, exp.period].filter(Boolean).join(' | '),
              bold: true,
              size: 19,
              color: inkHex,
              font: 'Calibri',
            }),
          ],
        }),
      )
      for (const b of exp.bullets) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 28 },
            children: [
              new TextRun({ text: b, size: 18, color: mutedHex, font: 'Calibri' }),
            ],
          }),
        )
      }
    }
  }

  if (resume.projects.length) {
    children.push(sectionHeader('Selected Projects'))
    for (const proj of resume.projects) {
      children.push(
        new Paragraph({
          spacing: { before: 95, after: 24 },
          children: [
            new TextRun({
              text: [proj.name, proj.role].filter(Boolean).join(' | '),
              bold: true,
              size: 19,
              color: inkHex,
              font: 'Calibri',
            }),
          ],
        }),
      )
      if (proj.description) {
        children.push(
          new Paragraph({
            spacing: { after: 24 },
            children: [
              new TextRun({ text: proj.description, size: 18, color: mutedHex, font: 'Calibri' }),
            ],
          }),
        )
      }
      if (proj.technologies.length) {
        children.push(
          new Paragraph({
            spacing: { after: 48 },
            children: [
              new TextRun({
                text: 'Technology: ',
                bold: true,
                size: 17,
                color: accentHex,
                font: 'Calibri',
              }),
              new TextRun({
                text: proj.technologies.join(', '),
                italics: true,
                size: 17,
                color: accentHex,
                font: 'Calibri',
              }),
            ],
          }),
        )
      }
    }
  }

  if (resume.education?.length) {
    children.push(sectionHeader('Education'))
    for (const edu of resume.education) {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: [edu.degree, edu.institution, edu.period, edu.details].filter(Boolean).join(' | '),
              size: 18,
              color: inkHex,
              font: 'Calibri',
            }),
          ],
        }),
      )
    }
  }

  if (resume.certifications.length || resume.awards.length) {
    children.push(sectionHeader('Certifications & Awards'))
    if (resume.certifications.length) {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: 'Certifications: ',
              bold: true,
              size: 18,
              color: inkHex,
              font: 'Calibri',
            }),
            new TextRun({
              text: resume.certifications.join(' | '),
              size: 18,
              color: mutedHex,
              font: 'Calibri',
            }),
          ],
        }),
      )
    }
    if (resume.awards.length) {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: 'Awards: ',
              bold: true,
              size: 18,
              color: inkHex,
              font: 'Calibri',
            }),
            new TextRun({
              text: resume.awards.join(' | '),
              size: 18,
              color: mutedHex,
              font: 'Calibri',
            }),
          ],
        }),
      )
    }
  }

  const document = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720,
              bottom: 720,
              left: 720,
              right: 720,
            },
          },
        },
        children,
      },
    ],
  })

  const blob = await Packer.toBlob(document)
  triggerBlobDownload(blob, `${sanitizeFileStem(resume.name)}_resume.docx`)
}
