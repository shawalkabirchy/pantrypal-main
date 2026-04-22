"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Carrot,
  ChefHat,
  LayoutDashboard,
  LogOut,
  NotebookPen,
  Settings2,
  User,
  X,
} from "lucide-react";

import { signOut } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

type SidebarProfile = {
  fullName: string;
  email: string;
};

type AppSidebarProps = {
  profile: SidebarProfile;
  unreadCount: number;
};

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/ingredients", label: "My Ingredients", icon: Carrot },
  { href: "/cooking-preferences", label: "Cooking Preferences", icon: Settings2 },
  { href: "/recipes", label: "Recipes", icon: NotebookPen },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/profile", label: "Profile", icon: User },
] as const;

function getInitials(value: string) {
  const parts = value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (parts.length === 0) {
    return "PP";
  }

  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export function AppSidebar({ profile, unreadCount }: AppSidebarProps) {
  const pathname = usePathname();
  const { openMobile, setOpenMobile } = useSidebar();
  const initials = getInitials(profile.fullName);

  const sidebarContent = (
    <>
      {/* Brand */}
      <div className="border-b border-white/[0.06] p-5">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/20">
            <ChefHat className="size-5" />
          </div>
          <div>
            <p className="text-lg font-semibold tracking-tight text-white">
              Pantry<span className="text-emerald-400">PAL</span>
            </p>
            <p className="text-[11px] text-emerald-300/40">Kitchen command center</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-3">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = href === "/dashboard" ? pathname === href : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpenMobile(false)}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-emerald-500/15 text-emerald-300 shadow-sm shadow-emerald-500/5"
                  : "text-white/60 hover:bg-white/[0.06] hover:text-white/90",
              )}
            >
              <Icon
                className={cn(
                  "size-[18px] transition-colors",
                  isActive ? "text-emerald-400" : "text-white/40 group-hover:text-white/70",
                )}
              />
              <span className="flex-1">{label}</span>
              {href === "/notifications" && unreadCount > 0 ? (
                <span className="rounded-full bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold text-black shadow-sm">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="space-y-3 border-t border-white/[0.06] p-4">
        <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-xs font-bold text-white">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white/90">{profile.fullName}</p>
            <p className="truncate text-[11px] text-white/40">{profile.email}</p>
          </div>
        </div>
        <form action={signOut}>
          <Button
            type="submit"
            variant="ghost"
            className="w-full justify-start gap-2 text-white/50 hover:bg-white/[0.06] hover:text-white/80"
          >
            <LogOut className="size-4" />
            Sign out
          </Button>
        </form>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden border-r border-white/[0.06] bg-[#060e09] md:flex md:min-h-screen md:flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar */}
      {openMobile ? (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden" onClick={() => setOpenMobile(false)}>
          <aside
            className="absolute left-0 top-0 flex h-full w-[86vw] max-w-xs flex-col border-r border-white/[0.06] bg-[#060e09] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Mobile close button */}
            <div className="absolute right-3 top-4 z-10">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setOpenMobile(false)}
                className="text-white/50 hover:text-white"
              >
                <X className="size-5" />
              </Button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}