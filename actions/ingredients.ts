"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { ingredientFormSchema, ingredientUpdateSchema } from "@/lib/validations";

export type IngredientRecord = {
  id: string;
  user_id: string;
  name: string;
  quantity: number;
  unit: string;
  created_at: string;
  updated_at: string;
};

export type IngredientActionResult = {
  success: boolean;
  error?: string;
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

export async function getIngredients(): Promise<IngredientRecord[]> {
  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return [];
  }

  const { data, error } = await auth.supabase
    .from("ingredients")
    .select("id, user_id, name, quantity, unit, created_at, updated_at")
    .eq("user_id", auth.userId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data;
}

export async function addIngredient(formData: FormData): Promise<IngredientActionResult> {
  const parsed = ingredientFormSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    quantity: String(formData.get("quantity") ?? "0"),
    unit: String(formData.get("unit") ?? "pieces"),
  });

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

  const { error } = await auth.supabase.from("ingredients").insert({
    user_id: auth.userId,
    name: parsed.data.name,
    quantity: parsed.data.quantity,
    unit: parsed.data.unit,
  });

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  revalidatePath("/ingredients");

  return { success: true };
}

export async function updateIngredient(formData: FormData): Promise<IngredientActionResult> {
  const parsed = ingredientUpdateSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    name: String(formData.get("name") ?? ""),
    quantity: String(formData.get("quantity") ?? "0"),
    unit: String(formData.get("unit") ?? "pieces"),
  });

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

  const { error } = await auth.supabase
    .from("ingredients")
    .update({
      name: parsed.data.name,
      quantity: parsed.data.quantity,
      unit: parsed.data.unit,
    })
    .eq("id", parsed.data.id)
    .eq("user_id", auth.userId);

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  revalidatePath("/ingredients");

  return { success: true };
}

export async function deleteIngredient(id: string): Promise<IngredientActionResult> {
  if (!id) {
    return { success: false, error: "Ingredient id is required." };
  }

  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return { success: false, error: auth.error };
  }

  const { error } = await auth.supabase
    .from("ingredients")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.userId);

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  revalidatePath("/ingredients");

  return { success: true };
}

export async function incrementQuantity(id: string, amount = 1): Promise<IngredientActionResult> {
  return updateQuantityByDelta(id, Math.abs(amount));
}

export async function decrementQuantity(id: string, amount = 1): Promise<IngredientActionResult> {
  return updateQuantityByDelta(id, -Math.abs(amount));
}

async function updateQuantityByDelta(id: string, delta: number): Promise<IngredientActionResult> {
  if (!id) {
    return { success: false, error: "Ingredient id is required." };
  }

  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return { success: false, error: auth.error };
  }

  const { data: currentItem, error: readError } = await auth.supabase
    .from("ingredients")
    .select("quantity")
    .eq("id", id)
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (readError || !currentItem) {
    return {
      success: false,
      error: readError?.message ?? "Ingredient not found.",
    };
  }

  const nextQuantity = Math.max(0, Number(currentItem.quantity) + delta);

  const { error: updateError } = await auth.supabase
    .from("ingredients")
    .update({ quantity: nextQuantity })
    .eq("id", id)
    .eq("user_id", auth.userId);

  if (updateError) {
    return {
      success: false,
      error: updateError.message,
    };
  }

  revalidatePath("/ingredients");

  return { success: true };
}