"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DashboardErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function DashboardError({ error, reset }: DashboardErrorProps) {
  const showDetails = process.env.NODE_ENV !== "production";

  return (
    <main className="grid min-h-[50vh] place-items-center">
      <section className="w-full max-w-xl rounded-2xl border border-red-500/20 bg-red-500/8 p-6 text-center">
        <div className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-red-500/15 text-red-300">
          <AlertTriangle className="size-6" />
        </div>

        <h2 className="text-xl font-semibold text-white">Something went wrong</h2>
        <p className="mt-1 text-sm text-white/55">
          The dashboard could not load this view. Please retry.
        </p>

        {showDetails ? (
          <p className="mt-3 wrap-break-word rounded-lg bg-black/20 px-3 py-2 text-xs text-red-200/85">
            {error.message}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className={cn(
              buttonVariants({ variant: "default" }),
              "bg-red-500/85 text-white hover:bg-red-400",
            )}
          >
            <RotateCcw className="size-4" />
            Try Again
          </button>
          <Link
            href="/dashboard"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "border-white/15 bg-transparent text-white/80 hover:bg-white/8 hover:text-white",
            )}
          >
            Back to Dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}
