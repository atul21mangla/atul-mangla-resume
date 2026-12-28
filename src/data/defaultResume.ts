import activeResumeData from './activeResume.json'
import type { ResumeData, ThemeMeta } from '../types/resume'

export const THEMES: ThemeMeta[] = [
  {
    id: 'executive',
    name: 'Executive',
    tagline: 'Clean slate & navy',
    swatchBg: '#f4f6fa',
    swatchAccent: '#1d4ed8',
    swatchInk: '#0f172a',
    isDark: false,
  },
  {
    id: 'midnight',
    name: 'Midnight',
    tagline: 'Obsidian dark mode',
    swatchBg: '#0b1120',
    swatchAccent: '#38bdf8',
    swatchInk: '#e2e8f0',
    isDark: true,
  },
  {
    id: 'emerald',
    name: 'Emerald',
    tagline: 'Crisp forest & teal',
    swatchBg: '#f4f8f6',
    swatchAccent: '#0f766e',
    swatchInk: '#102a25',
    isDark: false,
  },
  {
    id: 'classic',
    name: 'Classic',
    tagline: 'Warm editorial paper',
    swatchBg: '#faf7f2',
    swatchAccent: '#8c3b2b',
    swatchInk: '#1f1b18',
    isDark: false,
  },
]

// Loaded automatically from /src/data/activeResume.json
// To update: drop your new resume in the /resume folder (remove the old one) and run `npm run dev` or `npm run build`.
export const DEFAULT_RESUME: ResumeData = activeResumeData as ResumeData
