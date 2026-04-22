import { notFound } from "next/navigation";

import { getRecipeById } from "@/actions/recipes";
import { ChangeIngredientsModal } from "@/components/recipes/change-ingredients-modal";
import { StartCookingButton } from "@/components/recipes/start-cooking-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type RecipeDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

function formatNutritionWidth(value: number, maxValue: number) {
  if (maxValue <= 0) {
    return 0;
  }

  return Math.max(6, Math.min(100, Math.round((value / maxValue) * 100)));
}

export default async function RecipeDetailPage({ params }: RecipeDetailPageProps) {
  const routeParams = await params;
  const detail = await getRecipeById(routeParams.id);

  if (!detail) {
    notFound();
  }

  const nutrition = [
    { label: "Calories", value: Number(detail.recipe.calories_per_serving), unit: "kcal" },
    { label: "Protein", value: Number(detail.recipe.protein_per_serving), unit: "g" },
    { label: "Carbs", value: Number(detail.recipe.carbs_per_serving), unit: "g" },
    { label: "Fat", value: Number(detail.recipe.fat_per_serving), unit: "g" },
  ];

  const nutritionMax = Math.max(...nutrition.map((item) => item.value), 1);

  return (
    <main className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-white/8 bg-white/3 p-5">
        <div className="space-y-2">
          <span className="inline-flex rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
            {detail.recipe.category}
          </span>
          <h2 className="text-2xl font-semibold tracking-tight text-white">{detail.recipe.title}</h2>
          <p className="max-w-2xl text-sm text-white/60">{detail.recipe.short_description}</p>
          <div className="flex flex-wrap items-center gap-3 text-xs text-white/50">
            <span>{detail.recipe.cook_time_minutes} mins</span>
            <span>{detail.recipe.servings} servings</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ChangeIngredientsModal recipeId={detail.recipe.id} initialIngredients={detail.ingredients} />
          <StartCookingButton recipeId={detail.recipe.id} />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Card className="border-white/8 bg-white/3">
          <CardHeader>
            <CardTitle className="text-white">Nutrition Per Serving</CardTitle>
            <CardDescription className="text-white/45">
              Estimated macro split for this recipe.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {nutrition.map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-white/65">
                  <span>{item.label}</span>
                  <span>
                    {item.value} {item.unit}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-emerald-500 to-emerald-300"
                    style={{ width: `${formatNutritionWidth(item.value, nutritionMax)}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-white/8 bg-white/3">
          <CardHeader>
            <CardTitle className="text-white">Ingredients</CardTitle>
            <CardDescription className="text-white/45">
              Pantry ingredients are highlighted in green.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {detail.ingredients.map((ingredient) => (
              <div
                key={ingredient.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/6 bg-white/2 px-3 py-2"
              >
                <div>
                  <p className="text-sm font-medium text-white/85">{ingredient.name}</p>
                  <p className="text-xs text-white/45">
                    {ingredient.quantity} {ingredient.unit}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    ingredient.is_from_pantry
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {ingredient.is_from_pantry ? "From Pantry" : "Additional"}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <Card className="border-white/8 bg-white/3">
        <CardHeader>
          <CardTitle className="text-white">Cooking Steps</CardTitle>
          <CardDescription className="text-white/45">
            Follow these steps in order when starting your cooking session.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {detail.steps.map((step) => (
            <div key={step.id} className="rounded-xl border border-white/6 bg-white/2 px-3 py-3">
              <div className="mb-1 flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-white/85">Step {step.step_number}</p>
                <p className="text-xs text-white/45">{step.time_minutes} mins</p>
              </div>
              <p className="text-sm text-white/75">{step.instruction}</p>
              {step.ingredients_used ? (
                <p className="mt-1.5 text-xs text-white/50">
                  Ingredients used: {step.ingredients_used}
                </p>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>
    </main>
  );
}
