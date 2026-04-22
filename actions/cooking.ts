"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

export type CookingActionResult = {
  success: boolean;
  error?: string;
  sessionId?: string;
};

export type CookingSessionDetail = {
  session: {
    id: string;
    recipe_id: string;
    status: string;
    current_step: number;
    started_at: string;
    completed_at: string | null;
  };
  recipe: {
    id: string;
    title: string;
    short_description: string;
    category: string;
    cook_time_minutes: number;
    servings: number;
  };
  steps: Array<{
    id: string;
    step_number: number;
    instruction: string;
    ingredients_used: string;
    time_minutes: number;
  }>;
};

const startCookingSchema = z.object({
  recipeId: z.uuid("Invalid recipe id."),
});

const updateStepSchema = z.object({
  sessionId: z.uuid("Invalid cooking session id."),
  stepNumber: z.coerce
    .number()
    .int("Step number must be a whole number.")
    .min(1, "Step number must be at least 1."),
});

const sessionIdSchema = z.uuid("Invalid cooking session id.");

function toNumber(value: unknown, fallback = 0) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

function normalizeName(value: string) {
  return value.trim().toLowerCase();
}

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

export async function startCooking(recipeId: string): Promise<CookingActionResult> {
  const parsed = startCookingSchema.safeParse({ recipeId });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid recipe id.",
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

  const { data: session, error: insertError } = await auth.supabase
    .from("cooking_sessions")
    .insert({
      user_id: auth.userId,
      recipe_id: parsed.data.recipeId,
      status: "in_progress",
      current_step: 1,
    })
    .select("id")
    .single();

  if (insertError || !session) {
    return {
      success: false,
      error: insertError?.message ?? "Could not start cooking session.",
    };
  }

  revalidatePath("/recipes");
  revalidatePath(`/recipe/${parsed.data.recipeId}`);
  revalidatePath(`/cooking/${session.id}`);

  return {
    success: true,
    sessionId: session.id,
  };
}

export async function updateStep(sessionId: string, stepNumber: number): Promise<CookingActionResult> {
  const parsed = updateStepSchema.safeParse({ sessionId, stepNumber });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid step update.",
    };
  }

  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return { success: false, error: auth.error };
  }

  const { error } = await auth.supabase
    .from("cooking_sessions")
    .update({ current_step: parsed.data.stepNumber })
    .eq("id", parsed.data.sessionId)
    .eq("user_id", auth.userId)
    .eq("status", "in_progress");

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  revalidatePath(`/cooking/${parsed.data.sessionId}`);

  return { success: true };
}

export async function finishCooking(sessionId: string): Promise<CookingActionResult> {
  const parsedSessionId = sessionIdSchema.safeParse(sessionId);
  if (!parsedSessionId.success) {
    return {
      success: false,
      error: parsedSessionId.error.issues[0]?.message ?? "Invalid cooking session id.",
    };
  }

  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return { success: false, error: auth.error };
  }

  const { data: session, error: sessionError } = await auth.supabase
    .from("cooking_sessions")
    .select("id, recipe_id, status")
    .eq("id", parsedSessionId.data)
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (sessionError || !session) {
    return {
      success: false,
      error: sessionError?.message ?? "Cooking session not found.",
    };
  }

  if (session.status === "completed") {
    return { success: true };
  }

  const [recipeResult, recipeIngredientsResult, pantryIngredientsResult] = await Promise.all([
    auth.supabase
      .from("recipes")
      .select("id, title")
      .eq("id", session.recipe_id)
      .eq("user_id", auth.userId)
      .maybeSingle(),
    auth.supabase
      .from("recipe_ingredients")
      .select("name, quantity, unit, is_from_pantry")
      .eq("recipe_id", session.recipe_id)
      .eq("is_from_pantry", true),
    auth.supabase
      .from("ingredients")
      .select("id, name, quantity, unit")
      .eq("user_id", auth.userId),
  ]);

  if (recipeResult.error || !recipeResult.data) {
    return {
      success: false,
      error: recipeResult.error?.message ?? "Recipe not found.",
    };
  }

  if (recipeIngredientsResult.error) {
    return {
      success: false,
      error: recipeIngredientsResult.error.message,
    };
  }

  if (pantryIngredientsResult.error) {
    return {
      success: false,
      error: pantryIngredientsResult.error.message,
    };
  }

  const pantryIngredients = pantryIngredientsResult.data ?? [];
  const recipeIngredients = recipeIngredientsResult.data ?? [];

  const deductions = new Map<string, number>();

  for (const usedIngredient of recipeIngredients) {
    const usedName = normalizeName(String(usedIngredient.name ?? ""));
    const usedUnit = normalizeName(String(usedIngredient.unit ?? ""));
    const usedQuantity = toNumber(usedIngredient.quantity, 0);

    if (!usedName || usedQuantity <= 0) {
      continue;
    }

    const strictMatch = pantryIngredients.find(
      (pantryIngredient) =>
        normalizeName(String(pantryIngredient.name ?? "")) === usedName &&
        normalizeName(String(pantryIngredient.unit ?? "")) === usedUnit,
    );

    const looseMatch = strictMatch
      ? strictMatch
      : pantryIngredients.find(
          (pantryIngredient) => normalizeName(String(pantryIngredient.name ?? "")) === usedName,
        );

    if (!looseMatch) {
      continue;
    }

    const currentDeduction = deductions.get(looseMatch.id) ?? 0;
    deductions.set(looseMatch.id, currentDeduction + usedQuantity);
  }

  for (const [ingredientId, deduction] of deductions.entries()) {
    const pantryIngredient = pantryIngredients.find((item) => item.id === ingredientId);

    if (!pantryIngredient) {
      continue;
    }

    const nextQuantity = Math.max(0, toNumber(pantryIngredient.quantity, 0) - deduction);

    const { error: updateIngredientError } = await auth.supabase
      .from("ingredients")
      .update({ quantity: nextQuantity })
      .eq("id", ingredientId)
      .eq("user_id", auth.userId);

    if (updateIngredientError) {
      return {
        success: false,
        error: updateIngredientError.message,
      };
    }
  }

  const { error: completeError } = await auth.supabase
    .from("cooking_sessions")
    .update({ status: "completed", completed_at: new Date().toISOString() })
    .eq("id", parsedSessionId.data)
    .eq("user_id", auth.userId);

  if (completeError) {
    return {
      success: false,
      error: completeError.message,
    };
  }

  await auth.supabase.from("notifications").insert({
    user_id: auth.userId,
    type: "success",
    title: "Cooking complete",
    message: `You completed ${recipeResult.data.title}. Pantry ingredients were deducted.`,
  });

  revalidatePath("/ingredients");
  revalidatePath("/recipes");
  revalidatePath("/notifications");
  revalidatePath(`/cooking/${parsedSessionId.data}`);

  return { success: true };
}

