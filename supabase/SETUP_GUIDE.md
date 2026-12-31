# MEIN TRAUM Student Portal & Admin Panel — 5-Minute Supabase Setup Guide

Your Student Login, Student Portal (`index.html#portal`), Mock Tests cloud sync (`tests.html`), and Private Admin Dashboard (`admin.html`) are powered by **Supabase Free Tier** with strict PostgreSQL **Row-Level Security (RLS)** so enrolled students only see their own batch materials.

---

## Step 1: Create Your Free Supabase Project (2 min)
1. Visit **https://supabase.com/** and click **Start your project** (sign in with GitHub or `meintraumbd@gmail.com`).
2. Click **New Project**:
   - **Name:** `meintraumbd-portal`
   - **Database Password:** Generate a strong password (save it safely—you won't paste it into GitHub)
   - **Region:** **Singapore (`ap-southeast-1`)** or **Mumbai (`ap-south-1`)** *(fastest latency for Bangladesh!)*
3. Wait ~60 seconds for the database to finish provisioning.

---

## Step 2: Run the Security & Database Schema (1 min)
1. In your Supabase dashboard, open **SQL Editor** (left sidebar) → **New Query**.
2. Copy the entire contents of `supabase/schema.sql` from this repository.
3. Paste into the SQL Editor and click **Run** (green button).
4. Confirm you see **`Success. No rows returned`**.

This automatically creates:
- All 10 tables (`profiles`, `batches`, `enrollments`, `routine_sessions`, `recordings`, `pdf_notes`, `announcements`, `assessments`, `mock_test_attempts`, `gated_mock_banks`)
- Strict **Row-Level Security (RLS)** policies on every table
- Private `course-pdfs` storage bucket (20 MB per PDF, signed download links only for enrolled students)
- Auto-Admin trigger: whoever registers with **`meintraumbd@gmail.com`** is automatically granted `role = 'admin'` & `status = 'active'`!

---

## Step 3: Configure Auth URLs (30 sec)
1. In Supabase, go to **Authentication → URL Configuration**:
   - **Site URL:** `https://meintraumbd.com`
   - **Redirect URLs:** Add:
     - `https://meintraumbd.com/**`
     - `https://meintraumbd.com/admin.html`
     - `https://meintraumbd.com/tests.html`
2. *(Recommended for fastest student activation)* Go to **Authentication → Providers → Email**:
   - Keep **Email** enabled.
   - Optional: You can turn **Confirm email** OFF if you want students to activate immediately and wait solely for your Admin Dashboard approval (preventing spam folder issues in Bangladesh), OR keep it ON so students verify their email first. Both work seamlessly!

---

## Step 4: Copy Your 2 Public Keys into `js/supabase-config.js` (30 sec)
1. In Supabase, go to **Project Settings → API** (or **Connect**):
   - Copy **Project URL** (looks like `https://xxxxxxxxxxxx.supabase.co`)
   - Copy **anon / publishable key** (safe public frontend key — **NEVER** copy the `service_role` / secret key!)
2. Open `js/supabase-config.js` and fill in:
   ```js
   SUPABASE_URL: 'https://YOUR-PROJECT-ID.supabase.co',
   SUPABASE_ANON_KEY: 'YOUR-PUBLIC-ANON-KEY',
   ```
3. Commit and push (or send both values here and Antigravity will wire & deploy them for you).

---

## Step 5: Activate Your Admin Account (30 sec)
1. Open **`https://meintraumbd.com/admin.html`** (or click **Login → First-Time Activation** on `meintraumbd.com`).
2. Register using **`meintraumbd@gmail.com`** and choose a strong Admin password.
3. Our database trigger automatically detects `meintraumbd@gmail.com` and promotes your account to **Active Admin**!
4. Sign in at **`https://meintraumbd.com/admin.html`** to:
   - Approve newly registered students & assign them to batches (`A1–C1`)
   - Paste Live Zoom/Meet links & update weekly routines
   - Add Recorded Class links & upload protected PDF notes
   - Grade weekly assessments with written feedback
   - View every student's cloud-saved Mock Test & Placement scores from `tests.html`!
