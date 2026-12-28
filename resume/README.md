# Apna New Resume Yahan Daalein

Jab bhi aapko website pe **naya resume** dikhana ho, sirf ye **3 steps** follow karein:

1. Is `resume/` folder se **purani resume file** hata/delete kar dein.
2. Apni **nayi resume file** yahan paste karein. Supported formats:
   - `.pdf` (text-based PDF — best!)
   - `.docx` (Word document)
   - `.json` (structured backup JSON)
   - `.txt` / `.md` (plain text)
3. Project run karein (`npm run dev` ya `npm run build`).  
   *(Agar `npm run dev` pehle se chal raha hai, to file paste karte hi auto-sync hoke browser reload ho jayega.)*

## Kya hota hai?
- Script (`scripts/syncResume.mjs`) automatically `resume/` folder padh kar:
  - Parsed data **`src/data/activeResume.json`** mein save kar deta hai.
  - Agar file `.pdf` ya `.docx` hai, to uski original copy **`public/current-resume.<ext>`** mein rakh deta hai taaki **Download → Original Uploaded File** exact wahi file download kare.
- Agar is folder mein koi resume file nahi rakhi hai, to website existing **`src/data/activeResume.json`** data dikhati rahegi.
- Is `README.md` file ko delete karne ki zaroorat nahi hai — script ise ignore karta hai.
