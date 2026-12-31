# MEIN TRAUM German Language Centre (`meintraumbd.com`)

Responsive static frontend implementing the approved hybrid design system for **MEIN TRAUM German Language Centre**:

- **01 Homepage — Editorial Luxury:** Bengali-led hero (`জার্মান শিখুন ঘরে বসেই`), official circular brand logo, curved gold divider, student + Brandenburg Gate hero visual, trust strip, A1–B2 course preview, 9-step learning system, informational 7-step Germany guidance, `Herr Ikbal Saki` mentorship preview, 5-step admission process, FAQ, and BN/EN toggle.
- **02 Courses — Modern Academic:** A1–B2 CEFR cards, right-side Learning System panel, interactive `A1 → A2 → B1 → B2` progression track, and interactive course syllabi including the 5-module A1 curriculum.
- **03 Student Portal — Digital Academy:** Deep burgundy sidebar (and mobile bottom bar), real Supabase Auth + PostgreSQL RLS backend (`supabase/schema.sql`, `js/portal-auth.js`), active course progress, live Zoom/Meet next-class card, batch-isolated recordings & signed PDF notes, weekly assessments, announcements, and cloud-synced mock test scores.
- **04 German Mock Tests & Practice Hub (`tests.html`, `data/tests/`):** Quick CEFR Placement Test (`A1 → C1`), full free `A1` & `A2` mock exams, `B1–C1` gated previews (auto-synced & unlocked for active enrolled students), Practice Mode (untimed with instant EN + বাংলা explanations) vs. Timed Exam Mode, `de-DE` Web Speech API Listening (`Hören`) with text-script fallback, and Writing (`Schreiben`) Studio with live word count, 5-point self-check rubric, and Band-A model answers.
- **05 Private Admin Dashboard (`admin.html`):** Role-protected academic console (`meintraumbd@gmail.com`) to approve students, assign batches, update live Zoom links & routines, upload private PDFs, grade weekly assessments, post announcements, and inspect student mock exam scores. Setup guide: `supabase/SETUP_GUIDE.md`.

## Production Contact & Hosting

- **Domain:** `https://meintraumbd.com` (configured via `CNAME` and `.nojekyll`)
- **German Mock Tests & Practice Hub (A1–C1):** `https://meintraumbd.com/tests.html`
- **Live Admission Forms (Bilingual EN + BN):**
  - Regular Batch Admission: `https://meintraumbd.com/admission-regular.html`
  - Private Batch Admission (1-on-1 / Custom): `https://meintraumbd.com/admission-private.html`
  - Quick Batch Selector Modal: `https://meintraumbd.com/#admission`
- **Email / Orientation & Admission CRM:** `meintraumbd@gmail.com` (wired to Google Sheets CRM + Gmail notifications)
- **Phone / WhatsApp:** `+880 1990-949332`
- **GitHub Pages:** Deployed from `MeinTraumBD/meintraumbd.com` (`main` branch, `/ (root)`)
