import Groq from "groq-sdk";
import { z } from "zod";

const generatedRecipeIngredientSchema = z.object({
  name: z.string().min(1),
  quantity: z.coerce.number(),
  unit: z.string().min(1),
  is_from_pantry: z.boolean(),
});

const generatedRecipeStepSchema = z.object({
  step_number: z.coerce.number().int().min(1),
  instruction: z.string().min(1),
  ingredients_used: z.preprocess((value) => {
    if (Array.isArray(value)) {
      return value
        .map((item) => {
          if (typeof item === "string") {
            return item.trim();
          }

          if (item && typeof item === "object" && "name" in item) {
            return String((item as { name: unknown }).name).trim();
          }

          return String(item).trim();
        })
        .filter(Boolean)
        .join(", ");
    }

    if (value === undefined || value === null) {
      return "";
    }

    return String(value).trim();
  }, z.string()),
  time_minutes: z.preprocess(
    (value) => (value === undefined || value === null ? 0 : value),
    z.coerce.number().int().min(0),
  ),
});

const generatedRecipeSchema = z.object({
  title: z.string().min(1),
  short_description: z.string().min(1),
  category: z.string().min(1),
  cook_time_minutes: z.coerce.number().int().min(1),
  servings: z.coerce.number().int().min(1),
  calories_per_serving: z.coerce.number().min(0),
  protein_per_serving: z.coerce.number().min(0),
  carbs_per_serving: z.coerce.number().min(0),
  fat_per_serving: z.coerce.number().min(0),
  ingredients: z.array(generatedRecipeIngredientSchema).min(1),
  steps: z.array(generatedRecipeStepSchema).min(1),
});

export const generatedRecipesPayloadSchema = z.object({
  recipes: z.array(generatedRecipeSchema).min(1).max(6),
});

export type GroqRecipePayload = z.infer<typeof generatedRecipesPayloadSchema>;

export type GroqIngredientInput = {
  name: string;
  quantity: number;
  unit: string;
};

export type GroqPreferencesInput = {
  preferredCuisines: string[];
  mealType: "vegetarian" | "non-vegetarian" | "any";
  specialDiets: string[];
  numberOfServings: number;
};

function getGroqClient() {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("Missing GROQ_API_KEY environment variable.");
  }

  return new Groq({ apiKey });
}

function buildRecipePrompt(input: {
  ingredients: GroqIngredientInput[];
  preferences: GroqPreferencesInput;
}) {
  const ingredientList = input.ingredients
    .map((ingredient) => `- ${ingredient.quantity} ${ingredient.unit} ${ingredient.name}`)
    .join("\n");

  const cuisines =
    input.preferences.preferredCuisines.length > 0
      ? input.preferences.preferredCuisines.join(", ")
      : "No specific cuisine preference";

  const diets =
    input.preferences.specialDiets.length > 0
      ? input.preferences.specialDiets.join(", ")
      : "No special diet constraints";

  return [
    "Generate 4 to 6 practical home-cooking recipes.",
    "Return only valid JSON.",
    "Do not return markdown, backticks, or any text before/after JSON.",
    "Top-level object must be: { \"recipes\": [...] }.",
    "Each recipe must include exactly these keys:",
    "title, short_description, category, cook_time_minutes, servings, calories_per_serving, protein_per_serving, carbs_per_serving, fat_per_serving, ingredients, steps.",
    "Each ingredient item must include: name, quantity, unit, is_from_pantry.",
    "Each step item must include: step_number, instruction, ingredients_used, time_minutes.",
    "ingredients_used must be a single comma-separated string, not an array.",
    "time_minutes must always be an integer >= 0.",
    "Use pantry ingredients first. If extras are required, include them with is_from_pantry=false.",
    "Keep instructions concise and realistic.",
    "",
    "Pantry ingredients:",
    ingredientList,
    "",
    `Meal type: ${input.preferences.mealType}`,
    `Preferred cuisines: ${cuisines}`,
    `Special diets: ${diets}`,
    `Target servings: ${input.preferences.numberOfServings}`,
    "",
    "Allowed categories: Main Course, Side Dish, Soup, Dessert, Drink, Snack.",
  ].join("\n");
}

function parseModelJson(content: string) {
  const trimmed = content.trim();

  if (trimmed.startsWith("```")) {
    const withoutFenceStart = trimmed.replace(/^```(?:json)?\s*/i, "");
    const withoutFenceEnd = withoutFenceStart.replace(/\s*```$/, "");
    return withoutFenceEnd.trim();
  }

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");

  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }

  return trimmed;
}

export async function generateRecipesWithGroq(input: {
  ingredients: GroqIngredientInput[];
  preferences: GroqPreferencesInput;
}) {
  const client = getGroqClient();

  const request = {
    model: "llama-3.1-8b-instant",
    temperature: 0.3,
    messages: [
      {
        role: "system",
        content:
          "You are PantryPAL recipe engine. Produce only structured recipe data following the schema.",
      },
      {
        role: "user",
        content: buildRecipePrompt(input),
      },
    ],
  } as const;

  let response;

  try {
    response = await client.chat.completions.create({
      ...request,
      response_format: {
        type: "json_object",
      },
    });
  } catch (error) {
    if (
      error instanceof Groq.APIError &&
      error.status === 400 &&
      /response format/i.test(error.message)
    ) {
      response = await client.chat.completions.create(request);
    } else {
      throw error;
    }
  }

  const rawContent = response.choices[0]?.message?.content;

  if (!rawContent) {
    throw new Error("Groq returned an empty response.");
  }

  let parsedJson: unknown;

  try {
    parsedJson = JSON.parse(parseModelJson(rawContent));
  } catch {
    throw new Error("Groq returned non-JSON output. Please retry generation.");
  }

  const validated = generatedRecipesPayloadSchema.parse(parsedJson);

  return {
    payload: validated,
    rawResponse: parsedJson,
  };
}
