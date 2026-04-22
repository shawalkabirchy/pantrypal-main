"use client";

import * as React from "react";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SidebarContextValue = {
  openMobile: boolean;
  setOpenMobile: React.Dispatch<React.SetStateAction<boolean>>;
};

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

export function useSidebar() {
  const context = React.useContext(SidebarContext);

  if (!context) {
    throw new Error("useSidebar must be used inside SidebarProvider");
  }

  return context;
}

export function SidebarProvider({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [openMobile, setOpenMobile] = React.useState(false);

  return (
    <SidebarContext.Provider value={{ openMobile, setOpenMobile }}>
      <div className={cn("min-h-screen w-full md:grid md:grid-cols-[18rem_1fr]", className)}>
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

export function SidebarInset({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("min-h-screen min-w-0 bg-background", className)}>{children}</div>;
}

export function SidebarTrigger({ className }: { className?: string }) {
  const { setOpenMobile } = useSidebar();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn("md:hidden", className)}
      onClick={() => setOpenMobile(true)}
      aria-label="Open sidebar"
    >
      <Menu className="size-5" />
    </Button>
  );
}