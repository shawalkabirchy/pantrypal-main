"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import {
  signUp,
  type RegisterFieldErrors,
  type RegisterResult,
} from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialResult: RegisterResult = {
  success: false,
};

export function RegisterForm() {
  const router = useRouter();
  const [result, setResult] = useState<RegisterResult>(initialResult);
  const [isPending, startTransition] = useTransition();

  const fieldErrors: RegisterFieldErrors = result.fieldErrors ?? {};

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    setResult(initialResult);

    startTransition(async () => {
      const response = await signUp(formData);
      setResult(response);

      if (!response.success) {
        if (response.error) {
          toast.error(response.error);
        }
        return;
      }

      if (!response.email) {
        toast.error("Signup completed but email was not returned.");
        return;
      }

      toast.success("Account created. Enter the OTP code from your email.");
      router.push(`/verify-otp?email=${encodeURIComponent(response.email)}`);
    });
  }

  const inputClasses =
    "h-10 border-white/10 bg-white/[0.06] text-white placeholder:text-white/30 focus-visible:border-emerald-400/50 focus-visible:ring-emerald-400/20";

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <Label htmlFor="register-full-name" className="text-emerald-100/80">
          Full Name
        </Label>
        <Input
          id="register-full-name"
          name="fullName"
          autoComplete="name"
          required
          placeholder="Your full name"
          disabled={isPending}
          className={inputClasses}
        />
        {fieldErrors.fullName && (
          <p className="text-xs text-red-400">{fieldErrors.fullName}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-email" className="text-emerald-100/80">
          Email
        </Label>
        <Input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          disabled={isPending}
          className={inputClasses}
        />
        {fieldErrors.email && (
          <p className="text-xs text-red-400">{fieldErrors.email}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-password" className="text-emerald-100/80">
          Password
        </Label>
        <Input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          placeholder="At least 6 characters"
          disabled={isPending}
          className={inputClasses}
        />
        {fieldErrors.password && (
          <p className="text-xs text-red-400">{fieldErrors.password}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-confirm-password" className="text-emerald-100/80">
          Confirm Password
        </Label>
        <Input
          id="register-confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          placeholder="Re-enter your password"
          disabled={isPending}
          className={inputClasses}
        />
        {fieldErrors.confirmPassword && (
          <p className="text-xs text-red-400">
            {fieldErrors.confirmPassword}
          </p>
        )}
      </div>

      <Button
        type="submit"
        className="h-10 w-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition-all hover:from-emerald-500 hover:to-emerald-400 hover:shadow-emerald-500/30 disabled:opacity-60"
        disabled={isPending}
      >
        {isPending ? (
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Creating account…
          </span>
        ) : (
          "Create Account"
        )}
      </Button>
    </form>
  );
}
