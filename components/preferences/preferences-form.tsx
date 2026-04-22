"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { savePreferences, type CookingPreferences } from "@/actions/preferences";
import { generateRecipes } from "@/actions/recipes";
import { Button } from "@/components/ui/button";

type PreferencesFormProps = {
  defaultValues: CookingPreferences;
};

const cuisineOptions = [
  "Bangladeshi",
  "Indian",
  "Chinese",
  "Italian",
  "Mexican",
  "Thai",
  "Japanese",
  "American",
  "Mediterranean",
  "Korean",
];

const specialDietOptions = [
  "Gluten-Free",
  "Dairy-Free",
  "Nut-Free",
  "Low-Carb",
  "Keto",
  "Halal",
  "Vegan",
];

export function PreferencesForm({ defaultValues }: PreferencesFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const saveResult = await savePreferences(formData);
      if (!saveResult.success) {
        toast.error(saveResult.error ?? "Could not save preferences.");
        return;
      }

      toast.success("Preferences saved. Generating recipes...");

      const generationResult = await generateRecipes();
      if (!generationResult.success) {
        toast.error(generationResult.error ?? "Could not generate recipes.");
        return;
      }

      toast.success(generationResult.message ?? "Recipes generated successfully.");
      router.push("/recipes");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-border/70 bg-card p-5">
      <section className="space-y-3">
        <h3 className="text-base font-semibold">Preferred Cuisines</h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {cuisineOptions.map((option) => (
            <label key={option} className="flex items-center gap-2 rounded-lg border border-border/70 px-3 py-2 text-sm">
              <input
                type="checkbox"
                name="preferredCuisines"
                value={option}
                defaultChecked={defaultValues.preferredCuisines.includes(option)}
                disabled={isPending}
                className="size-4"
              />
              {option}
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-semibold">Meal Type</h3>
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { value: "vegetarian", label: "Vegetarian" },
            { value: "non-vegetarian", label: "Non-Vegetarian" },
            { value: "any", label: "Any" },
          ].map((item) => (
            <label key={item.value} className="flex items-center gap-2 rounded-lg border border-border/70 px-3 py-2 text-sm">
              <input
                type="radio"
                name="mealType"
                value={item.value}
                defaultChecked={defaultValues.mealType === item.value}
                disabled={isPending}
                className="size-4"
              />
              {item.label}
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-semibold">Special Diets</h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {specialDietOptions.map((option) => (
            <label key={option} className="flex items-center gap-2 rounded-lg border border-border/70 px-3 py-2 text-sm">
              <input
                type="checkbox"
                name="specialDiets"
                value={option}
                defaultChecked={defaultValues.specialDiets.includes(option)}
                disabled={isPending}
                className="size-4"
              />
              {option}
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <label htmlFor="numberOfServings" className="text-sm font-medium">
          Number of Servings
        </label>
        <input
          id="numberOfServings"
          name="numberOfServings"
          type="number"
          min={1}
          max={10}
          defaultValue={defaultValues.numberOfServings}
          disabled={isPending}
          className="h-9 w-28 rounded-lg border border-input bg-background px-3 text-sm outline-none ring-offset-background focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </section>

      <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
        {isPending ? "Saving and generating..." : "Continue to Recipes"}
      </Button>
    </form>
  );
}
