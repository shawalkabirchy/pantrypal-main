# PantryPAL — Task List for AI Code Writer

> **Target AI**: GPT-CODEX-5.3 (High)  
> **Project**: PantryPAL — AI Kitchen Assistant  
> **Stack**: Next.js 16.2.4 (App Router) · Supabase (Auth + PostgreSQL + RLS) · Tailwind CSS v4 · Shadcn UI · Google Gemini · Zod  
> **Working Directory**: `d:\Code Projects\Choto Rafir Project\PantryPal-prod`

---

## CRITICAL RULES — READ BEFORE ANY TASK

1. **Next.js 16 uses `proxy.ts` NOT `middleware.ts`** for session refresh.
2. **Supabase uses `getClaims()` NOT `getUser()` or `getSession()`** on the server — it validates JWT signatures.
3. **Supabase env var is `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`** (format `sb_publishable_xxx`), NOT the legacy `anon` key.
4. **Tailwind CSS v4 is CSS-first** — NO `tailwind.config.ts` file. Config happens via `@theme` in `globals.css`. Uses `@tailwindcss/postcss` plugin in `postcss.config.mjs`.
5. **All DB mutations go through Server Actions** (`src/actions/`) with Zod validation.
6. **RLS is enabled on every table** — always filter by `auth.uid()`.
7. **Use `"use client"` only when necessary** (event handlers, hooks, browser APIs). Default to Server Components.
8. **Design must be stunning** — use warm green/stone palette, Outfit+Inter fonts, glassmorphism, micro-animations, dark mode support.

---

## PHASE 1: Project Scaffolding

### Task 1.1 — Initialize Next.js Project
- [ ] Run: `npx -y create-next-app@latest ./ --typescript --tailwind --eslint --app --src-dir`
- [ ] Verify `postcss.config.mjs` contains `@tailwindcss/postcss` plugin
- [ ] Verify `src/app/globals.css` starts with `@import "tailwindcss"`
- [ ] Verify NO `tailwind.config.ts` exists (delete if auto-created)
- [ ] Verify `tsconfig.json` has `@/*` path alias pointing to `src/*`

### Task 1.2 — Initialize Shadcn UI
- [ ] Run: `npx shadcn@latest init`
- [ ] When prompted: choose New York style, neutral color, CSS variables = yes
- [ ] Run: `npx shadcn@latest add button input label card select tabs dialog table badge separator dropdown-menu avatar sonner radio-group sheet sidebar input-otp field spinner`

### Task 1.3 — Install Dependencies
- [ ] Run: `npm install @supabase/supabase-js @supabase/ssr`
- [ ] Run: `npm install @google/genai`
- [ ] Run: `npm install zod`

### Task 1.4 — Create `.env.local`
Create `d:\Code Projects\Choto Rafir Project\PantryPal-prod\.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
GEMINI_API_KEY=your-gemini-api-key-here
```

### Task 1.5 — Set Up Global Styles (`src/app/globals.css`)
- [ ] Add `@import "tailwindcss";` at top
- [ ] Add `@theme` block with custom CSS variables for the PantryPAL design system:
  - `--color-primary`: Green 600 (`#16a34a`)
  - `--color-primary-foreground`: White
  - `--color-background`: Stone 50 (`#fafaf9`)
  - `--color-card`: White
  - `--color-accent`: Amber 500 (`#f59e0b`)
  - `--color-destructive`: Red 500 (`#ef4444`)
  - `--font-heading`: `Outfit`
  - `--font-body`: `Inter`
- [ ] Import Google Fonts (Outfit, Inter) via `next/font/google` in `layout.tsx`

### Task 1.6 — Set Up Root Layout (`src/app/layout.tsx`)
- [ ] Import and configure `Outfit` and `Inter` from `next/font/google`
- [ ] Set metadata: title = "PantryPAL — Your AI Kitchen Companion", description
- [ ] Apply font variables to `<html>` className
- [ ] Include `<Toaster />` from sonner for toast notifications
- [ ] Set `<html lang="en" suppressHydrationWarning>`

