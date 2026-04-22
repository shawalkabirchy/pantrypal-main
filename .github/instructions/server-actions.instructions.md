---
applyTo: "actions/**/*.ts,src/actions/**/*.ts"
---

# Server Action Rules

1. Start each server action module with `"use server"`.
2. Validate all mutation inputs with Zod before database writes.
3. Use the server Supabase client and validate identity with `supabase.auth.getClaims()`.
4. Scope all reads and writes to the authenticated user identity.
5. Keep database mutations in Server Actions; do not move write logic into client components.
6. After successful mutations, call `revalidatePath()` for affected routes.
7. Use `redirect()` only for explicit navigation outcomes and keep return shapes typed and predictable.
8. Avoid `any`; keep action inputs/outputs explicit and TypeScript-first.
