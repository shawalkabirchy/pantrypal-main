"use client";

import { useMemo, useState } from "react";

import { type RecipeSummary } from "@/actions/recipes";
import { RecipeCard } from "@/components/recipes/recipe-card";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const recipeCategories = [
  "All",
  "Main Course",
  "Side Dish",
  "Soup",
  "Dessert",
  "Drink",
  "Snack",
] as const;

type RecipesCatalogProps = {
  recipes: RecipeSummary[];
};

export function RecipesCatalog({ recipes }: RecipesCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<(typeof recipeCategories)[number]>("All");

  const filteredRecipes = useMemo(() => {
    if (activeCategory === "All") {
      return recipes;
    }

    return recipes.filter((recipe) => recipe.category === activeCategory);
  }, [activeCategory, recipes]);

  return (
    <section className="space-y-4">
      <Tabs value={activeCategory} onValueChange={(value) => setActiveCategory(value as (typeof recipeCategories)[number])}>
        <TabsList
          variant="line"
          className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl border border-white/6 bg-white/2 p-1"
        >
          {recipeCategories.map((category) => (
            <TabsTrigger
              key={category}
              value={category}
              className="rounded-lg px-3 py-1.5 text-sm text-white/60 data-active:bg-emerald-500/15 data-active:text-emerald-300"
            >
              {category}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {filteredRecipes.length === 0 ? (
        <Card className="border border-dashed border-white/8 bg-white/2">
          <CardContent className="py-10 text-center">
            <p className="text-sm text-white/55">No recipes in {activeCategory} yet.</p>
            <p className="mt-1 text-xs text-white/35">Try another category or regenerate recipes.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </section>
  );
}