**✅ PHASE 1 CHECKPOINT**: `npm run dev` boots without errors. Homepage shows Next.js default page with custom fonts.

---

## PHASE 2: Supabase Client Setup + Auth Proxy

### Task 2.1 — Browser Client (`src/lib/supabase/client.ts`)
```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  )
}
```

### Task 2.2 — Server Client (`src/lib/supabase/server.ts`)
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
          } catch { /* Called from Server Component — ignore */ }
        },
      },
    }
  )
}
```

### Task 2.3 — Proxy Session Helper (`src/lib/supabase/proxy.ts`)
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

### Task 2.4 — Root Proxy (`proxy.ts` in project root — NOT middleware.ts)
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

### Task 2.5 — Utility Functions (`src/lib/utils.ts`)
- [ ] Export `cn()` function using `clsx` + `tailwind-merge` (Shadcn auto-creates this)
- [ ] Add any date formatting helpers

### Task 2.6 — TypeScript Types (`src/types/index.ts`)
- [ ] Define interfaces for: `Profile`, `Ingredient`, `CookingPreference`, `Recipe`, `RecipeIngredient`, `RecipeStep`, `CookingSession`, `Notification`
- [ ] Match exact DB column names and types from the schema

**✅ PHASE 2 CHECKPOINT**: All files exist. `npm run dev` compiles. No TypeScript errors.

---

## PHASE 3: Authentication Pages

### Task 3.1 — Zod Validation Schemas (`src/lib/validations.ts`)
- [ ] `loginSchema`: email (valid email), password (min 6 chars)
- [ ] `registerSchema`: fullName (min 2), email, password (min 6), confirmPassword — refine to check passwords match
- [ ] `otpSchema`: token (6 digits)

### Task 3.2 — Auth Server Actions (`src/actions/auth.ts`)
- [ ] `signUp(formData)`: validate with registerSchema → `supabase.auth.signUp({ email, password, options: { data: { full_name } } })` → return `{ success, error, email }`
- [ ] `signIn(formData)`: validate with loginSchema → `supabase.auth.signInWithPassword()` → `redirect('/dashboard')`
- [ ] `verifyOtp(formData)`: `supabase.auth.verifyOtp({ email, token, type: 'email' })` → `redirect('/dashboard')`
- [ ] `signOut()`: `supabase.auth.signOut()` → `redirect('/')`
- [ ] Use `createClient` from `@/lib/supabase/server` (the async version)

### Task 3.3 — Login Form Component (`src/components/auth/login-form.tsx`)
- [ ] `"use client"` component
- [ ] Email + Password fields using Shadcn `Input` + `Label`
- [ ] Submit button with loading state (use `useTransition` or `useActionState`)
- [ ] Calls `signIn` server action
- [ ] Shows error via `sonner` toast

### Task 3.4 — Register Form Component (`src/components/auth/register-form.tsx`)
- [ ] `"use client"` component
- [ ] Full Name + Email + Password + Confirm Password fields
- [ ] Submit → calls `signUp` server action
- [ ] On success → `router.push('/verify-otp?email=' + email)`
- [ ] Shows validation errors inline

### Task 3.5 — OTP Form Component (`src/components/auth/otp-form.tsx`)
- [ ] `"use client"` component
- [ ] Uses Shadcn `InputOTP` component (6 digits)
- [ ] Reads email from URL search params
- [ ] Calls `verifyOtp` server action
- [ ] Shows expiry countdown (5 minutes)

### Task 3.6 — Homepage (`src/app/page.tsx`)
- [ ] Full-screen hero with background image (`public/images/hero-bg.jpg` — generate a kitchen-themed image)
- [ ] Centered glassmorphism card with `backdrop-blur-xl bg-white/10 border border-white/20`
- [ ] PantryPAL logo/title at top of card
- [ ] `Tabs` component toggling between Login and Sign Up forms
- [ ] If user is already authenticated (check via `getClaims()`) → redirect to `/dashboard`

### Task 3.7 — OTP Verification Page (`src/app/(auth)/verify-otp/page.tsx`)
- [ ] Centered card with OTP form
- [ ] Title: "Check your email"
- [ ] Subtitle: "We sent a 6-digit code to {email}"
- [ ] Resend link (calls signUp again)

### Task 3.8 — Auth Confirm Route (`src/app/(auth)/auth/confirm/route.ts`)
- [ ] Handle email confirmation callback from Supabase
- [ ] Exchange code for session
- [ ] Redirect to `/dashboard`

**✅ PHASE 3 CHECKPOINT**: Can sign up → receive OTP → verify → land on dashboard. Can log in → land on dashboard. Unauthenticated users cannot access `/dashboard`.

---

## PHASE 4: Dashboard Layout

### Task 4.1 — Dashboard Layout (`src/app/(dashboard)/layout.tsx`)
- [ ] Server Component — check auth via `getClaims()`, redirect to `/` if not authenticated
- [ ] Fetch user profile from `profiles` table
- [ ] Render `<AppSidebar>` + main content area
- [ ] Use Shadcn `SidebarProvider` + `SidebarInset`
- [ ] Responsive: sidebar collapses on mobile (sheet/drawer)

### Task 4.2 — Sidebar Component (`src/components/dashboard/app-sidebar.tsx`)
- [ ] `"use client"` component using Shadcn `Sidebar`
- [ ] Navigation items with icons (Lucide): Dashboard, My Ingredients, Cooking Preferences, Notifications, Profile
- [ ] User avatar + name at bottom
- [ ] Logout button → calls `signOut` server action
- [ ] Active route highlighting
- [ ] Notification badge count (fetch unread count)

### Task 4.3 — Dashboard Header (`src/components/dashboard/header.tsx`)
- [ ] Shows current page title
- [ ] Mobile hamburger menu trigger for sidebar
- [ ] User avatar dropdown (Profile, Logout)

### Task 4.4 — Dashboard Home Page (`src/app/(dashboard)/dashboard/page.tsx`)
- [ ] Welcome message: "Welcome back, {name}! 👋"
- [ ] Stats cards: Total Ingredients, Recipes Generated, Cooking Sessions
- [ ] Quick action buttons: "Add Ingredients", "Set Preferences", "View Recipes"
- [ ] Recent activity feed (last 5 notifications)

**✅ PHASE 4 CHECKPOINT**: Dashboard renders with sidebar. All nav links work. Mobile sidebar works. Logout works.

---

## PHASE 5: Ingredients Management

### Task 5.1 — Ingredients Server Actions (`src/actions/ingredients.ts`)
- [ ] `getIngredients()`: SELECT from `ingredients` WHERE `user_id` — ordered by `created_at DESC`
- [ ] `addIngredient(formData)`: validate name/quantity/unit → INSERT
- [ ] `updateIngredient(formData)`: validate → UPDATE WHERE id AND user_id
- [ ] `deleteIngredient(id)`: DELETE WHERE id AND user_id
- [ ] `incrementQuantity(id, amount)`: UPDATE quantity + amount
- [ ] `decrementQuantity(id, amount)`: UPDATE quantity - amount (MIN 0)
- [ ] All actions call `revalidatePath('/ingredients')`

### Task 5.2 — Add Ingredient Form (`src/components/ingredients/add-ingredient-form.tsx`)
- [ ] `"use client"` component
- [ ] Fields: Name (text), Quantity (number), Unit (Select dropdown)
- [ ] Unit options: `kg, gram, liter, milliliter, pieces, cups, tablespoon, teaspoon`
- [ ] Submit → `addIngredient` action → clear form on success → toast

### Task 5.3 — Ingredients Table (`src/components/ingredients/ingredients-table.tsx`)
- [ ] `"use client"` component
- [ ] Shadcn `Table` with columns: Name, Quantity, Unit, Actions
- [ ] Actions per row: +1 button, −1 button, Edit (dialog), Delete (confirm dialog)
- [ ] Empty state: "No ingredients yet. Add your first ingredient above!"
- [ ] Quantity badges: color-coded (green = plenty, amber = low, red = zero)

### Task 5.4 — Edit Ingredient Dialog (`src/components/ingredients/edit-ingredient-dialog.tsx`)
- [ ] Shadcn `Dialog` with pre-filled form
- [ ] Updates via `updateIngredient` action

### Task 5.5 — Ingredients Page (`src/app/(dashboard)/ingredients/page.tsx`)
- [ ] Server Component — fetches ingredients via `getIngredients()`
- [ ] Renders `<AddIngredientForm />` + `<IngredientsTable ingredients={data} />`
- [ ] Page title: "My Ingredients 🥕"

**✅ PHASE 5 CHECKPOINT**: Can add/edit/delete ingredients. +/− buttons work. Table updates in real-time via `revalidatePath`.

---

## PHASE 6: Cooking Preferences + Gemini Integration

### Task 6.1 — Preferences Server Actions (`src/actions/preferences.ts`)
- [ ] `getPreferences()`: SELECT from `cooking_preferences` WHERE user_id
- [ ] `savePreferences(formData)`: UPSERT into `cooking_preferences`

### Task 6.2 — Preferences Form (`src/components/preferences/preferences-form.tsx`)
- [ ] `"use client"` component
- [ ] Cuisine multi-select: Bangladeshi, Indian, Chinese, Italian, Mexican, Thai, Japanese, American, Mediterranean, Korean
- [ ] Meal type: Radio group — Vegetarian / Non-Vegetarian / Any
- [ ] Special diets multi-select: Gluten-Free, Dairy-Free, Nut-Free, Low-Carb, Keto, Halal, Vegan
- [ ] Number of servings: Number input (1-10)
- [ ] "Continue to Recipes" button — saves preferences, then triggers recipe generation, then redirects to `/recipes`

### Task 6.3 — Gemini Integration (`src/lib/gemini.ts`)
- [ ] Define Zod schema for expected Gemini recipe output:
  ```
  { recipes: [{ title, short_description, category, cook_time_minutes, servings,
    calories_per_serving, protein_per_serving, carbs_per_serving, fat_per_serving,
    ingredients: [{ name, quantity, unit, is_from_pantry }],
    steps: [{ step_number, instruction, ingredients_used, time_minutes }] }] }
  ```
- [ ] Build prompt function that takes ingredients[] + preferences and returns a structured prompt
- [ ] Prompt should ask for 4-6 recipes in JSON format
- [ ] Include instruction: "Only use ingredients from the provided list. Suggest additional ingredients marked as is_from_pantry: false if needed."

### Task 6.4 — Gemini API Route (`src/app/api/gemini/route.ts`)
- [ ] POST handler that receives `{ ingredients, preferences }`
- [ ] Uses `@google/genai`: `new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })`
- [ ] Call `ai.models.generateContent({ model: 'gemini-2.0-flash', contents: prompt })`
- [ ] Parse JSON from response → validate with Zod → return
- [ ] Error handling with proper HTTP status codes

### Task 6.5 — Recipe Generation Server Action (`src/actions/recipes.ts`)
- [ ] `generateRecipes()`: fetches user's ingredients + preferences → calls `/api/gemini` → saves to DB (recipes, recipe_ingredients, recipe_steps tables)
- [ ] `getRecipes()`: SELECT recipes with category for current user
- [ ] `getRecipeById(id)`: SELECT recipe + ingredients + steps by ID
- [ ] `deleteRecipe(id)`: DELETE recipe (cascades to ingredients/steps)

### Task 6.6 — Cooking Preferences Page (`src/app/(dashboard)/cooking-preferences/page.tsx`)
- [ ] Server Component — fetches existing preferences
- [ ] Renders `<PreferencesForm defaultValues={preferences} />`
- [ ] Page title: "Cooking Preferences 🍳"

**✅ PHASE 6 CHECKPOINT**: Can set preferences → "Continue to Recipes" generates recipes via Gemini → recipes appear in DB. `/recipes` page shows recipe cards.

---

## PHASE 7: Recipe Browsing + Detail + Cooking Flow

### Task 7.1 — Recipe Card Component (`src/components/recipes/recipe-card.tsx`)
- [ ] Card with title, short_description, category badge, cook time, servings
- [ ] Hover animation (slight lift + shadow)
- [ ] "View Recipe" button → links to `/recipe/{id}`

### Task 7.2 — Recipes Page (`src/app/(dashboard)/recipes/page.tsx`)
- [ ] Server Component — fetches all user recipes
- [ ] Category filter tabs: All, Main Course, Side Dish, Soup, Dessert, Drink, Snack
- [ ] Responsive grid of `<RecipeCard />` components
- [ ] Empty state: "No recipes yet. Set your cooking preferences first!"
- [ ] "Regenerate Recipes" button

### Task 7.3 — Recipe Detail Page (`src/app/(dashboard)/recipe/[id]/page.tsx`)
- [ ] Server Component — fetches recipe + ingredients + steps
- [ ] Header: title, description, cook time, servings
- [ ] Nutrition card: calories, protein, carbs, fat (per serving) — with visual bar/chart
- [ ] Ingredients list with pantry badges (`is_from_pantry` true/false)
- [ ] "Change Ingredients" button → opens dialog
- [ ] "Start Cooking" button → creates cooking session → redirects to `/cooking/{session_id}`

### Task 7.4 — Change Ingredients Modal (`src/components/recipes/change-ingredients-modal.tsx`)
- [ ] `"use client"` Dialog component
- [ ] Lists recipe ingredients with editable quantity fields
- [ ] Can add new ingredients or remove existing ones
- [ ] Save → updates `recipe_ingredients` table

### Task 7.5 — Cooking Session Actions (`src/actions/cooking.ts`)
- [ ] `startCooking(recipeId)`: INSERT into `cooking_sessions` with status `in_progress` → return session_id
- [ ] `updateStep(sessionId, stepNumber)`: UPDATE `current_step`
- [ ] `finishCooking(sessionId)`: 
  1. Get recipe ingredients
  2. For each `is_from_pantry: true` ingredient → find matching pantry item → `UPDATE quantity = MAX(0, quantity - used)`
  3. Set session status = `completed`, `completed_at = now()`
  4. INSERT notification: "🎉 You completed {recipe_title}! Ingredients have been deducted."
  5. `revalidatePath('/ingredients')`
- [ ] `abandonCooking(sessionId)`: Set status = `abandoned` (no deduction)

### Task 7.6 — Step Card Component (`src/components/cooking/step-card.tsx`)
- [ ] Shows step number, instruction text, ingredients used, time estimate
- [ ] Highlighted when active, faded when completed
- [ ] Animated transition between steps

### Task 7.7 — Cooking Page (`src/app/(dashboard)/cooking/[id]/page.tsx`)
- [ ] Fetches session + recipe + steps
- [ ] Progress bar showing current step / total steps
- [ ] Current step card (large, prominent)
- [ ] "Previous" and "Next Step" buttons
- [ ] "Finish Cooking" button on last step → calls `finishCooking` → shows completion screen with confetti/celebration
- [ ] "Abandon Cooking" link (no deduction)

**✅ PHASE 7 CHECKPOINT**: Full recipe flow works: browse → view detail → change ingredients → start cooking → step through → finish → ingredients deducted.

---

## PHASE 8: Profile + Notifications + Polish

### Task 8.1 — Profile Server Actions (`src/actions/profile.ts`)
- [ ] `getProfile()`: SELECT from `profiles` WHERE user_id
- [ ] `updateProfile(formData)`: UPDATE `full_name`, `avatar_url`

### Task 8.2 — Profile Page (`src/app/(dashboard)/profile/page.tsx`)
- [ ] Avatar display (with upload placeholder)
- [ ] Editable: Full Name
- [ ] Read-only: Email
- [ ] "Save Changes" button
- [ ] Account info: member since date

### Task 8.3 — Notifications Server Actions (`src/actions/notifications.ts`)
- [ ] `getNotifications()`: SELECT from `notifications` ORDER BY `created_at DESC`
- [ ] `markAsRead(id)`: UPDATE `is_read = true`
- [ ] `markAllAsRead()`: UPDATE all user's notifications
- [ ] `getUnreadCount()`: SELECT COUNT WHERE `is_read = false`

### Task 8.4 — Notifications Page (`src/app/(dashboard)/notifications/page.tsx`)
- [ ] List of notification cards with icon by type, title, message, time ago
- [ ] Unread indicators (dot or bold)
- [ ] "Mark all as read" button
- [ ] Click to mark individual as read
- [ ] Empty state: "All caught up! No notifications."

### Task 8.5 — Responsive Design Polish
- [ ] Sidebar → bottom nav or sheet on mobile (`< 768px`)
- [ ] Ingredients table → card list on mobile
- [ ] Recipe grid: 3 cols desktop → 2 cols tablet → 1 col mobile
- [ ] Cooking page: full-width step cards on mobile
- [ ] All forms stack vertically on mobile

### Task 8.6 — Final Polish
- [ ] Loading states: Skeleton components for all data-fetching pages
- [ ] Error boundaries with friendly messages
- [ ] Smooth page transitions (Tailwind `transition-all`)
- [ ] Hover effects on all interactive elements
- [ ] Focus-visible styles for accessibility
- [ ] Dark mode support via CSS variables
- [ ] SEO meta tags on all pages
- [ ] Favicon with PantryPAL branding

**✅ PHASE 8 CHECKPOINT**: All features complete. App is responsive, polished, and production-ready.

---

## FILE TREE (Complete)

```
pantrypal-prod/
├── .env.local
├── postcss.config.mjs
├── next.config.ts
├── package.json
├── tsconfig.json
├── proxy.ts                            ← NOT middleware.ts
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── page.tsx                    ← Homepage (Login/Register)
│   │   ├── (auth)/
│   │   │   ├── verify-otp/page.tsx
│   │   │   └── auth/confirm/route.ts
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── ingredients/page.tsx
│   │   │   ├── cooking-preferences/page.tsx
│   │   │   ├── recipes/page.tsx
│   │   │   ├── recipe/[id]/page.tsx
│   │   │   ├── cooking/[id]/page.tsx
│   │   │   ├── notifications/page.tsx
│   │   │   └── profile/page.tsx
│   │   └── api/gemini/route.ts
│   ├── components/
│   │   ├── ui/                         ← Shadcn (auto-generated)
│   │   ├── auth/
│   │   │   ├── login-form.tsx
│   │   │   ├── register-form.tsx
│   │   │   └── otp-form.tsx
│   │   ├── dashboard/
│   │   │   ├── app-sidebar.tsx
│   │   │   └── header.tsx
│   │   ├── ingredients/
│   │   │   ├── add-ingredient-form.tsx
│   │   │   ├── ingredients-table.tsx
│   │   │   └── edit-ingredient-dialog.tsx
│   │   ├── preferences/
│   │   │   └── preferences-form.tsx
│   │   ├── recipes/
│   │   │   ├── recipe-card.tsx
│   │   │   └── change-ingredients-modal.tsx
│   │   └── cooking/
│   │       └── step-card.tsx
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts
│   │   │   ├── server.ts
│   │   │   └── proxy.ts
│   │   ├── gemini.ts
│   │   ├── validations.ts
│   │   └── utils.ts
│   ├── actions/
│   │   ├── auth.ts
│   │   ├── ingredients.ts
│   │   ├── preferences.ts
│   │   ├── recipes.ts
│   │   ├── cooking.ts
│   │   ├── profile.ts
│   │   └── notifications.ts
│   └── types/index.ts
└── public/images/hero-bg.jpg
```
