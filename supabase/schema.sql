-- ============================================================================
-- MEIN TRAUM German Language Centre (meintraumbd.com)
-- Production Supabase Schema, Row-Level Security (RLS) & Private PDF Storage
--
-- HOW TO RUN:
-- 1. Open your Supabase Project -> SQL Editor -> New Query
-- 2. Paste this entire file and click "Run"
-- 3. Safe to re-run (uses IF NOT EXISTS / CREATE OR REPLACE / DROP POLICY IF EXISTS)
-- ============================================================================

create extension if not exists "pgcrypto";

-- Sequence for human-friendly student IDs (e.g., MT-1001)
create sequence if not exists public.student_code_seq start with 1001;

-- ============================================================================
-- 1. TABLES
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  phone text not null default '',
  student_code text unique default ('MT-' || nextval('public.student_code_seq')::text),
  requested_level text not null default 'A1',
  role text not null default 'student' check (role in ('student', 'admin')),
  status text not null default 'pending' check (status in ('pending', 'active', 'suspended')),
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.batches (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  level text not null check (level in ('A1', 'A2', 'B1', 'B2', 'C1')),
  batch_type text not null default 'Regular' check (batch_type in ('Regular', 'Private')),
  schedule_label text not null default '',
  instructor_name text not null default 'Herr Ikbal Saki',
  meeting_url text not null default '',
  meeting_passcode text not null default '',
  next_class_day text not null default 'TBA',
  next_class_time text not null default '07:30 PM Asia/Dhaka',
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  batch_id uuid not null references public.batches(id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'completed', 'paused')),
  progress_override integer check (progress_override is null or (progress_override between 0 and 100)),
  enrolled_at timestamptz not null default now(),
  unique (student_id, batch_id)
);

create table if not exists public.routine_sessions (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.batches(id) on delete cascade,
  day_label text not null,
  time_bdt text not null,
  topic text not null,
  status text not null default 'upcoming' check (status in ('upcoming', 'live', 'completed')),
  join_url text not null default '',
  sort_order integer not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.recordings (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.batches(id) on delete cascade,
  title text not null,
  lesson_code text not null default '',
  duration_label text not null default '',
  video_url text not null,
  recorded_on date,
  sort_order integer not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.pdf_notes (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.batches(id) on delete cascade,
  title text not null,
  description text not null default '',
  storage_path text not null default '',
  external_url text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid references public.batches(id) on delete cascade,
  title text not null,
  body text not null,
  category text not null default 'Notice' check (category in ('Notice', 'Academic', 'Exam', 'Schedule')),
  published_at timestamptz not null default now()
);

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  batch_id uuid references public.batches(id) on delete set null,
  week_label text not null,
  title text not null,
  status text not null default 'upcoming' check (status in ('upcoming', 'submitted', 'reviewed')),
  score_label text not null default '',
  instructor_feedback text not null default '',
  due_date date,
  updated_at timestamptz not null default now()
);

create table if not exists public.mock_test_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  test_id text not null,
  mode text not null default 'practice',
  score integer not null default 0,
  total integer not null default 0,
  percent integer not null default 0,
  estimated_level text not null default '',
  section_scores jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Optional private table for full 25-question B1/B2/C1 mock banks
-- Only active enrolled students & admins can query this table via RLS.
create table if not exists public.gated_mock_banks (
  level text primary key check (level in ('b1', 'b2', 'c1')),
  bank_json jsonb not null,
  updated_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_enrollments_student on public.enrollments(student_id);
create index if not exists idx_enrollments_batch on public.enrollments(batch_id);
create index if not exists idx_routine_batch on public.routine_sessions(batch_id, sort_order);
create index if not exists idx_recordings_batch on public.recordings(batch_id, sort_order);
create index if not exists idx_pdfs_batch on public.pdf_notes(batch_id);
create index if not exists idx_announcements_batch on public.announcements(batch_id, published_at desc);
create index if not exists idx_assessments_student on public.assessments(student_id, updated_at desc);
create index if not exists idx_attempts_student on public.mock_test_attempts(student_id, created_at desc);

-- ============================================================================
-- 2. SECURITY HELPER FUNCTIONS (SECURITY DEFINER)
-- ============================================================================

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and status = 'active'
  );
$$;

create or replace function public.is_active_student()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and status = 'active'
  );
$$;

