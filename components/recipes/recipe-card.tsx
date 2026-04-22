import Link from "next/link";
import { Clock3, UtensilsCrossed } from "lucide-react";

import { type RecipeSummary } from "@/actions/recipes";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type RecipeCardProps = {
  recipe: RecipeSummary;
};

export function RecipeCard({ recipe }: RecipeCardProps) {
  return (
    <Card className="group h-full border-white/6 bg-white/3 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/30 hover:shadow-lg hover:shadow-emerald-900/20">
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
            {recipe.category}
          </span>
          <span className="text-xs text-white/50">{recipe.servings} servings</span>
        </div>
        <CardTitle className="text-xl leading-tight text-white">{recipe.title}</CardTitle>
        <CardDescription className="line-clamp-2 text-white/55">{recipe.short_description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-3 text-xs text-white/45">
          <div className="inline-flex items-center gap-1.5">
            <Clock3 className="size-3.5" />
            <span>{recipe.cook_time_minutes} mins</span>
          </div>
          <div className="inline-flex items-center gap-1.5">
            <UtensilsCrossed className="size-3.5" />
            <span>{new Date(recipe.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        <Link
          href={`/recipe/${recipe.id}`}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "w-full justify-center border-white/10 bg-transparent text-white/85 hover:bg-white/8 hover:text-white",
          )}
        >
          View Recipe
        </Link>
      </CardContent>
    </Card>
  );
}
