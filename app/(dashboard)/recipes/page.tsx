import Link from "next/link";

import { getRecipes } from "@/actions/recipes";
import { RecipesCatalog } from "@/components/recipes/recipes-catalog";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default async function RecipesPage() {
  const recipes = await getRecipes();

  return (
    <main className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Your Recipes</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            AI-generated recipes based on your pantry and cooking preferences.
          </p>
        </div>
        <Link
          href="/cooking-preferences"
          className={cn(buttonVariants({ variant: "outline" }), "h-9")}
        >
          Regenerate Recipes
        </Link>
      </section>

      {recipes.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No recipes yet</CardTitle>
            <CardDescription>
              No recipes yet. Set your cooking preferences first!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/cooking-preferences" className={cn(buttonVariants({ variant: "default" }))}>
              Go to Cooking Preferences
            </Link>
          </CardContent>
        </Card>
      ) : (
        <RecipesCatalog recipes={recipes} />
      )}
    </main>
  );
}
