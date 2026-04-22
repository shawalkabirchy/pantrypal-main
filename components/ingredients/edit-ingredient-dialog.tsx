"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { toast } from "sonner";

import type { IngredientRecord } from "@/actions/ingredients";
import { updateIngredient } from "@/actions/ingredients";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ingredientUnits } from "@/lib/validations";

type EditIngredientDialogProps = {
  ingredient: IngredientRecord;
  onClose: () => void;
};

export function EditIngredientDialog({ ingredient, onClose }: EditIngredientDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await updateIngredient(formData);

      if (!result.success) {
        toast.error(result.error ?? "Could not update ingredient.");
        return;
      }

      toast.success("Ingredient updated.");
      onClose();
      router.refresh();
    });
  }

  const inputClasses =
    "h-10 border-white/[0.08] bg-white/[0.04] text-white placeholder:text-white/25 focus-visible:border-emerald-400/50 focus-visible:ring-emerald-400/20";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md animate-fade-in-up rounded-2xl border border-white/[0.08] bg-[#0c1a12] p-5 shadow-2xl shadow-black/60"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Edit Ingredient</h3>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-white/40 hover:text-white"
          >
            <X className="size-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="id" value={ingredient.id} />

          <div className="space-y-1.5">
            <Label htmlFor="edit-name" className="text-white/70">Name</Label>
            <Input
              id="edit-name"
              name="name"
              defaultValue={ingredient.name}
              required
              disabled={isPending}
              className={inputClasses}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-quantity" className="text-white/70">Quantity</Label>
            <Input
              id="edit-quantity"
              name="quantity"
              type="number"
              min="0"
              step="0.01"
              defaultValue={String(ingredient.quantity)}
              required
              disabled={isPending}
              className={inputClasses}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-unit" className="text-white/70">Unit</Label>
            <select
              id="edit-unit"
              name="unit"
              defaultValue={ingredient.unit}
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

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={isPending}
              className="text-white/60 hover:bg-white/[0.06] hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-lg shadow-emerald-600/15 transition-all hover:from-emerald-500 hover:to-emerald-400"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Saving…
                </span>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
