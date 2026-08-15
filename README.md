# Key Worker Records

Web rebuild of the Alyson House Key Worker Records paper form, for 9 service users with staff and supervisor roles. Replaces the previous Python/CustomTkinter desktop app.

## Tech stack

- Next.js 16 (App Router, Turbopack) + TypeScript + Tailwind CSS + shadcn/ui
- Supabase (Postgres, Auth) — project "Key Worker Records" (ref `cbsnytujraxjbdlmssei`, region eu-west-2)
- Vercel (hosting, free tier)
- `@react-pdf/renderer` for on-demand PDF export

## Local development

```bash
npm install
cp .env.example .env.local   # fill in Supabase project URL, anon key, and service role key
npm run dev
```

`SUPABASE_SERVICE_ROLE_KEY` is only needed for the "Manage App Users" admin-create-user flow (`/api/admin/users`). Get it from the Supabase dashboard: **Key Worker Records project → Project Settings → API → service_role key**. It is server-only and must never be exposed to the browser.

## Carry-forward logic

This is the core feature of the rebuild: eliminating repetitive monthly data entry while keeping genuinely-monthly fields fresh.

**Support plan checklist (carries forward):** the six CareDocs review fields on `monthly_forms` — Contacts, Care Plan, Medication, Body Map, Charts, Health Action Plan — default to `Yes` ("still current") on a service user's very first form. Every month after that, when a key worker opens a period that doesn't have a form yet, [`getOrCreateMonthlyForm`](src/lib/forms.ts) looks up that service user's most recent prior form and copies only those six fields forward as an editable default. A key worker only has to touch one of them if something has actually changed. Every other field on the form starts blank — nothing else is copied forward.

**Appointments (carry forward automatically, with no duplication):** appointments live in their own table keyed by `service_user_id`, not by month. They are simply not tied to a specific month's form at all, so the same appointment list is visible and editable every month without ever being re-entered or duplicated. Appointment *types* (Dentist, Optician, GP LD / Meds Review, Flu Jab, plus any custom type a key worker types in) are a separate global, shared list — adding a new type once makes it available in the dropdown for every service user going forward.

**Due-date warnings:** [`getAppointmentUrgency`](src/lib/appointments.ts) flags any appointment whose "Next Due" date has passed as overdue (red), or is within 14 days as due-soon (amber), shown both on the dashboard and inline on the appointments table.

**Everything else is fresh every month by design:** weight, blood pressure, nails/hair, MAR sheet check, cash box, shopping, family communication, goals, and the wellbeing/mood section never carry forward — they reflect that specific month's session and are always entered from blank.

## Roles

- **Staff:** can view/create service users, complete monthly forms, manage appointments, export PDFs.
- **Supervisor:** all of the above, plus creating new app user accounts, promoting/demoting roles, and viewing the activity log.
- First login forces a password change before the rest of the app is reachable.
- Every form save, appointment change, service user creation, and app user action writes a row to the activity log for supervisor audit.

## PDF export

Available on demand via an "Export PDF" button on each monthly form — never generated automatically. Replicates the three-page paper form layout section-by-section, including the appointments table, all Yes/No checklist items, and the wellbeing/mood responses.

## Deployment

Not yet deployed. Plan: connect this repository to Vercel (free/Hobby tier), set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` as Vercel environment variables, then deploy. A GitHub Actions workflow (`.github/workflows/keepalive.yml`) pings Supabase every 4 days to prevent the free-tier project from auto-pausing after 7 days of inactivity — requires the `SUPABASE_KEEPALIVE_URL` and `SUPABASE_ANON_KEY` repo secrets to be set once in GitHub repo settings.

## Free-tier capacity

At 9 service users with roughly 12 monthly forms/year each plus a handful of staff/supervisor accounts, this app uses a negligible fraction of Supabase's free tier (500MB database, 50,000 monthly active users, 1GB file storage) and Vercel's free/Hobby tier — realistically low-single-digit megabytes of data per year and a handful of authenticated users, both multiple orders of magnitude below the free-tier limits.

## Security notes

- Row Level Security is enabled on every table. Only supervisors can read the activity log or manage other app users' profiles.
- `SUPABASE_SERVICE_ROLE_KEY` is used only inside the server-side `/api/admin/users` route, which independently re-checks the caller is an authenticated supervisor before using it — it is never sent to the browser.
- `get_my_role()` / `is_supervisor()` are intentionally callable by any authenticated user (the RLS policies and the app both call them) — they only ever read the caller's own profile row via `auth.uid()`, so this does not expose other users' data.
