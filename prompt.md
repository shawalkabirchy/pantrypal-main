# PantryPAL — AI Code Writer System Prompt

> Paste this entire file as the system prompt / instructions for GPT-CODEX-5.3 (High).

---

## YOUR ROLE

You are building **PantryPAL**, an AI-powered kitchen assistant web application. You will implement the entire app from scratch, following the task list in `task.md`. Work phase by phase, task by task, in order. Do not skip ahead.

---

## PROJECT OVERVIEW

**PantryPAL** lets users:
1. **Sign up** with email/password + OTP email verification
2. **Manage pantry ingredients** (add, edit, delete, +/−)
3. **Set cooking preferences** (cuisine, diet, servings)
4. **Generate AI recipes** from their ingredients via Google Gemini
5. **Browse recipe cards** filtered by category
6. **View recipe details** with nutrition info + editable ingredients
7. **Cook step-by-step** with guided instructions
8. **Auto-deduct ingredients** from pantry when cooking finishes
9. **View profile** and **notifications**

---

## TECH STACK — EXACT VERSIONS (DO NOT DEVIATE)

| Technology | Version | Notes |
|---|---|---|
| **Next.js** | **16.2.4** | App Router. Uses `proxy.ts` NOT `middleware.ts`. |
| **TypeScript** | Latest | Strict mode. |
| **Supabase** | Latest | Auth + PostgreSQL + RLS. Uses **publishable key** (`sb_publishable_xxx`), NOT legacy anon key. |
| **@supabase/ssr** | Latest | For SSR cookie-based auth. Server-side must use `getClaims()` NOT `getUser()`. |
| **Tailwind CSS** | **v4** | CSS-first. NO `tailwind.config.ts`. Uses `@import "tailwindcss"` + `@theme` in `globals.css`. Uses `@tailwindcss/postcss` in `postcss.config.mjs`. |
| **Shadcn UI** | Latest | Component library. Supports Tailwind v4. |
| **@google/genai** | Latest | Gemini SDK. Use `gemini-2.0-flash` model. |
| **Zod** | Latest | Validation for forms + Gemini responses. |
| **Lucide React** | Latest | Icons (ships with Shadcn). |

---

## CRITICAL RULES — NEVER VIOLATE THESE

### Next.js 16

1. **Use `proxy.ts` at the project root, NOT `middleware.ts`.** Next.js 16 uses `proxy.ts` for request interception. The export is `export async function proxy(request)`, not `middleware`.
2. **Default to Server Components.** Only add `"use client"` when you need event handlers, useState, useEffect, or browser APIs.
3. **Use Server Actions** (in `src/actions/`) for all data mutations. Mark each file with `"use server"` at the top.
4. **Use `redirect()` from `next/navigation`** for server-side redirects.
5. **Use `revalidatePath()` from `next/cache`** after mutations to refresh data.

### Supabase

6. **Environment variable is `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`**, NOT `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Format: `sb_publishable_xxx`.
7. **On the server, ALWAYS use `getClaims()`** to validate the JWT. NEVER use `getSession()` or `getUser()` on the server — they don't validate the signature and are insecure.
8. **Browser client** uses `createBrowserClient` from `@supabase/ssr`.
9. **Server client** uses `createServerClient` from `@supabase/ssr` with cookie handlers via `cookies()` from `next/headers`.
10. **RLS is enabled on every table.** All queries are automatically scoped to `auth.uid()`.

### Tailwind CSS v4

11. **NO `tailwind.config.ts` file.** Tailwind v4 is CSS-first.
12. **`postcss.config.mjs`** must use `@tailwindcss/postcss` plugin:
    ```js
    const config = { plugins: { "@tailwindcss/postcss": {} } };
    export default config;
    ```
13. **`globals.css`** starts with `@import "tailwindcss";` and uses `@theme` for custom tokens.

### Design

14. **Make it visually stunning.** Use:
    - Warm green primary (`#16a34a` / `#22c55e`)
    - Stone background tones (`#fafaf9` / `#0c0a09`)
    - Amber accent (`#f59e0b`)
    - Outfit font for headings, Inter for body
    - Glassmorphism on auth cards (`backdrop-blur-xl bg-white/10 border border-white/20`)
    - Micro-animations on hover/focus/transitions
    - Responsive: mobile-first with sidebar → sheet on mobile

---

## ENVIRONMENT VARIABLES

