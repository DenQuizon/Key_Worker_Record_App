# Supabase Setup Files

## Files
- `001_initial_schema_and_rls.sql`
  - Creates tables, auth profile trigger, role model, and RLS policies.

## How to apply
1. Open Supabase project SQL Editor.
2. Run `001_initial_schema_and_rls.sql`.
3. Create your first account via Supabase Auth (email/password).
4. Promote that account to supervisor:

```sql
update public.profiles
set role = 'supervisor', first_login = false
where username = 'your_username_here';
```

## Notes
- This migration assumes a fresh, empty project.
- All app tables use RLS.
- `service_role` bypasses RLS and must stay server-side only.
