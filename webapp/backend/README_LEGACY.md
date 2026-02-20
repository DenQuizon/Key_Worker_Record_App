# Legacy Backend Notice

This backend was used for the earlier FastAPI + SQLite web flow.

## Status
- Legacy path (temporary)
- The active migration target is:
  - Next.js frontend + Supabase + Cloudflare

## Guidance
- Do not build new features here unless explicitly required.
- Prefer implementing new data/auth logic in Supabase-backed web flow.
