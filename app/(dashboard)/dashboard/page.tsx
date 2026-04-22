import Link from "next/link";
import { Carrot, ChefHat, Flame, ArrowRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;

  const userId = claims && typeof claims.sub === "string" ? claims.sub : "";

  const [profileResult, ingredientsCountResult, recipesCountResult, sessionsCountResult, recentNotifications] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("ingredients")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId),
      supabase
        .from("recipes")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId),
      supabase
        .from("cooking_sessions")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId),
      supabase
        .from("notifications")
        .select("id, title, message, is_read, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const fullName =
    profileResult.data && typeof profileResult.data.full_name === "string" && profileResult.data.full_name.trim().length > 0
      ? profileResult.data.full_name
      : "Chef";

  const stats = [
    {
      label: "Total Ingredients",
      value: ingredientsCountResult.count ?? 0,
      icon: Carrot,
      color: "from-emerald-500/20 to-emerald-600/10",
      iconColor: "text-emerald-400",
    },
    {
      label: "Recipes Generated",
      value: recipesCountResult.count ?? 0,
      icon: ChefHat,
      color: "from-amber-500/20 to-amber-600/10",
      iconColor: "text-amber-400",
    },
    {
      label: "Cooking Sessions",
      value: sessionsCountResult.count ?? 0,
      icon: Flame,
      color: "from-rose-500/20 to-rose-600/10",
      iconColor: "text-rose-400",
    },
  ];

  const activityItems = recentNotifications.data ?? [];

  return (
    <main className="space-y-6">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-2xl border border-emerald-500/10 bg-gradient-to-r from-emerald-500/10 via-emerald-600/5 to-transparent p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-emerald-500/10 blur-[60px]" />
        <h2 className="text-2xl font-semibold tracking-tight text-white">
          Welcome back, <span className="text-emerald-400">{fullName}</span>! 👋
        </h2>
        <p className="mt-2 max-w-lg text-sm text-white/50">
          PantryPAL is ready. Pick up where you left off and turn ingredients into meals.
        </p>
      </section>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label} className="group border-white/[0.06] bg-white/[0.03] transition-all duration-300 hover:border-white/[0.1] hover:bg-white/[0.05]">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-white/50">{stat.label}</CardDescription>
                <div className={cn("rounded-lg bg-gradient-to-br p-2", stat.color)}>
                  <stat.icon className={cn("size-4", stat.iconColor)} />
                </div>
              </div>
              <CardTitle className="text-3xl font-bold tabular-nums text-white">{stat.value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </section>

      {/* Quick Actions + Activity */}
      <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card className="border-white/[0.06] bg-white/[0.03]">
          <CardHeader>
            <CardTitle className="text-white">Quick Actions</CardTitle>
            <CardDescription className="text-white/40">Jump straight into your most-used workflows.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <Link
              href="/ingredients"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-10 justify-center bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-lg shadow-emerald-600/15 hover:from-emerald-500 hover:to-emerald-400"
              )}
            >
              Add Ingredients
            </Link>
            <Link
              href="/cooking-preferences"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 justify-center border-white/[0.1] text-white/80 hover:bg-white/[0.06] hover:text-white"
              )}
            >
              Set Preferences
            </Link>
            <Link
              href="/recipes"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 justify-center border-white/[0.1] text-white/80 hover:bg-white/[0.06] hover:text-white"
              )}
            >
              View Recipes
            </Link>
          </CardContent>
        </Card>

        <Card className="border-white/[0.06] bg-white/[0.03]">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white">Recent Activity</CardTitle>
                <CardDescription className="text-white/40">Last 5 updates from your notifications.</CardDescription>
              </div>
              {activityItems.length > 0 && (
                <Link href="/notifications" className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 transition-colors">
                  View all <ArrowRight className="size-3" />
                </Link>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {activityItems.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-white/[0.08] py-8 text-center">
                <p className="text-sm text-white/40">No recent activity yet.</p>
                <p className="text-xs text-white/25">Your notifications will appear here.</p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {activityItems.map((item) => (
                  <li
                    key={item.id}
                    className="group rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 transition-all duration-200 hover:border-white/[0.1] hover:bg-white/[0.04]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium text-white/80">
                        {item.title || "Notification"}
                      </p>
                      {!item.is_read ? (
                        <span className="mt-0.5 flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                          New
                        </span>
                      ) : null}
                    </div>
                    {item.message ? (
                      <p className="mt-1 text-xs text-white/40">{item.message}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
