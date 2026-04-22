---
applyTo: "app/**/*.tsx,app/**/*.css,components/**/*.tsx,src/app/**/*.tsx,src/components/**/*.tsx,src/app/**/*.css"
---

# UI and UX Rules

1. Prefer Server Components for pages/layouts; add `"use client"` only when interactivity or browser APIs require it.
2. Use Shadcn UI patterns and composition where suitable; preserve accessibility semantics.
3. Keep PantryPAL visual language: warm green and stone palette, clear hierarchy, readable spacing, and strong contrast.
4. Build responsive layouts first for mobile and ensure clean behavior on tablet and desktop.
5. Add meaningful loading, empty, and error states for data-driven surfaces.
6. Keep interaction states visible: hover, active, disabled, and focus-visible styles.
7. Avoid introducing unrelated style-system changes or broad visual refactors unless requested.
