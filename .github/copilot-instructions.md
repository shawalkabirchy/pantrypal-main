# PantryPAL Repository Custom Instructions for Copilot

Apply these instructions to all work in this repository.

1. Use Next.js 16 App Router patterns and prefer Server Components by default.
2. Use `proxy.ts` for request interception and session refresh; do not introduce `middleware.ts` for this purpose.
3. For server-side Supabase auth checks, use `getClaims()` and avoid `getUser()` and `getSession()`.
4. Use `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as the public key environment variable.
5. Keep Tailwind CSS v4 CSS-first conventions and avoid adding `tailwind.config.ts` unless explicitly required.
6. Route all database mutations through Server Actions and validate inputs with Zod.
7. Keep all user data access scoped to the authenticated user and compatible with Supabase RLS.
8. Prefer small, focused changes instead of broad refactors.
9. Preserve existing file structure and naming unless a task explicitly requests structural changes.
10. Use TypeScript-first implementations and keep types explicit for server action inputs/outputs.
11. Build UI using Shadcn UI patterns where suitable and keep components responsive on mobile and desktop.
12. Maintain a warm, clean PantryPAL visual style with accessible contrast and clear interaction states.
13. Add loading, error, and empty states for new data-driven screens.
14. Run linting for modified areas and resolve issues introduced by changes.
15. When uncertain about framework behavior, check the latest official docs before implementing.
