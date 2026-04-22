"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Minus, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  decrementQuantity,
  deleteIngredient,
  incrementQuantity,
  type IngredientRecord,
} from "@/actions/ingredients";
import { Button } from "@/components/ui/button";
import { EditIngredientDialog } from "@/components/ingredients/edit-ingredient-dialog";

type IngredientsTableProps = {
  ingredients: IngredientRecord[];
};

function quantityBadgeClass(value: number) {
  if (value <= 0) {
    return "bg-red-500/15 text-red-400 ring-1 ring-red-500/20";
  }

  if (value <= 3) {
    return "bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/20";
  }

  return "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/20";
}

export function IngredientsTable({ ingredients }: IngredientsTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editingIngredient, setEditingIngredient] = useState<IngredientRecord | null>(null);

  function handleAdjust(id: string, mode: "inc" | "dec") {
    startTransition(async () => {
      const result =
        mode === "inc" ? await incrementQuantity(id, 1) : await decrementQuantity(id, 1);

      if (!result.success) {
        toast.error(result.error ?? "Could not update quantity.");
        return;
      }

      router.refresh();
    });
  }

  function handleDelete(id: string, name: string) {
    if (!window.confirm(`Delete ${name}?`)) {
      return;
    }

    startTransition(async () => {
      const result = await deleteIngredient(id);

      if (!result.success) {
        toast.error(result.error ?? "Could not delete ingredient.");
        return;
      }

      toast.success("Ingredient deleted.");
      router.refresh();
    });
  }

  if (ingredients.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-white/8 bg-white/2 py-12 text-center">
        <div className="rounded-full bg-emerald-500/10 p-3">
          <Plus className="size-5 text-emerald-400/60" />
        </div>
        <p className="text-sm text-white/50">No ingredients yet.</p>
        <p className="text-xs text-white/30">Add your first ingredient above!</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-2 md:hidden">
        {ingredients.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl border border-white/6 bg-white/3 p-4"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-white/90">{item.name}</p>
              <span
                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${quantityBadgeClass(Number(item.quantity))}`}
              >
                {item.quantity}
              </span>
            </div>

            <p className="mb-3 text-xs text-white/50">Unit: {item.unit}</p>

            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                disabled={isPending}
                onClick={() => handleAdjust(item.id, "inc")}
                aria-label="Increase quantity"
                className="text-white/40 hover:bg-emerald-500/10 hover:text-emerald-400"
              >
                <Plus className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                disabled={isPending}
                onClick={() => handleAdjust(item.id, "dec")}
                aria-label="Decrease quantity"
                className="text-white/40 hover:bg-amber-500/10 hover:text-amber-400"
              >
                <Minus className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                disabled={isPending}
                onClick={() => setEditingIngredient(item)}
                aria-label="Edit ingredient"
                className="text-white/40 hover:bg-sky-500/10 hover:text-sky-400"
              >
                <Pencil className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                disabled={isPending}
                onClick={() => handleDelete(item.id, item.name)}
                aria-label="Delete ingredient"
                className="text-white/40 hover:bg-red-500/10 hover:text-red-400"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </article>
        ))}
      </div>

      <div className="hidden overflow-x-auto rounded-2xl border border-white/6 bg-white/3 md:block">
        <table className="w-full min-w-160 text-left text-sm">
          <thead>
            <tr className="border-b border-white/6">
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-white/40">Name</th>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-white/40">Quantity</th>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-white/40">Unit</th>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-white/40">Actions</th>
            </tr>
          </thead>
          <tbody>
            {ingredients.map((item, index) => (
              <tr
                key={item.id}
                className={`group transition-colors hover:bg-white/3 ${
                  index < ingredients.length - 1 ? "border-b border-white/4" : ""
                }`}
              >
                <td className="px-5 py-3.5 font-medium text-white/90">{item.name}</td>
                <td className="px-5 py-3.5">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${quantityBadgeClass(Number(item.quantity))}`}>
                    {item.quantity}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-white/60">{item.unit}</td>
                <td className="px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      disabled={isPending}
                      onClick={() => handleAdjust(item.id, "inc")}
                      aria-label="Increase quantity"
                      className="text-white/40 hover:bg-emerald-500/10 hover:text-emerald-400"
                    >
                      <Plus className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      disabled={isPending}
                      onClick={() => handleAdjust(item.id, "dec")}
                      aria-label="Decrease quantity"
                      className="text-white/40 hover:bg-amber-500/10 hover:text-amber-400"
                    >
                      <Minus className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      disabled={isPending}
                      onClick={() => setEditingIngredient(item)}
                      aria-label="Edit ingredient"
                      className="text-white/40 hover:bg-sky-500/10 hover:text-sky-400"
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      disabled={isPending}
                      onClick={() => handleDelete(item.id, item.name)}
                      aria-label="Delete ingredient"
                      className="text-white/40 hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingIngredient ? (
        <EditIngredientDialog
          ingredient={editingIngredient}
          onClose={() => setEditingIngredient(null)}
        />
      ) : null}
    </>
  );
}
