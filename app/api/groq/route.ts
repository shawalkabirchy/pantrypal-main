import { NextResponse } from "next/server";
import { z } from "zod";

import { generateRecipesWithGroq } from "@/lib/groq";

const requestSchema = z.object({
  ingredients: z
    .array(
      z.object({
        name: z.string().min(1),
        quantity: z.number(),
        unit: z.string().min(1),
      }),
    )
    .min(1),
  preferences: z.object({
    preferredCuisines: z.array(z.string()),
    mealType: z.enum(["vegetarian", "non-vegetarian", "any"]),
    specialDiets: z.array(z.string()),
    numberOfServings: z.number().int().min(1).max(10),
  }),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid request payload.",
        },
        { status: 400 },
      );
    }

    const result = await generateRecipesWithGroq(parsed.data);

    return NextResponse.json(result.payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate recipes.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
