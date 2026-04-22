import { notFound } from "next/navigation";

import { getCookingSessionById } from "@/actions/cooking";
import { CookingSessionView } from "@/components/cooking/cooking-session-view";

type CookingPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CookingPage({ params }: CookingPageProps) {
  const routeParams = await params;
  const session = await getCookingSessionById(routeParams.id);

  if (!session) {
    notFound();
  }

  return (
    <main className="space-y-6">
      <section>
        <h2 className="text-2xl font-semibold tracking-tight text-white">Cooking: {session.recipe.title}</h2>
        <p className="mt-1 text-sm text-white/55">
          Follow each step, then finish to update your pantry automatically.
        </p>
      </section>

      <CookingSessionView
        sessionId={session.session.id}
        recipeTitle={session.recipe.title}
        initialStatus={session.session.status}
        initialCurrentStep={session.session.current_step}
        steps={session.steps}
      />
    </main>
  );
}
