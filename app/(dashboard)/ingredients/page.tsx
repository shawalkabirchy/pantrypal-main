import { AddIngredientForm } from "@/components/ingredients/add-ingredient-form";
import { IngredientsTable } from "@/components/ingredients/ingredients-table";
import { getIngredients } from "@/actions/ingredients";

export default async function IngredientsPage() {
  const ingredients = await getIngredients();

  return (
    <main className="space-y-6">
      <section>
        <h2 className="text-2xl font-semibold tracking-tight text-white">My Ingredients 🥕</h2>
        <p className="mt-1 text-sm text-white/40">
          Track what you have and keep quantities up to date.
        </p>
      </section>

      <AddIngredientForm />

      <IngredientsTable ingredients={ingredients} />
    </main>
  );
}
