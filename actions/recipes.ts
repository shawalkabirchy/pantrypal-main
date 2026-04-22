"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { generateRecipesWithGroq } from "@/lib/groq";
import { getPreferences } from "@/actions/preferences";
import { ingredientUnits } from "@/lib/validations";

export type RecipeActionResult = {
  success: boolean;
  error?: string;
  message?: string;
};

export type RecipeIngredientInput = {
  name: string;
  quantity: number;
  unit: (typeof ingredientUnits)[number];
  is_from_pantry: boolean;
};

export type RecipeSummary = {
  id: string;
  title: string;
  short_description: string;
  category: string;
  cook_time_minutes: number;
  servings: number;
  created_at: string;
};

export type RecipeDetail = {
  recipe: {
    id: string;
    title: string;
    short_description: string;
    category: string;
    cook_time_minutes: number;
    servings: number;
    calories_per_serving: number;
    protein_per_serving: number;
    carbs_per_serving: number;
    fat_per_serving: number;
    created_at: string;
  };
  ingredients: Array<{
    id: string;
    name: string;
    quantity: number;
    unit: string;
    is_from_pantry: boolean;
  }>;
  steps: Array<{
    id: string;
    step_number: number;
    instruction: string;
    ingredients_used: string;
    time_minutes: number;
  }>;
};

const recipeIngredientsUpdateSchema = z.object({
  recipeId: z.uuid("Invalid recipe id."),
  ingredients: z
    .array(
      z.object({
        name: z
          .string()
          .trim()
          .min(1, "Ingredient name is required.")
          .max(120, "Ingredient name is too long."),
        quantity: z.coerce
          .number()
          .finite("Quantity must be a valid number.")
          .min(0, "Quantity cannot be negative.")
          .max(1000000, "Quantity is too large."),
        unit: z.enum(ingredientUnits),
        is_from_pantry: z.boolean(),
      }),
    )
    .min(1, "At least one ingredient is required."),
});

async function getAuthenticatedUserId() {
  const supabase = await createClient();
  const { data: claimsData, error } = await supabase.auth.getClaims();

  if (error) {
    return { supabase, error: "Could not verify user session." };
  }

  const claims = claimsData?.claims;
  if (!claims || typeof claims.sub !== "string") {
    return { supabase, error: "You must be signed in to continue." };
  }

  return { supabase, userId: claims.sub };
}

export async function generateRecipes(): Promise<RecipeActionResult> {
  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return { success: false, error: auth.error };
  }

  const { data: ingredients, error: ingredientError } = await auth.supabase
    .from("ingredients")
    .select("name, quantity, unit")
    .eq("user_id", auth.userId)
    .order("created_at", { ascending: false });

  if (ingredientError) {
    return { success: false, error: ingredientError.message };
  }

  if (!ingredients || ingredients.length === 0) {
    return {
      success: false,
      error: "Add ingredients before generating recipes.",
    };
  }

  const preferences = await getPreferences();

  let generation;
  try {
    generation = await generateRecipesWithGroq({
      ingredients: ingredients.map((item) => ({
        name: String(item.name),
        quantity: Number(item.quantity),
        unit: String(item.unit),
      })),
      preferences,
    });
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to generate recipes.",
    };
  }

  for (const recipe of generation.payload.recipes) {
    const { data: insertedRecipe, error: recipeError } = await auth.supabase
      .from("recipes")
      .insert({
        user_id: auth.userId,
        title: recipe.title,
        short_description: recipe.short_description,
        category: recipe.category,
        cook_time_minutes: recipe.cook_time_minutes,
        servings: recipe.servings,
        calories_per_serving: recipe.calories_per_serving,
        protein_per_serving: recipe.protein_per_serving,
        carbs_per_serving: recipe.carbs_per_serving,
        fat_per_serving: recipe.fat_per_serving,
        gemini_raw_response: {
          provider: "groq",
          model: "llama-3.1-8b-instant",
          payload: generation.rawResponse,
        },
      })
      .select("id")
      .single();

    if (recipeError || !insertedRecipe) {
      return {
        success: false,
        error: recipeError?.message ?? "Failed to save generated recipe.",
      };
    }

    const ingredientRows = recipe.ingredients.map((ingredient) => ({
      recipe_id: insertedRecipe.id,
      name: ingredient.name,
      quantity: ingredient.quantity,
      unit: ingredient.unit,
      is_from_pantry: ingredient.is_from_pantry,
    }));

    const { error: ingredientInsertError } = await auth.supabase
      .from("recipe_ingredients")
      .insert(ingredientRows);

    if (ingredientInsertError) {
      return { success: false, error: ingredientInsertError.message };
    }

    const stepRows = recipe.steps.map((step, index) => ({
      recipe_id: insertedRecipe.id,
      step_number: step.step_number || index + 1,
      instruction: step.instruction,
      ingredients_used: step.ingredients_used || "",
      time_minutes: step.time_minutes,
    }));

    const { error: stepInsertError } = await auth.supabase.from("recipe_steps").insert(stepRows);

    if (stepInsertError) {
      return { success: false, error: stepInsertError.message };
    }
  }

  revalidatePath("/recipes");

  return {
    success: true,
    message: `Generated ${generation.payload.recipes.length} recipes.`,
  };
}

