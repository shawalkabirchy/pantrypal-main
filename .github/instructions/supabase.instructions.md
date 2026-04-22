---
applyTo: "proxy.ts,lib/supabase/**/*.ts,src/lib/supabase/**/*.ts"
---

# Supabase Auth and Client Rules

1. Use @supabase/ssr helpers (`createBrowserClient`, `createServerClient`) for client/server setup.
2. For server-side auth validation, use `supabase.auth.getClaims()`; do not use `getUser()` or `getSession()`.
3. Read public config from `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. Keep session refresh logic in `proxy.ts` and related helper modules, not `middleware.ts`.
5. Ensure cookie handling stays SSR-safe and preserves request/response cookie synchronization.
6. Keep data access scoped to the authenticated user and compatible with RLS assumptions.
7. Avoid broad refactors of auth flows; prefer small, focused changes with explicit error handling.
