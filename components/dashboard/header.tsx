"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { ChevronDown, LogOut, User } from "lucide-react";

import { signOut } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";

type HeaderProfile = {
  fullName: string;
  email: string;
};

type DashboardHeaderProps = {
  profile: HeaderProfile;
};

const titleMap: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/ingredients": "My Ingredients",
  "/cooking-preferences": "Cooking Preferences",
  "/recipes": "Recipes",
  "/recipe": "Recipe Details",
  "/cooking": "Cooking Session",
  "/notifications": "Notifications",
  "/profile": "Profile",
};

function getPageTitle(pathname: string) {
  const matched = Object.keys(titleMap)
    .sort((a, b) => b.length - a.length)
    .find((path) => pathname === path || pathname.startsWith(`${path}/`));

  return matched ? titleMap[matched] : "PantryPAL";
}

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

export function DashboardHeader({ profile }: DashboardHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const title = getPageTitle(pathname);
  const initials = getInitials(profile.fullName);
  const menuRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#070f0b]/80 px-4 py-3.5 backdrop-blur-xl md:px-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2 md:gap-3">
          <SidebarTrigger />
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-tight text-white md:text-2xl">
              {title}
            </h1>
            <p className="hidden text-xs text-emerald-300/40 sm:block">
              Manage your pantry and recipes in one place
            </p>
          </div>
        </div>

        <div className="relative" ref={menuRef}>
          <Button
            type="button"
            variant="ghost"
            className="h-9 gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] pl-1.5 pr-2.5 hover:bg-white/[0.06]"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-haspopup="menu"
          >
            <span className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-[11px] font-bold text-white">
              {initials}
            </span>
            <span className="hidden max-w-28 truncate text-sm text-white/80 sm:inline">
              {profile.fullName}
            </span>
            <ChevronDown
              className={`size-3.5 text-white/40 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            />
          </Button>

          {open ? (
            <div className="absolute right-0 mt-2 w-56 animate-slide-down rounded-xl border border-white/[0.08] bg-[#0c1a12] p-1.5 shadow-2xl shadow-black/60">
              <div className="border-b border-white/[0.06] px-3 py-2.5">
                <p className="truncate text-sm font-medium text-white/90">{profile.fullName}</p>
                <p className="truncate text-xs text-white/40">{profile.email}</p>
              </div>
              <div className="mt-1 space-y-0.5">
                <Link
                  href="/profile"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                  <User className="size-4 text-white/40" />
                  Profile
                </Link>
                <form action={signOut}>
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    <LogOut className="size-4 text-white/40" />
                    Sign out
                  </button>
                </form>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}