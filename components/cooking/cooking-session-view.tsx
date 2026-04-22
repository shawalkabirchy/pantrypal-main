"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ChevronLeft, ChevronRight, Flag, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { abandonCooking, finishCooking, updateStep } from "@/actions/cooking";
import { StepCard } from "@/components/cooking/step-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CookingSessionViewProps = {
  sessionId: string;
  recipeTitle: string;
  initialStatus: string;
  initialCurrentStep: number;
  steps: Array<{
    id: string;
    step_number: number;
    instruction: string;
    ingredients_used: string;
    time_minutes: number;
  }>;
};

export function CookingSessionView({
  sessionId,
  recipeTitle,
  initialStatus,
  initialCurrentStep,
  steps,
}: CookingSessionViewProps) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [currentStep, setCurrentStep] = useState(
    Math.max(1, Math.min(initialCurrentStep, steps.length)),
  );
  const [isPending, startTransition] = useTransition();

  const totalSteps = steps.length;
  const activeStep = useMemo(() => {
    return steps.find((step) => step.step_number === currentStep) ?? steps[0];
  }, [currentStep, steps]);

  const progress = Math.round((Math.max(currentStep, 1) / Math.max(totalSteps, 1)) * 100);
  const isLastStep = currentStep >= totalSteps;

  function moveStep(direction: "next" | "previous") {
    const targetStep = direction === "next" ? currentStep + 1 : currentStep - 1;
    const clampedStep = Math.max(1, Math.min(targetStep, totalSteps));

    if (clampedStep === currentStep) {
      return;
    }

    const previousStep = currentStep;
    setCurrentStep(clampedStep);

    startTransition(async () => {
      const result = await updateStep(sessionId, clampedStep);

      if (!result.success) {
        setCurrentStep(previousStep);
        toast.error(result.error ?? "Could not update current step.");
        return;
      }

      router.refresh();
    });
  }

  function handleFinish() {
    startTransition(async () => {
      const result = await finishCooking(sessionId);

      if (!result.success) {
        toast.error(result.error ?? "Could not finish cooking session.");
        return;
      }

      setStatus("completed");
      toast.success("Session completed. Pantry quantities updated.");
      router.refresh();
    });
  }

  function handleAbandon() {
    startTransition(async () => {
      const result = await abandonCooking(sessionId);

      if (!result.success) {
        toast.error(result.error ?? "Could not abandon session.");
        return;
      }

      setStatus("abandoned");
      toast.success("Session marked as abandoned.");
      router.push("/recipes");
      router.refresh();
    });
  }

  if (status === "completed") {
    return (
      <section className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-8 text-center">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-sm font-medium text-emerald-300">
          <Sparkles className="size-4" />
          Session Complete
        </div>
        <h2 className="mt-4 text-2xl font-semibold text-white">Great cooking session</h2>
        <p className="mt-2 text-sm text-white/60">
          You completed {recipeTitle}. Pantry ingredients were deducted where possible.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Link href="/ingredients" className={cn(buttonVariants({ variant: "default" }))}>
            View Ingredients
          </Link>
          <Link
            href="/recipes"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "border-white/10 bg-transparent text-white/85 hover:bg-white/8 hover:text-white",
            )}
          >
            Back to Recipes
          </Link>
        </div>
      </section>
    );
  }

  if (status === "abandoned") {
    return (
      <section className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-8 text-center">
        <h2 className="text-2xl font-semibold text-white">Cooking session ended</h2>
        <p className="mt-2 text-sm text-white/60">This session was abandoned. No pantry items were deducted.</p>
        <div className="mt-6">
          <Link href="/recipes" className={cn(buttonVariants({ variant: "default" }))}>
            Return to Recipes
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-white/8 bg-white/3 p-4">
        <div className="mb-2 flex items-center justify-between text-xs text-white/55">
          <span>
            Step {Math.min(currentStep, totalSteps)} of {totalSteps}
          </span>
          <span>{progress}% complete</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/8">
          <div
            className="h-full rounded-full bg-linear-to-r from-emerald-500 to-emerald-400 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {activeStep ? <StepCard step={activeStep} isActive /> : null}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isPending || currentStep <= 1}
          onClick={() => moveStep("previous")}
          className="border-white/10 bg-transparent text-white/80 hover:bg-white/8 hover:text-white"
        >
          <ChevronLeft className="size-4" />
          Previous
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            disabled={isPending}
            onClick={handleAbandon}
            className="text-white/60 hover:bg-red-500/10 hover:text-red-300"
          >
            <Flag className="size-4" />
            Abandon Cooking
          </Button>

          {isLastStep ? (
            <Button type="button" onClick={handleFinish} disabled={isPending}>
              <CheckCircle2 className="size-4" />
              Finish Cooking
            </Button>
          ) : (
            <Button type="button" onClick={() => moveStep("next")} disabled={isPending}>
              Next Step
              <ChevronRight className="size-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {steps.map((step) => (
          <StepCard
            key={step.id}
            step={step}
            isActive={step.step_number === currentStep}
            isCompleted={step.step_number < currentStep}
          />
        ))}
      </div>
    </section>
  );
}
