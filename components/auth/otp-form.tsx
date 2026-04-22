"use client";

import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import { resendSignupOtp, type AuthState, verifyOtp } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

const initialState: AuthState = {};

type OtpFormProps = {
  email: string;
};

function formatCountdown(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function OtpForm({ email }: OtpFormProps) {
  const [token, setToken] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [state, formAction, isPending] = useActionState(verifyOtp, initialState);
  const [isResending, startResendTransition] = useTransition();

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 0) {
          clearInterval(timer);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (state.error) {
      toast.error(state.error);
    }
  }, [state.error]);

  const canResend = secondsLeft === 0 && !isResending;

  function handleResend() {
    if (!email) {
      toast.error("Missing email address.");
      return;
    }

    startResendTransition(async () => {
      const response = await resendSignupOtp(email);
      if (!response.success) {
        toast.error(response.error ?? "Failed to resend code.");
        return;
      }

      setSecondsLeft(300);
      toast.success(response.message ?? "A new code has been sent.");
    });
  }

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="token" value={token} />

      <div className="space-y-3">
        <p className="text-sm text-emerald-200/60">Enter your 6-digit code</p>
        <InputOTP
          maxLength={6}
          value={token}
          onChange={setToken}
          pattern={REGEXP_ONLY_DIGITS}
          containerClassName="justify-center"
          disabled={isPending}
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </div>

      <Button
        type="submit"
        className="h-10 w-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition-all hover:from-emerald-500 hover:to-emerald-400 hover:shadow-emerald-500/30 disabled:opacity-60"
        disabled={isPending || token.length !== 6 || !email}
      >
        {isPending ? (
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Verifying…
          </span>
        ) : (
          "Verify OTP"
        )}
      </Button>

      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="tabular-nums text-emerald-200/50">
          Code expires in{" "}
          <span className={secondsLeft <= 60 ? "text-amber-400" : "text-emerald-300/70"}>
            {formatCountdown(secondsLeft)}
          </span>
        </span>
        <Button
          type="button"
          variant="link"
          className="h-auto p-0 text-emerald-400 hover:text-emerald-300"
          onClick={handleResend}
          disabled={!canResend}
        >
          {isResending ? "Sending…" : "Resend code"}
        </Button>
      </div>
    </form>
  );
}
