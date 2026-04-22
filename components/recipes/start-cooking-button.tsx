"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Play } from "lucide-react";
import { toast } from "sonner";

import { startCooking } from "@/actions/cooking";
import { Button } from "@/components/ui/button";

type StartCookingButtonProps = {
  recipeId: string;
};

export function StartCookingButton({ recipeId }: StartCookingButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleStart() {
    startTransition(async () => {
      const result = await startCooking(recipeId);

      if (!result.success || !result.sessionId) {
        toast.error(result.error ?? "Could not start cooking session.");
        return;
      }

      toast.success("Cooking session started.");
      router.push(`/cooking/${result.sessionId}`);
    });
  }

  return (
    <Button
      type="button"
      onClick={handleStart}
      disabled={isPending}
      className="bg-linear-to-r from-emerald-600 to-emerald-500 text-white shadow-lg shadow-emerald-600/20 hover:from-emerald-500 hover:to-emerald-400"
    >
      <Play className="size-4" />
      {isPending ? "Starting..." : "Start Cooking"}
    </Button>
  );
}