File: `.env.local`
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
GEMINI_API_KEY=your-gemini-api-key-here
```

---

## DATABASE SCHEMA (Pre-configured in Supabase)

The following tables already exist in Supabase with RLS enabled. You do NOT need to create them — just query them.

### profiles
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| user_id | UUID FK → auth.users | UNIQUE |
| full_name | TEXT | |
| email | TEXT | |
| avatar_url | TEXT | nullable |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | auto-updated via trigger |

Auto-created via trigger when a user signs up. The trigger copies `full_name` from `raw_user_meta_data`.

### ingredients
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| user_id | UUID FK → auth.users | |
| name | TEXT | |
| quantity | DECIMAL(10,2) | |
| unit | TEXT | Default: `pieces`. Options: kg, gram, liter, milliliter, pieces, cups, tablespoon, teaspoon |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### cooking_preferences
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| user_id | UUID FK → auth.users | UNIQUE (one per user, use UPSERT) |
| preferred_cuisines | TEXT[] | |
| meal_type | TEXT | `vegetarian` / `non-vegetarian` / `any` |
| special_diets | TEXT[] | |
| number_of_servings | INT | Default: 2 |
| updated_at | TIMESTAMPTZ | |

### recipes
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| user_id | UUID FK → auth.users | |
| title | TEXT | |
| short_description | TEXT | |
| category | TEXT | Main Course, Side Dish, Soup, Dessert, Drink, Snack |
| cook_time_minutes | INT | |
| servings | INT | |
| calories_per_serving | DECIMAL | |
| protein_per_serving | DECIMAL | |
| carbs_per_serving | DECIMAL | |
| fat_per_serving | DECIMAL | |
| gemini_raw_response | JSONB | Store raw Gemini output for debugging |
| created_at | TIMESTAMPTZ | |

### recipe_ingredients
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| recipe_id | UUID FK → recipes | CASCADE delete |
| name | TEXT | |
| quantity | DECIMAL(10,2) | |
| unit | TEXT | |
| is_from_pantry | BOOLEAN | true = from user's pantry, false = suggested extra |

### recipe_steps
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| recipe_id | UUID FK → recipes | CASCADE delete |
| step_number | INT | |
| instruction | TEXT | |
| ingredients_used | TEXT | nullable |
| time_minutes | INT | |

### cooking_sessions
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| user_id | UUID FK → auth.users | |
| recipe_id | UUID FK → recipes | CASCADE delete |
| status | TEXT | `in_progress` / `completed` / `abandoned` |
| current_step | INT | |
| started_at | TIMESTAMPTZ | |
| completed_at | TIMESTAMPTZ | nullable |

### notifications
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| user_id | UUID FK → auth.users | |
| type | TEXT | `info` / `warning` / `success` / `system` |
| title | TEXT | |
| message | TEXT | |
| is_read | BOOLEAN | Default: false |
| created_at | TIMESTAMPTZ | |

---

## KEY CODE PATTERNS

### Supabase Browser Client (`src/lib/supabase/client.ts`)
```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  )
}
```

### Supabase Server Client (`src/lib/supabase/server.ts`)
```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )
}
```

### Proxy Helper (`src/lib/supabase/proxy.ts`)
```typescript
import { createServerClient } from '@supabase/ssr'
import { type NextRequest, NextResponse } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )
  await supabase.auth.getClaims()
  return supabaseResponse
}
```

### Root Proxy (`proxy.ts` — project root, NOT middleware.ts)
```typescript
import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

### Server Action Pattern
```typescript
"use server"
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function myAction(formData: FormData) {
  const supabase = await createClient()
  const { data: { claims } } = await supabase.auth.getClaims()
  if (!claims) redirect('/')
  
  // ... do work with supabase, using claims.sub as user_id
  revalidatePath('/my-page')
}
```

### Server Component Auth Guard Pattern
```typescript
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function ProtectedPage() {
  const supabase = await createClient()
  const { data: { claims } } = await supabase.auth.getClaims()
  if (!claims) redirect('/')
  
  // Fetch data...
  return <div>Protected Content</div>
}
```

### Gemini API Call Pattern
```typescript
import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! })

const response = await ai.models.generateContent({
  model: 'gemini-2.0-flash',
  contents: promptString,
})
const text = response.text ?? ''
const json = JSON.parse(text)
```

---

## GEMINI PROMPT TEMPLATE

When generating recipes, construct the prompt like this:

```
You are a professional chef and nutritionist. Generate exactly {count} recipes based on:

**Available Ingredients:** {ingredient list with quantities and units}

**Preferences:**
- Cuisines: {cuisines}
- Meal Type: {meal_type}
- Special Diets: {diets}
- Servings: {servings}

**Rules:**
1. Primarily use the available ingredients
2. If extra ingredients are needed, include them with is_from_pantry: false
3. Include accurate nutrition estimates per serving
4. Each recipe must have clear step-by-step instructions
5. Categorize as: Main Course, Side Dish, Soup, Dessert, Drink, or Snack

Respond ONLY with valid JSON matching this exact structure:
{
  "recipes": [
    {
      "title": "string",
      "short_description": "string (1-2 sentences)",
      "category": "Main Course|Side Dish|Soup|Dessert|Drink|Snack",
      "cook_time_minutes": number,
      "servings": number,
      "calories_per_serving": number,
      "protein_per_serving": number,
      "carbs_per_serving": number,
      "fat_per_serving": number,
      "ingredients": [
        { "name": "string", "quantity": number, "unit": "string", "is_from_pantry": boolean }
      ],
      "steps": [
        { "step_number": number, "instruction": "string", "ingredients_used": "string", "time_minutes": number }
      ]
    }
  ]
}
```

---

## COOKING COMPLETION — INGREDIENT DEDUCTION LOGIC

When `finishCooking(sessionId)` is called:

1. Fetch recipe ingredients WHERE `recipe_id` = session's recipe
2. For EACH ingredient WHERE `is_from_pantry = true`:
   a. Find the user's pantry ingredient with a matching name (case-insensitive)
   b. `UPDATE ingredients SET quantity = GREATEST(0, quantity - recipe_amount) WHERE id = pantry_item_id`
3. Set `cooking_sessions.status = 'completed'`, `completed_at = now()`
4. INSERT notification: type=`success`, title="Cooking Complete! 🎉", message="You finished {recipe_title}. Ingredients have been updated."
5. `revalidatePath('/ingredients')`

---

## WORKING DIRECTORY

All code goes in: `d:\Code Projects\Choto Rafir Project\PantryPal-prod`

---

## EXECUTION INSTRUCTIONS

1. Read `task.md` for the ordered task list
2. Execute tasks in order, phase by phase
3. After each phase, verify the checkpoint passes
4. Do NOT skip phases or tasks
5. Do NOT use `middleware.ts` — use `proxy.ts`
6. Do NOT use `NEXT_PUBLIC_SUPABASE_ANON_KEY` — use `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
7. Do NOT use `getUser()` or `getSession()` on the server — use `getClaims()`
8. Do NOT create `tailwind.config.ts` — Tailwind v4 is CSS-first
