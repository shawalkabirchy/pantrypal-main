import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { DashboardHeader } from "@/components/dashboard/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { createClient } from "@/lib/supabase/server";

type DashboardLayoutProps = {
  children: React.ReactNode;
};

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s | PantryPAL",
  },
  description: "Manage your pantry, recipes, and cooking activity in PantryPAL dashboard.",
};

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;

  if (!claims || typeof claims.sub !== "string") {
    redirect("/");
  }

  const userId = claims.sub;
  const claimsEmail = typeof claims.email === "string" ? claims.email : "";

  const [{ data: profile }, { count: unreadCount }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, email")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("is_read", false),
  ]);

  const fullName =
    profile && typeof profile.full_name === "string" && profile.full_name.trim().length > 0
      ? profile.full_name
      : "PantryPAL User";

  const email =
    profile && typeof profile.email === "string" && profile.email.trim().length > 0
      ? profile.email
      : claimsEmail;

  return (
    <SidebarProvider>
      <AppSidebar profile={{ fullName, email }} unreadCount={unreadCount ?? 0} />
      <SidebarInset>
        <DashboardHeader profile={{ fullName, email }} />
        <div className="px-4 py-6 md:px-8 lg:px-10">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}