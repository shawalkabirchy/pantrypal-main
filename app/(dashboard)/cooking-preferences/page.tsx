import { getPreferences } from "@/actions/preferences";
import { PreferencesForm } from "@/components/preferences/preferences-form";

export default async function CookingPreferencesPage() {
  const preferences = await getPreferences();

  return (
    <main className="space-y-6">
      <section>
        <h2 className="text-2xl font-semibold tracking-tight">Cooking Preferences 🍳</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Tell PantryPAL what you like, then generate recipes powered by Groq Llama 3.1 8B Instant.
        </p>
      </section>

      <PreferencesForm defaultValues={preferences} />
    </main>
  );
}
