# Web-Only Architecture (Target State)

## Goal
Move the project to a fully online workflow so no desktop installation is required.

## Runtime Stack
- Frontend: Next.js (`webapp/frontend`)
- Data/Auth/Storage: Supabase
- Deployment: Cloudflare

## Data Flow
1. User signs in through Supabase Auth.
2. Frontend reads/writes records in Supabase tables with Row Level Security.
3. Supervisor-only pages/actions are enforced by role policies.
4. Generated artifacts (for example PDF files) can be stored in Supabase Storage.

## Role Model
- `staff`
  - Can complete and update service-user monthly records.
- `supervisor`
  - Can perform supervisor actions (app-user management and activity-log viewing).

## Legacy Path Status
- `webapp/backend` is now a temporary legacy path from the prior FastAPI approach.
- New work should target Supabase directly from the web app unless a server-side endpoint is explicitly required.

## Security Baseline
- Use RLS on all application tables.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to browser code.
- Keep public client code limited to:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
