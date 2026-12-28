# Atul Mangla | Interactive Resume

A recruiter-focused, single-purpose interactive resume built with **React 19**, **TypeScript**, **Vite 8**, and **Tailwind CSS v4**.

When opened, visitors immediately see only your resume—with clean sections, multi-theme support, recruiter tools, multi-format downloads, and an integrated upload manager so you can update your resume anytime.

## Features

- **4 Built-in Themes** (persisted across reloads):
  - **Executive** (Clean slate & navy)
  - **Midnight** (Obsidian dark mode)
  - **Emerald** (Crisp forest & teal)
  - **Classic** (Warm editorial paper with serif headings)
- **3 Viewing Modes**:
  - **Modern** — Interactive resume with section jump links, KPI snapshot, skill search & click-to-highlight cross-referencing across experience and projects, collapsible experience cards, and balanced project cards.
  - **ATS Paper** — Classic A4 paper preview mirroring traditional recruiter-friendly PDF layout.
  - **Brief** — 60-second recruiter screening card with one-click copyable candidate pitch and quick actions.
- **Upload & Update Resume Anytime**:
  - Upload a **`.pdf`**, **`.docx`**, **`.json`**, **`.txt`**, or **`.md`** resume right in the browser.
  - Smart section parser extracts contact details, summary, core competencies, technical skills, domain knowledge, leadership, experience, projects, education, certifications, and awards with a live editable preview before publishing.
  - Stores the exact uploaded file locally in **IndexedDB** so recruiters downloading *Original Uploaded File* get the exact latest file.
  - Includes **Quick Edit** (Form or raw JSON) and **Saved Versions** history with one-click restore to default.
- **Multi-Format Downloads**:
  - Original Uploaded File (when available)
  - Full Resume (`.pdf`) — selectable vector PDF generated via `jsPDF`
  - Word Document (`.docx`) — editable Word file generated via `docx`
  - Print / Save as PDF — clean A4 `@media print` layout
  - ATS Plain Text (`.txt`)
  - Markdown (`.md`)
  - Structured Backup (`.json`)
  - Contact Card (`.vcf`)
- **Recruiter Tools**:
  - **JD Matcher** — Paste any job description (or pick a preset role) to compute keyword match %, inspect matched vs. missing skills, highlight matched terms live across the resume, and copy a recruiter pitch summary.
  - **One-click Copy** for email, phone, and candidate pitch with toast confirmation.
  - **Auto-calculated Experience & Role Tenure** from date ranges.

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Updating Your Resume (Simple Folder Drop)

The current profile is maintained in `resume/atul-mangla.json`. Edit that file to update the site while keeping the structured experience, projects, and skills.

**Download Original** serves the file in `resume/originals/` named by `originalFileName` in the JSON profile. When replacing the PDF, update that field if the filename changes.

1. Open the **`resume/`** folder in the project root.
2. Delete the old resume file (if any).
3. Paste your new resume file (`.pdf`, `.docx`, `.json`, `.txt`, or `.md`).
4. Run `npm run dev` (or `npm run build`) — `scripts/syncResume.mjs` automatically parses the file into `src/data/activeResume.json` and copies original `.pdf`/`.docx` files to `public/current-resume.<ext>` for direct downloads.

> Note: The **JD Match** and **Upload** UI features are currently commented out in `TopToolbar.tsx` and `App.tsx` and can be uncommented anytime.
