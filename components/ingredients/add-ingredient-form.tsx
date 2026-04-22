"use client";

import { useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { addIngredient } from "@/actions/ingredients";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ingredientUnits } from "@/lib/validations";

export function AddIngredientForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await addIngredient(formData);

      if (!result.success) {
        toast.error(result.error ?? "Could not add ingredient.");
        return;
      }

      toast.success("Ingredient added.");
      formRef.current?.reset();
      router.refresh();
    });
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="grid gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-5 sm:grid-cols-4"
    >
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="ingredient-name" className="text-white/70">Name</Label>
        <Input
          id="ingredient-name"
          name="name"
          placeholder="Tomato"
          required
          disabled={isPending}
          className="h-10 border-white/[0.08] bg-white/[0.04] text-white placeholder:text-white/25 focus-visible:border-emerald-400/50 focus-visible:ring-emerald-400/20"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ingredient-quantity" className="text-white/70">Quantity</Label>
        <Input
          id="ingredient-quantity"
          name="quantity"
          type="number"
          min="0"
          step="0.01"
          defaultValue="1"
          required
          disabled={isPending}
          className="h-10 border-white/[0.08] bg-white/[0.04] text-white placeholder:text-white/25 focus-visible:border-emerald-400/50 focus-visible:ring-emerald-400/20"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ingredient-unit" className="text-white/70">Unit</Label>
        <select
          id="ingredient-unit"
          name="unit"
          defaultValue="pieces"
          disabled={isPending}
          className="h-10 w-full rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 text-sm text-white outline-none transition-colors focus-visible:border-emerald-400/50 focus-visible:ring-3 focus-visible:ring-emerald-400/20"
        >
          {ingredientUnits.map((unit) => (
            <option key={unit} value={unit} className="bg-[#0c1a12] text-white">
              {unit}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-end sm:col-span-4">
        <Button
          type="submit"
          disabled={isPending}
          className="h-10 gap-2 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-lg shadow-emerald-600/15 transition-all hover:from-emerald-500 hover:to-emerald-400 hover:shadow-emerald-500/25 disabled:opacity-60"
        >
          {isPending ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Adding…
            </span>
          ) : (
            <>
              <Plus className="size-4" />
              Add Ingredient
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