export async function getRecipes(): Promise<RecipeSummary[]> {
  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return [];
  }

  const { data, error } = await auth.supabase
    .from("recipes")
    .select("id, title, short_description, category, cook_time_minutes, servings, created_at")
    .eq("user_id", auth.userId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data;
}

export async function getRecipeById(id: string): Promise<RecipeDetail | null> {
  if (!id) {
    return null;
  }

  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return null;
  }

  const { data: recipe, error: recipeError } = await auth.supabase
    .from("recipes")
    .select(
      "id, title, short_description, category, cook_time_minutes, servings, calories_per_serving, protein_per_serving, carbs_per_serving, fat_per_serving, created_at",
    )
    .eq("id", id)
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (recipeError || !recipe) {
    return null;
  }

  const [ingredientsResult, stepsResult] = await Promise.all([
    auth.supabase
      .from("recipe_ingredients")
      .select("id, name, quantity, unit, is_from_pantry")
      .eq("recipe_id", id),
    auth.supabase
      .from("recipe_steps")
      .select("id, step_number, instruction, ingredients_used, time_minutes")
      .eq("recipe_id", id)
      .order("step_number", { ascending: true }),
  ]);

  return {
    recipe,
    ingredients: ingredientsResult.data ?? [],
    steps: stepsResult.data ?? [],
  };
}

export async function deleteRecipe(id: string): Promise<RecipeActionResult> {
  if (!id) {
    return { success: false, error: "Recipe id is required." };
  }

  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return { success: false, error: auth.error };
  }

  const { error } = await auth.supabase
    .from("recipes")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.userId);

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  revalidatePath("/recipes");

  return { success: true };
}

export async function updateRecipeIngredients(input: {
  recipeId: string;
  ingredients: RecipeIngredientInput[];
}): Promise<RecipeActionResult> {
  const parsed = recipeIngredientsUpdateSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid ingredient input.",
    };
  }

  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return { success: false, error: auth.error };
  }

  const { data: recipe, error: recipeError } = await auth.supabase
    .from("recipes")
    .select("id")
    .eq("id", parsed.data.recipeId)
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (recipeError || !recipe) {
    return {
      success: false,
      error: recipeError?.message ?? "Recipe not found.",
    };
  }

  const { error: deleteError } = await auth.supabase
    .from("recipe_ingredients")
    .delete()
    .eq("recipe_id", parsed.data.recipeId);

  if (deleteError) {
    return {
      success: false,
      error: deleteError.message,
    };
  }

  const ingredientRows = parsed.data.ingredients.map((ingredient) => ({
    recipe_id: parsed.data.recipeId,
    name: ingredient.name,
    quantity: ingredient.quantity,
    unit: ingredient.unit,
    is_from_pantry: ingredient.is_from_pantry,
  }));

  const { error: insertError } = await auth.supabase.from("recipe_ingredients").insert(ingredientRows);

  if (insertError) {
    return {
      success: false,
      error: insertError.message,
    };
  }

  revalidatePath("/recipes");
  revalidatePath(`/recipe/${parsed.data.recipeId}`);

  return { success: true };
}
