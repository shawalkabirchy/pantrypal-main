"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { preferencesFormSchema } from "@/lib/validations";

export type MealType = "vegetarian" | "non-vegetarian" | "any";

export type CookingPreferences = {
  preferredCuisines: string[];
  mealType: MealType;
  specialDiets: string[];
  numberOfServings: number;
};

export type PreferencesActionResult = {
  success: boolean;
  error?: string;
};

const defaultPreferences: CookingPreferences = {
  preferredCuisines: [],
  mealType: "any",
  specialDiets: [],
  numberOfServings: 2,
};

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

export async function getPreferences(): Promise<CookingPreferences> {
  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return defaultPreferences;
  }

  const { data, error } = await auth.supabase
    .from("cooking_preferences")
    .select("preferred_cuisines, meal_type, special_diets, number_of_servings")
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (error || !data) {
    return defaultPreferences;
  }

  return {
    preferredCuisines: Array.isArray(data.preferred_cuisines)
      ? data.preferred_cuisines.filter((value): value is string => typeof value === "string")
      : [],
    mealType:
      data.meal_type === "vegetarian" || data.meal_type === "non-vegetarian"
        ? data.meal_type
        : "any",
    specialDiets: Array.isArray(data.special_diets)
      ? data.special_diets.filter((value): value is string => typeof value === "string")
      : [],
    numberOfServings:
      typeof data.number_of_servings === "number" && Number.isFinite(data.number_of_servings)
        ? data.number_of_servings
        : 2,
  };
}

export async function savePreferences(formData: FormData): Promise<PreferencesActionResult> {
  const parsed = preferencesFormSchema.safeParse({
    preferredCuisines: formData
      .getAll("preferredCuisines")
      .map((value) => String(value).trim())
      .filter(Boolean),
    mealType: String(formData.get("mealType") ?? "any").trim(),
    specialDiets: formData
      .getAll("specialDiets")
      .map((value) => String(value).trim())
      .filter(Boolean),
    numberOfServings: String(formData.get("numberOfServings") ?? "2"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid preferences input.",
    };
  }

  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return { success: false, error: auth.error };
  }

  const { error } = await auth.supabase.from("cooking_preferences").upsert(
    {
      user_id: auth.userId,
      preferred_cuisines: parsed.data.preferredCuisines,
      meal_type: parsed.data.mealType,
      special_diets: parsed.data.specialDiets,
      number_of_servings: parsed.data.numberOfServings,
    },
    {
      onConflict: "user_id",
    },
  );

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  revalidatePath("/cooking-preferences");

  return { success: true };
}
