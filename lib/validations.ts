import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const registerSchema =
  z
    .object({
      fullName: z
        .string()
        .min(2, "Full name must be at least 2 characters.")
        .max(80, "Full name is too long."),
      email: z.email("Please enter a valid email address."),
      password: z
        .string()
        .min(6, "Password must be at least 6 characters.")
        .max(128, "Password is too long."),
      confirmPassword: z.string().min(1, "Please confirm your password."),
    })
    .refine((value) => value.password === value.confirmPassword, {
      path: ["confirmPassword"],
      message: "Passwords do not match.",
    });

export const otpSchema = z.object({
  token: z
    .string()
    .regex(/^\d{6}$/, "Enter the 6-digit code sent to your email."),
});

export const ingredientUnits = [
  "kg",
  "gram",
  "liter",
  "milliliter",
  "pieces",
  "cups",
  "tablespoon",
  "teaspoon",
] as const;

export const ingredientFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Ingredient name is required.")
    .max(120, "Ingredient name is too long."),
  quantity: z.coerce
    .number()
    .finite("Quantity must be a valid number.")
    .min(0, "Quantity cannot be negative.")
    .max(1000000, "Quantity is too large."),
  unit: z.enum(ingredientUnits, {
    error: "Please select a valid unit.",
  }),
});

export const ingredientUpdateSchema = ingredientFormSchema.extend({
  id: z.uuid("Invalid ingredient id."),
});

export const mealTypeOptions = ["vegetarian", "non-vegetarian", "any"] as const;

export const preferencesFormSchema = z.object({
  preferredCuisines: z.array(z.string().trim().min(1)).max(20),
  mealType: z.enum(mealTypeOptions),
  specialDiets: z.array(z.string().trim().min(1)).max(20),
  numberOfServings: z.coerce
    .number()
    .int("Servings must be a whole number.")
    .min(1, "Servings must be at least 1.")
    .max(10, "Servings cannot be more than 10."),
});

export const profileUpdateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80, "Full name is too long."),
  avatarUrl: z
    .string()
    .trim()
    .max(400, "Avatar URL is too long.")
    .refine((value) => {
      if (!value) {
        return true;
      }

      try {
        // Accept only absolute HTTP(S) URLs to avoid invalid avatar strings.
        const parsedUrl = new URL(value);
        return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
      } catch {
        return false;
      }
    }, "Avatar URL must be a valid http or https URL."),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type OtpInput = z.infer<typeof otpSchema>;
export type IngredientFormInput = z.infer<typeof ingredientFormSchema>;
export type IngredientUpdateInput = z.infer<typeof ingredientUpdateSchema>;
export type PreferencesFormInput = z.infer<typeof preferencesFormSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
