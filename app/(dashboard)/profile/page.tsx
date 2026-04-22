import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getProfile } from "@/actions/profile";
import { ProfileForm } from "@/components/profile/profile-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Profile",
  description: "Manage your PantryPAL profile information.",
};

export default async function ProfilePage() {
  const profile = await getProfile();

  if (!profile) {
    notFound();
  }

  const memberSince = new Date(profile.created_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <main className="space-y-6">
      <section>
        <h2 className="text-2xl font-semibold tracking-tight text-white">Profile</h2>
        <p className="mt-1 text-sm text-white/50">Manage your account details and personalization.</p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <ProfileForm profile={profile} />

        <Card className="border-white/6 bg-white/3">
          <CardHeader>
            <CardTitle className="text-white">Account Info</CardTitle>
            <CardDescription className="text-white/45">
              Current account metadata.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="rounded-xl border border-white/6 bg-white/2 p-3">
              <p className="text-xs text-white/45">Member Since</p>
              <p className="mt-1 font-medium text-white/85">{memberSince}</p>
            </div>

            <div className="rounded-xl border border-white/6 bg-white/2 p-3">
              <p className="text-xs text-white/45">User ID</p>
              <p className="mt-1 break-all font-mono text-xs text-white/70">{profile.user_id}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
