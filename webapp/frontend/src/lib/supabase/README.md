# Supabase Frontend Scaffold

This folder contains the initial Supabase frontend configuration scaffold.

## Current files
- `config.ts`: Reads and validates required public environment variables.

## Next implementation step
Install and wire the official client library:

```bash
npm install @supabase/supabase-js
```

Then add:
- Browser client factory (`createClient`)
- Auth session wiring in `AuthContext`
- Query helpers replacing legacy `api.ts` calls
