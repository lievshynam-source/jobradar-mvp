# JobRadar Adaptive Search

JobRadar is an adaptive job-search assistant that changes filters based on the kind of job someone is looking for.

A Product Designer, CTO, waitress, and baker should not see the same filters. This MVP detects the job pattern, suggests relevant filters, and shows job cards with simple explanations.

## Demo flow

1. Enter a job and location.
2. Optionally add known companies or places.
3. JobRadar detects the job pattern.
4. Smart filters appear.
5. Skip filters or select preferences.
6. View matching jobs with:
   - why this may fit
   - what to check before applying
   - save / not for me / apply actions

## MVP scope

- Next.js
- TypeScript
- Tailwind CSS
- Local mock data
- Deterministic matching logic
- Supabase Auth
- Supabase Postgres persistence
- No scraping
- No visible score

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Supabase setup

Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

In Supabase, enable Email Auth for magic links. For Google login, enable the Google provider in Supabase Auth and add your Google OAuth client credentials.

Run this SQL in the Supabase SQL editor:

```sql
create table if not exists public.saved_searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_title text not null,
  location text not null,
  known_companies jsonb not null default '[]'::jsonb,
  selected_filters jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone not null default now()
);

create table if not exists public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id text not null,
  job_title text not null,
  company text not null,
  location text not null,
  status text not null check (status in ('saved', 'not_for_me', 'applied')),
  created_at timestamp with time zone not null default now(),
  unique (user_id, job_id)
);

alter table public.saved_searches enable row level security;
alter table public.saved_jobs enable row level security;

create policy "Users can insert their saved searches"
on public.saved_searches
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can read their saved searches"
on public.saved_searches
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can insert their saved jobs"
on public.saved_jobs
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can read their saved jobs"
on public.saved_jobs
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can update their saved jobs"
on public.saved_jobs
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
```
