# Web Migration Roadmap and Checklist

## Purpose
- Track what is done, what is in progress, and what is next.
- Keep handoff context clear for any LLM or developer.
- Update this file immediately after each completed task.

## Project Decisions (Locked In)
- [x] Migrate to web-first architecture.
- [x] Start with fresh and empty data.
- [x] Deploy on Cloudflare.
- [x] Remove desktop code and proceed web-only.

## Current Snapshot
- Last updated: 2026-02-21
- Current phase: Phase 4 (Data layer migration)
- Overall status: In progress

## Phase Checklist

### Phase 0: Planning and Tracking
- [x] Confirm migration goals and constraints.
- [x] Choose target platform and deployment provider.
- [x] Create shared roadmap/checklist file for cross-LLM continuity.
- [x] Create a dedicated migration branch.

### Phase 1: Architecture Foundation
- [x] Finalize target stack: Next.js + Supabase + Cloudflare.
- [x] Mark Python/FastAPI backend as legacy path (temporary).
- [x] Add `.env.example` for Supabase and deployment variables.
- [x] Add architecture notes (auth, data flow, storage, roles).

### Phase 2: Supabase Setup
- [x] Create Supabase project.
- [x] Prepare SQL migration script for schema + RLS.
- [x] Create schema for:
  - [x] `profiles`
  - [x] `service_users`
  - [x] `forms`
  - [x] `appointments`
  - [x] `activity_log`
- [x] Add Row Level Security policies.
- [x] Add role model (`staff`, `supervisor`).

### Phase 3: Authentication Migration
- [x] Add Supabase client to frontend.
- [x] Replace custom login with Supabase Auth.
- [x] Add session handling and route protection.
- [x] Wire user profile + role loading.

### Phase 4: Data Layer Migration
- [ ] Replace API calls with Supabase queries:
  - [ ] Dashboard service-user listing.
  - [ ] Form load (by user/month/year).
  - [ ] Form save/update.
  - [ ] Appointments load/save.
- [ ] Remove dependency on local SQLite for web flow.

### Phase 5: Feature Completion (Web)
- [ ] Manage Service Users page.
- [ ] Manage App Users page (supervisor only).
- [ ] Activity Log page (supervisor only).
- [ ] First-login password change equivalent.

### Phase 6: PDF and Files
- [ ] Choose PDF generation strategy for web deployment.
- [ ] Implement PDF generation in web flow.
- [ ] Store generated files in Supabase Storage (if needed).
- [ ] Add user-facing download flow.

### Phase 7: Cloudflare Deployment
- [ ] Add Cloudflare deployment config.
- [ ] Configure environment variables.
- [ ] Configure auth callback and allowed origins.
- [ ] Deploy staging.
- [ ] Run staging validation checklist.
- [ ] Deploy production.

### Phase 8: Cutover and Cleanup
- [ ] Set web app as primary system.
- [ ] Remove any remaining desktop references from docs/config.
- [ ] Disable legacy web backend path if no longer required.
- [ ] Final smoke test on production.

### Phase 9: Hardening and Handover
- [ ] Security review (RLS, auth, role checks).
- [ ] Functional test pass of critical workflows.
- [ ] Create admin runbook and support notes.
- [ ] Create final migration summary.

## Progress Log
- 2026-02-19:
  - Confirmed migration direction with user:
    - Fresh data
    - Cloudflare target
    - Remove desktop code
  - Created this tracking file.
  - Deleted desktop app directory `/KeyWorkerApp` from repository.
  - Created branch `codex/web-migration-phase1`.
  - Added architecture docs and migration scaffolding:
    - `webapp/ARCHITECTURE.md`
    - `webapp/backend/README_LEGACY.md`
    - `webapp/frontend/.env.example`
    - `webapp/supabase/001_initial_schema_and_rls.sql`
    - `webapp/supabase/README.md`
  - Added initial frontend Supabase config scaffold:
    - `webapp/frontend/src/lib/supabase/config.ts`
    - `webapp/frontend/src/lib/supabase/README.md`
  - BLOCKED: Could not install `@supabase/supabase-js` in this environment (`ENOTFOUND registry.npmjs.org`).
    - Next action: run `npm install @supabase/supabase-js` from a network-enabled environment.
  - Step complete: Supabase project created.
  - Step complete: Supabase schema and security SQL executed successfully.
  - Step complete: Supabase Email auth enabled and first user created.
  - Step complete: First user promoted to `supervisor`.
  - Step complete: Frontend `.env.local` created with Supabase public config.
  - Step complete: `@supabase/supabase-js` installed in frontend.
  - Step complete: Authentication migrated to Supabase:
    - Added Supabase client singleton.
    - Replaced legacy login flow with `signInWithPassword`.
    - Added session sync + auth state listener + route protection.
    - Added profile/role loading from `public.profiles`.
  - Fix applied: hydration warning from browser extension (`darkreader`) suppressed in root layout.

## Update Rules (Always Follow)
- After each completed task:
  - Mark checkbox from `[ ]` to `[x]`.
  - Update `Last updated` date.
  - Append a short note in `Progress Log`.
- If scope changes:
  - Add a new checklist item instead of deleting old context.
- If blocked:
  - Add a `BLOCKED:` note in `Progress Log` with reason and next action.

## Handoff Prompt Template
Use this with another LLM:

```text
Read WEB_MIGRATION_CHECKLIST.md first.
Continue from the first unchecked item in the current phase.
When you complete a task, update checkboxes, Last updated, and Progress Log.
Project is web-only. Desktop code has been removed.
```
