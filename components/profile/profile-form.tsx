"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { toast } from "sonner";

import { updateProfile, type ProfileData } from "@/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProfileFormProps = {
  profile: ProfileData;
};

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

export function ProfileForm({ profile }: ProfileFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const initials = getInitials(profile.full_name);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await updateProfile(formData);

      if (!result.success) {
        toast.error(result.error ?? "Could not update profile.");
        return;
      }

      toast.success("Profile updated.");
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-white/6 bg-white/3 p-5"
    >
      <div className="flex flex-wrap items-center gap-4">
        <div className="grid size-16 place-items-center rounded-full bg-linear-to-br from-emerald-500 to-emerald-600 text-lg font-semibold text-white">
          {initials}
        </div>
        <div>
          <p className="text-sm font-medium text-white/90">Avatar placeholder</p>
          <p className="text-xs text-white/45">
            Paste an avatar URL below to prepare for future upload support.
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="profile-full-name" className="text-white/70">
          Full Name
        </Label>
        <Input
          id="profile-full-name"
          name="fullName"
          defaultValue={profile.full_name}
          required
          disabled={isPending}
          className="h-10 border-white/8 bg-white/4 text-white placeholder:text-white/25"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="profile-email" className="text-white/70">
          Email
        </Label>
        <Input
          id="profile-email"
          value={profile.email}
          readOnly
          disabled
          className="h-10 border-white/8 bg-white/2 text-white/60"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="profile-avatar-url" className="text-white/70">
          Avatar URL
        </Label>
        <Input
          id="profile-avatar-url"
          name="avatarUrl"
          defaultValue={profile.avatar_url ?? ""}
          placeholder="https://example.com/avatar.jpg"
          disabled={isPending}
          className="h-10 border-white/8 bg-white/4 text-white placeholder:text-white/25"
        />
      </div>

      <div className="flex items-center justify-end">
        <Button
          type="submit"
          disabled={isPending}
          className="bg-linear-to-r from-emerald-600 to-emerald-500 text-white hover:from-emerald-500 hover:to-emerald-400"
        >
          <Save className="size-4" />
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