export async function abandonCooking(sessionId: string): Promise<CookingActionResult> {
  const parsedSessionId = sessionIdSchema.safeParse(sessionId);
  if (!parsedSessionId.success) {
    return {
      success: false,
      error: parsedSessionId.error.issues[0]?.message ?? "Invalid cooking session id.",
    };
  }

  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return { success: false, error: auth.error };
  }

  const { error } = await auth.supabase
    .from("cooking_sessions")
    .update({ status: "abandoned", completed_at: new Date().toISOString() })
    .eq("id", parsedSessionId.data)
    .eq("user_id", auth.userId)
    .eq("status", "in_progress");

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  revalidatePath("/recipes");
  revalidatePath(`/cooking/${parsedSessionId.data}`);

  return { success: true };
}

export async function getCookingSessionById(sessionId: string): Promise<CookingSessionDetail | null> {
  const parsedSessionId = sessionIdSchema.safeParse(sessionId);
  if (!parsedSessionId.success) {
    return null;
  }

  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return null;
  }

  const { data: session, error: sessionError } = await auth.supabase
    .from("cooking_sessions")
    .select("id, recipe_id, status, current_step, started_at, completed_at")
    .eq("id", parsedSessionId.data)
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (sessionError || !session) {
    return null;
  }

  const [recipeResult, stepsResult] = await Promise.all([
    auth.supabase
      .from("recipes")
      .select("id, title, short_description, category, cook_time_minutes, servings")
      .eq("id", session.recipe_id)
      .eq("user_id", auth.userId)
      .maybeSingle(),
    auth.supabase
      .from("recipe_steps")
      .select("id, step_number, instruction, ingredients_used, time_minutes")
      .eq("recipe_id", session.recipe_id)
      .order("step_number", { ascending: true }),
  ]);

  if (recipeResult.error || !recipeResult.data) {
    return null;
  }

  return {
    session: {
      id: session.id,
      recipe_id: session.recipe_id,
      status: session.status,
      current_step: toNumber(session.current_step, 1),
      started_at: session.started_at,
      completed_at: session.completed_at,
    },
    recipe: {
      id: recipeResult.data.id,
      title: recipeResult.data.title,
      short_description: recipeResult.data.short_description ?? "",
      category: recipeResult.data.category,
      cook_time_minutes: toNumber(recipeResult.data.cook_time_minutes, 0),
      servings: toNumber(recipeResult.data.servings, 1),
    },
    steps: (stepsResult.data ?? []).map((step) => ({
      id: step.id,
      step_number: toNumber(step.step_number, 1),
      instruction: step.instruction,
      ingredients_used: step.ingredients_used ?? "",
      time_minutes: toNumber(step.time_minutes, 0),
    })),
  };
}
