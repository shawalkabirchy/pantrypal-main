"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";

import { signIn, type AuthState } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: AuthState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(signIn, initialState);

  useEffect(() => {
    if (state.error) {
      toast.error(state.error);
    }
  }, [state.error]);

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="login-email" className="text-emerald-100/80">
          Email
        </Label>
        <Input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          disabled={isPending}
          className="h-10 border-white/10 bg-white/[0.06] text-white placeholder:text-white/30 focus-visible:border-emerald-400/50 focus-visible:ring-emerald-400/20"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="login-password" className="text-emerald-100/80">
          Password
        </Label>
        <Input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Enter your password"
          disabled={isPending}
          className="h-10 border-white/10 bg-white/[0.06] text-white placeholder:text-white/30 focus-visible:border-emerald-400/50 focus-visible:ring-emerald-400/20"
        />
      </div>

      <Button
        type="submit"
        className="h-10 w-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition-all hover:from-emerald-500 hover:to-emerald-400 hover:shadow-emerald-500/30 disabled:opacity-60"
        disabled={isPending}
      >
        {isPending ? (
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Signing in…
          </span>
        ) : (
          "Sign In"
        )}
      </Button>
    </form>
  );
}
