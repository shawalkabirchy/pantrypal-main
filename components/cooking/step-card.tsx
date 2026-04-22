import { Clock3 } from "lucide-react";

import { cn } from "@/lib/utils";

type StepCardProps = {
  step: {
    step_number: number;
    instruction: string;
    ingredients_used: string;
    time_minutes: number;
  };
  isActive?: boolean;
  isCompleted?: boolean;
};

export function StepCard({ step, isActive = false, isCompleted = false }: StepCardProps) {
  return (
    <article
      className={cn(
        "rounded-2xl border p-4 transition-all duration-300",
        isActive
          ? "animate-fade-in-up border-emerald-400/35 bg-emerald-500/10 shadow-lg shadow-emerald-900/20"
          : isCompleted
            ? "border-emerald-500/20 bg-emerald-500/5 opacity-75"
            : "border-white/8 bg-white/2",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2">
          <span
            className={cn(
              "grid size-7 place-items-center rounded-full text-xs font-bold",
              isActive
                ? "bg-emerald-500 text-white"
                : isCompleted
                  ? "bg-emerald-500/30 text-emerald-200"
                  : "bg-white/8 text-white/70",
            )}
          >
            {step.step_number}
          </span>
          <p className="text-sm font-medium text-white/85">Step {step.step_number}</p>
        </div>

        <span className="inline-flex items-center gap-1 text-xs text-white/50">
          <Clock3 className="size-3.5" />
          {step.time_minutes} min
        </span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-white/80">{step.instruction}</p>

      {step.ingredients_used ? (
        <p className="mt-3 text-xs text-white/50">
          <span className="font-medium text-white/65">Ingredients:</span> {step.ingredients_used}
        </p>
      ) : null}
    </article>
  );
}
