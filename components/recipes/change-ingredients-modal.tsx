"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { updateRecipeIngredients, type RecipeIngredientInput } from "@/actions/recipes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ingredientUnits } from "@/lib/validations";

type EditableIngredient = RecipeIngredientInput & {
  id: string;
};

type ChangeIngredientsModalProps = {
  recipeId: string;
  initialIngredients: Array<{
    id: string;
    name: string;
    quantity: number;
    unit: string;
    is_from_pantry: boolean;
  }>;
};

const defaultUnit = ingredientUnits[4];

function createBlankIngredient(): EditableIngredient {
  return {
    id: crypto.randomUUID(),
    name: "",
    quantity: 1,
    unit: defaultUnit,
    is_from_pantry: false,
  };
}

export function ChangeIngredientsModal({ recipeId, initialIngredients }: ChangeIngredientsModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [ingredients, setIngredients] = useState<EditableIngredient[]>(
    initialIngredients.map((ingredient) => ({
      id: ingredient.id,
      name: ingredient.name,
      quantity: Number(ingredient.quantity),
      unit: ingredientUnits.includes(ingredient.unit as (typeof ingredientUnits)[number])
        ? (ingredient.unit as (typeof ingredientUnits)[number])
        : defaultUnit,
      is_from_pantry: Boolean(ingredient.is_from_pantry),
    })),
  );

  function setField<K extends keyof EditableIngredient>(
    id: string,
    field: K,
    value: EditableIngredient[K],
  ) {
    setIngredients((previous) =>
      previous.map((ingredient) =>
        ingredient.id === id ? { ...ingredient, [field]: value } : ingredient,
      ),
    );
  }

  function handleOpen() {
    setIngredients(
      initialIngredients.map((ingredient) => ({
        id: ingredient.id,
        name: ingredient.name,
        quantity: Number(ingredient.quantity),
        unit: ingredientUnits.includes(ingredient.unit as (typeof ingredientUnits)[number])
          ? (ingredient.unit as (typeof ingredientUnits)[number])
          : defaultUnit,
        is_from_pantry: Boolean(ingredient.is_from_pantry),
      })),
    );
    setOpen(true);
  }

  function handleSave() {
    const cleaned = ingredients.map((ingredient) => ({
      name: ingredient.name.trim(),
      quantity: Number(ingredient.quantity),
      unit: ingredient.unit,
      is_from_pantry: ingredient.is_from_pantry,
    }));

    startTransition(async () => {
      const result = await updateRecipeIngredients({
        recipeId,
        ingredients: cleaned,
      });

      if (!result.success) {
        toast.error(result.error ?? "Could not update ingredients.");
        return;
      }

      toast.success("Recipe ingredients updated.");
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={handleOpen}
        className="border-white/10 bg-transparent text-white/85 hover:bg-white/8 hover:text-white"
      >
        Change Ingredients
      </Button>

      {open ? (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        >
          <div
            className="absolute left-1/2 top-1/2 w-[min(920px,94vw)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/8 bg-[#0b1710] p-5 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Change ingredients"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-white">Change Ingredients</h3>
                <p className="text-sm text-white/45">
                  Adjust quantities or add alternatives before starting your session.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setOpen(false)}
                className="text-white/50 hover:text-white"
                aria-label="Close"
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="space-y-3">
              {ingredients.map((ingredient) => (
                <div
                  key={ingredient.id}
                  className="grid gap-2 rounded-xl border border-white/6 bg-white/2 p-3 md:grid-cols-[1.6fr_120px_140px_120px_auto]"
                >
                  <Input
                    value={ingredient.name}
                    onChange={(event) => setField(ingredient.id, "name", event.target.value)}
                    placeholder="Ingredient name"
                    className="border-white/12 bg-[#111f16] text-white placeholder:text-white/35"
                  />
                  <Input
                    type="number"
                    min={0}
                    step="0.1"
                    value={ingredient.quantity}
                    onChange={(event) =>
                      setField(ingredient.id, "quantity", Number(event.target.value || 0))
                    }
                    className="border-white/12 bg-[#111f16] text-white"
                  />
                  <select
                    value={ingredient.unit}
                    onChange={(event) =>
                      setField(
                        ingredient.id,
                        "unit",
                        event.target.value as (typeof ingredientUnits)[number],
                      )
                    }
                    className="h-8 rounded-lg border border-white/12 bg-[#111f16] px-2 text-sm text-white"
                  >
                    {ingredientUnits.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                  <label className="inline-flex items-center gap-2 text-xs text-white/70">
                    <input
                      type="checkbox"
                      checked={ingredient.is_from_pantry}
                      onChange={(event) =>
                        setField(ingredient.id, "is_from_pantry", event.target.checked)
                      }
                      className="size-4 rounded border-white/20 bg-transparent"
                    />
                    In pantry
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      setIngredients((previous) => previous.filter((item) => item.id !== ingredient.id))
                    }
                    className="text-white/40 hover:bg-red-500/10 hover:text-red-400"
                    aria-label="Remove ingredient"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIngredients((previous) => [...previous, createBlankIngredient()])}
                className="text-emerald-300 hover:bg-emerald-500/10 hover:text-emerald-200"
              >
                <Plus className="size-4" />
                Add Ingredient
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setOpen(false)}
                  className="text-white/65 hover:bg-white/8 hover:text-white"
                >
                  Cancel
                </Button>
                <Button type="button" onClick={handleSave} disabled={isPending}>
                  {isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
