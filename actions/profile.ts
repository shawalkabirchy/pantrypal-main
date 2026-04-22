"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { profileUpdateSchema } from "@/lib/validations";

export type ProfileData = {
  user_id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  created_at: string;
};

export type ProfileActionResult = {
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

export async function getProfile(): Promise<ProfileData | null> {
  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return null;
  }

  const { data, error } = await auth.supabase
    .from("profiles")
    .select("user_id, full_name, email, avatar_url, created_at")
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data;
}

export async function updateProfile(formData: FormData): Promise<ProfileActionResult> {
  const parsed = profileUpdateSchema.safeParse({
    fullName: String(formData.get("fullName") ?? "").trim(),
    avatarUrl: String(formData.get("avatarUrl") ?? "").trim(),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid profile input.",
    };
  }

  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return { success: false, error: auth.error };
  }

  const avatarUrl = parsed.data.avatarUrl.length > 0 ? parsed.data.avatarUrl : null;

  const { error } = await auth.supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      avatar_url: avatarUrl,
    })
    .eq("user_id", auth.userId);

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");

  return { success: true };
}