create or replace function public.is_enrolled_in_batch(target_batch_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin() or exists (
    select 1
    from public.enrollments e
    join public.profiles p on p.id = e.student_id
    where e.student_id = auth.uid()
      and e.batch_id = target_batch_id
      and e.status in ('active', 'completed')
      and p.status = 'active'
  );
$$;

create or replace function public.is_enrolled_in_batch_text(target_batch_text text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  parsed_id uuid;
begin
  if public.is_admin() then
    return true;
  end if;
  begin
    parsed_id := target_batch_text::uuid;
  exception when others then
    return false;
  end;
  return public.is_enrolled_in_batch(parsed_id);
end;
$$;

-- Auto-create profile row whenever a user registers via Supabase Auth
-- Automatically promotes meintraumbd@gmail.com to active Admin.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  is_owner boolean;
begin
  is_owner := lower(coalesce(new.email, '')) = 'meintraumbd@gmail.com';
  insert into public.profiles (id, email, full_name, phone, requested_level, role, status)
  values (
    new.id,
    lower(coalesce(new.email, '')),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(new.raw_user_meta_data ->> 'requested_level', 'A1'),
    case when is_owner then 'admin' else 'student' end,
    case when is_owner then 'active' else 'pending' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Keep updated_at fresh on profiles
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated
  before update on public.profiles
  for each row execute procedure public.touch_updated_at();

-- ============================================================================
-- 3. ENABLE ROW-LEVEL SECURITY (RLS) ON ALL TABLES
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.batches enable row level security;
alter table public.enrollments enable row level security;
alter table public.routine_sessions enable row level security;
alter table public.recordings enable row level security;
alter table public.pdf_notes enable row level security;
alter table public.announcements enable row level security;
alter table public.assessments enable row level security;
alter table public.mock_test_attempts enable row level security;
alter table public.gated_mock_banks enable row level security;

-- PROFILES policies
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own_safe" on public.profiles;
create policy "profiles_update_own_safe"
  on public.profiles for update
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = (select p.role from public.profiles p where p.id = auth.uid())
    and status = (select p.status from public.profiles p where p.id = auth.uid())
  );

drop policy if exists "profiles_admin_all" on public.profiles;
create policy "profiles_admin_all"
  on public.profiles for all
  using (public.is_admin())
  with check (public.is_admin());

-- BATCHES policies
drop policy if exists "batches_select_enrolled_or_admin" on public.batches;
create policy "batches_select_enrolled_or_admin"
  on public.batches for select
  using (public.is_enrolled_in_batch(id));

drop policy if exists "batches_admin_all" on public.batches;
create policy "batches_admin_all"
  on public.batches for all
  using (public.is_admin())
  with check (public.is_admin());

-- ENROLLMENTS policies
drop policy if exists "enrollments_select_own_or_admin" on public.enrollments;
create policy "enrollments_select_own_or_admin"
  on public.enrollments for select
  using (student_id = auth.uid() or public.is_admin());

drop policy if exists "enrollments_admin_all" on public.enrollments;
create policy "enrollments_admin_all"
  on public.enrollments for all
  using (public.is_admin())
  with check (public.is_admin());

-- ROUTINE SESSIONS policies
drop policy if exists "routine_select_enrolled_or_admin" on public.routine_sessions;
create policy "routine_select_enrolled_or_admin"
  on public.routine_sessions for select
  using (public.is_enrolled_in_batch(batch_id));

drop policy if exists "routine_admin_all" on public.routine_sessions;
create policy "routine_admin_all"
  on public.routine_sessions for all
  using (public.is_admin())
  with check (public.is_admin());

-- RECORDINGS policies
drop policy if exists "recordings_select_enrolled_or_admin" on public.recordings;
create policy "recordings_select_enrolled_or_admin"
  on public.recordings for select
  using (public.is_enrolled_in_batch(batch_id));

drop policy if exists "recordings_admin_all" on public.recordings;
create policy "recordings_admin_all"
  on public.recordings for all
  using (public.is_admin())
  with check (public.is_admin());

-- PDF NOTES policies
drop policy if exists "pdfs_select_enrolled_or_admin" on public.pdf_notes;
create policy "pdfs_select_enrolled_or_admin"
  on public.pdf_notes for select
  using (public.is_enrolled_in_batch(batch_id));

drop policy if exists "pdfs_admin_all" on public.pdf_notes;
create policy "pdfs_admin_all"
  on public.pdf_notes for all
  using (public.is_admin())
  with check (public.is_admin());

-- ANNOUNCEMENTS policies (batch-specific OR academy-wide if batch_id is null)
drop policy if exists "announcements_select_enrolled_or_global" on public.announcements;
create policy "announcements_select_enrolled_or_global"
  on public.announcements for select
  using (
    public.is_admin()
    or (batch_id is null and public.is_active_student())
    or (batch_id is not null and public.is_enrolled_in_batch(batch_id))
  );

drop policy if exists "announcements_admin_all" on public.announcements;
create policy "announcements_admin_all"
  on public.announcements for all
  using (public.is_admin())
  with check (public.is_admin());

-- ASSESSMENTS policies
drop policy if exists "assessments_select_own_or_admin" on public.assessments;
create policy "assessments_select_own_or_admin"
  on public.assessments for select
  using (student_id = auth.uid() or public.is_admin());

drop policy if exists "assessments_admin_all" on public.assessments;
create policy "assessments_admin_all"
  on public.assessments for all
  using (public.is_admin())
  with check (public.is_admin());

-- MOCK TEST ATTEMPTS policies
drop policy if exists "attempts_select_own_or_admin" on public.mock_test_attempts;
create policy "attempts_select_own_or_admin"
  on public.mock_test_attempts for select
  using (student_id = auth.uid() or public.is_admin());

drop policy if exists "attempts_insert_own" on public.mock_test_attempts;
create policy "attempts_insert_own"
  on public.mock_test_attempts for insert
  with check (student_id = auth.uid());

drop policy if exists "attempts_admin_delete" on public.mock_test_attempts;
create policy "attempts_admin_delete"
  on public.mock_test_attempts for delete
  using (public.is_admin());

-- GATED MOCK BANKS policies (strictly active students & admins)
drop policy if exists "gated_banks_select_active" on public.gated_mock_banks;
create policy "gated_banks_select_active"
  on public.gated_mock_banks for select
  using (public.is_active_student() or public.is_admin());

drop policy if exists "gated_banks_admin_all" on public.gated_mock_banks;
create policy "gated_banks_admin_all"
  on public.gated_mock_banks for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 4. PRIVATE STORAGE BUCKET FOR PROTECTED PDF STUDY NOTES
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'course-pdfs',
  'course-pdfs',
  false,
  20971520, -- 20 MB per PDF
  array['application/pdf']
)
on conflict (id) do nothing;

drop policy if exists "storage_pdfs_read_enrolled" on storage.objects;
create policy "storage_pdfs_read_enrolled"
  on storage.objects for select
  using (
    bucket_id = 'course-pdfs'
    and public.is_enrolled_in_batch_text((storage.foldername(name))[1])
  );

drop policy if exists "storage_pdfs_admin_write" on storage.objects;
create policy "storage_pdfs_admin_write"
  on storage.objects for insert
  with check (bucket_id = 'course-pdfs' and public.is_admin());

drop policy if exists "storage_pdfs_admin_update" on storage.objects;
create policy "storage_pdfs_admin_update"
  on storage.objects for update
  using (bucket_id = 'course-pdfs' and public.is_admin())
  with check (bucket_id = 'course-pdfs' and public.is_admin());

drop policy if exists "storage_pdfs_admin_delete" on storage.objects;
create policy "storage_pdfs_admin_delete"
  on storage.objects for delete
  using (bucket_id = 'course-pdfs' and public.is_admin());

-- ============================================================================
-- 5. STARTER BATCHES (SAFE TO EDIT OR DELETE IN ADMIN DASHBOARD)
-- ============================================================================

insert into public.batches (code, title, level, batch_type, schedule_label, instructor_name, next_class_day, next_class_time, progress_percent)
values
  ('A1-EVN-01', 'A1 — Beginner (Evening Cohort)', 'A1', 'Regular', 'Sat, Mon, Wed • 08:00 PM BDT', 'Herr Ikbal Saki', 'Saturday', '08:00 PM Asia/Dhaka', 15),
  ('A2-EVN-01', 'A2 — Elementary (Evening Cohort)', 'A2', 'Regular', 'Sun, Tue, Thu • 07:30 PM BDT', 'Herr Ikbal Saki', 'Sunday', '07:30 PM Asia/Dhaka', 40),
  ('B1-EVN-01', 'B1 — Intermediate (Evening Cohort)', 'B1', 'Regular', 'Sat, Mon, Wed • 09:30 PM BDT', 'Herr Ikbal Saki', 'Monday', '09:30 PM Asia/Dhaka', 25),
  ('B2-EVN-01', 'B2 — Upper Intermediate (Evening Cohort)', 'B2', 'Regular', 'Sun, Tue, Thu • 09:30 PM BDT', 'Herr Ikbal Saki', 'Tuesday', '09:30 PM Asia/Dhaka', 20)
on conflict (code) do nothing;
