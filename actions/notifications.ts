"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

const notificationIdSchema = z.uuid("Invalid notification id.");

export type NotificationRecord = {
  id: string;
  type: string;
  title: string;
  message: string | null;
  is_read: boolean;
  created_at: string;
};

export type NotificationActionResult = {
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

export async function getNotifications(): Promise<NotificationRecord[]> {
  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return [];
  }

  const { data, error } = await auth.supabase
    .from("notifications")
    .select("id, type, title, message, is_read, created_at")
    .eq("user_id", auth.userId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data;
}

export async function getUnreadCount(): Promise<number> {
  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return 0;
  }

  const { count } = await auth.supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", auth.userId)
    .eq("is_read", false);

  return count ?? 0;
}

export async function markAsRead(id: string): Promise<NotificationActionResult> {
  const parsedId = notificationIdSchema.safeParse(id);

  if (!parsedId.success) {
    return {
      success: false,
      error: parsedId.error.issues[0]?.message ?? "Invalid notification id.",
    };
  }

  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return { success: false, error: auth.error };
  }

  const { error } = await auth.supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", parsedId.data)
    .eq("user_id", auth.userId);

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  revalidatePath("/notifications");
  revalidatePath("/dashboard");

  return { success: true };
}

export async function markAllAsRead(): Promise<NotificationActionResult> {
  const auth = await getAuthenticatedUserId();
  if (auth.error || !auth.userId) {
    return { success: false, error: auth.error };
  }

  const { error } = await auth.supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", auth.userId)
    .eq("is_read", false);

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  revalidatePath("/notifications");
  revalidatePath("/dashboard");

  return { success: true };
}
