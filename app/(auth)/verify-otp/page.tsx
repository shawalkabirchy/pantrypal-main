import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OtpForm } from "@/components/auth/otp-form";

type VerifyOtpPageProps = {
  searchParams: Promise<{
    email?: string;
    error?: string;
  }>;
};

export default async function VerifyOtpPage({ searchParams }: VerifyOtpPageProps) {
  const params = await searchParams;
  const email = params.email ?? "";
  const authError = params.error;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-16">
      {/* Rich animated gradient background */}
      <div className="absolute inset-0 animate-gradient bg-gradient-to-br from-emerald-950 via-[#061a0e] to-[#0a1a10] bg-[length:200%_200%]" />

      {/* Decorative gradient orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-20 -top-20 h-[500px] w-[500px] rounded-full bg-emerald-500/15 blur-[120px]" />
        <div className="absolute -right-20 top-10 h-[400px] w-[400px] rounded-full bg-amber-400/10 blur-[100px]" />
        <div className="absolute -bottom-32 left-1/3 h-[350px] w-[350px] rounded-full bg-emerald-400/10 blur-[100px]" />
      </div>

      {/* Grid pattern overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <div className="relative z-10 w-full max-w-md animate-fade-in-up">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/25">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-8 w-8 text-white"
            >
              <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
              <line x1="6" x2="18" y1="17" y2="17" />
            </svg>
          </div>
        </div>

        <Card className="border-white/10 bg-white/[0.05] shadow-2xl shadow-black/40 backdrop-blur-2xl">
          <CardHeader className="space-y-2">
            <CardTitle className="text-2xl text-white">Check your email</CardTitle>
            <CardDescription className="text-emerald-200/60">
              {email
                ? <>We sent a 6-digit code to <span className="font-medium text-emerald-300/80">{email}</span></>
                : "We sent a 6-digit code to your email address."}
            </CardDescription>
            {authError && (
              <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-400">
                We could not confirm your email link automatically. Please verify
                with the OTP code.
              </p>
            )}
          </CardHeader>
          <CardContent>
            <OtpForm email={email} />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
