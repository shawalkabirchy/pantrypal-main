<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# PantryPAL Agent Operating Guide

Last updated: 2026-04-22

This file defines primary instructions for AI coding agents in this repository.
It is intentionally practical and execution-focused.

## Instruction Sources and Priority

1. Follow system and tool safety constraints first.
2. Follow this `AGENTS.md` as the primary repository agent guide.
3. Also apply `.github/copilot-instructions.md` as repository-wide Copilot context.
4. Use task documents (`task.md`, `plan.md.resolved`, `implementation_plan.md.resolved`) for feature scope and sequencing.

## Project Context

- Product: PantryPAL, an AI kitchen assistant.
- Stack target: Next.js 16.2.4, React 19, Tailwind CSS v4, Supabase SSR/auth, Gemini, Zod, Shadcn UI.
- Current repo state: base Next.js app with `app/` directory and core config files.

## Working Rules for Agents

1. Use `proxy.ts`, never `middleware.ts`, for session refresh logic.
2. On server auth checks, use `supabase.auth.getClaims()` and avoid `getUser()` or `getSession()`.
3. Use `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, not legacy anon key naming.
4. Treat Tailwind v4 as CSS-first: do not add `tailwind.config.ts` unless explicitly required by a new official migration path.
5. Prefer Server Components; use client components only when interactivity requires it.
6. Route all DB mutations through Server Actions with Zod validation.
7. Respect RLS boundaries and always scope user data to authenticated identity.
8. Keep UI quality high: warm green/stone palette, strong visual hierarchy, mobile-first responsiveness.

## Command and Runtime Policy

1. Start with `npm install` when dependencies are missing.
2. Use `npm run dev` during agent implementation work.
3. Do not run `npm run build` as part of normal interactive editing loops unless specifically requested.
4. Run `npm run lint` before finalizing broad edits.
5. If tests exist for changed areas, run them and fix regressions.

## Execution Plan (Repository Baseline to MVP)

### Phase 1 - Foundation

- Verify Next.js 16 + Tailwind v4 baseline.
- Add design tokens and font setup.
- Initialize Shadcn and base UI primitives.
- Exit criteria: app boots in dev with no type or lint blockers.

### Phase 2 - Supabase Core

- Add browser/server/proxy Supabase clients.
- Add root `proxy.ts` matcher and session refresh path.
- Add shared types and utility helpers.
- Exit criteria: authenticated and unauthenticated routing paths compile and guard correctly.

### Phase 3 - Authentication

- Implement validation schemas.
- Add auth Server Actions for sign-up, sign-in, OTP verification, and sign-out.
- Build homepage auth UI and OTP page flow.
- Exit criteria: signup/login/OTP flow reaches protected dashboard route.

### Phase 4 - Dashboard Shell

- Implement protected dashboard layout and sidebar navigation.
- Add dashboard landing page with key summary cards.
- Exit criteria: all sidebar routes resolve and auth guard works.

### Phase 5 - Ingredients

- Implement ingredients Server Actions and UI (add/edit/delete/increment/decrement).
- Build responsive table/list behaviors.
- Exit criteria: full pantry CRUD works with revalidation.

### Phase 6 - Preferences and AI Generation

- Add preferences actions and form.
- Implement Gemini prompt builder, API route, and recipe generation pipeline.
- Exit criteria: preferences can generate and persist recipes.

### Phase 7 - Recipe to Cooking Flow

- Build recipes list/detail pages and ingredient adjustment modal.
- Add cooking session flow and completion deduction logic.
- Exit criteria: complete flow from recipe view to finished cooking updates inventory.

### Phase 8 - Profile, Notifications, and Polish

- Add profile editing and notification UX.
- Finish responsive polish, loading states, and accessibility details.
- Exit criteria: end-to-end MVP experience is stable and production-ready.

## Definition of Done for Any Agent Change

1. Requirements satisfied without violating the rules above.
2. Affected routes/components compile and run in dev.
3. Lint or type issues introduced by the change are resolved.
4. UX is responsive and keyboard-accessible for modified UI.
5. Any non-obvious decisions are documented briefly in code or PR notes.

## Agent Output Expectations

1. Keep edits scoped and avoid unrelated refactors.
2. Explain what changed, why, and what was validated.
3. If blocked by missing credentials or external dependencies, report exact blocker and nearest unblocked next step.
