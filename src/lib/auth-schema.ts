import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

// The same five rules as in the API. The register form shows them as a checklist.
export const passwordRules = [
  { label: "8 or more characters", test: /.{8,}/ },
  { label: "A lowercase letter", test: /[a-z]/ },
  { label: "An uppercase letter", test: /[A-Z]/ },
  { label: "A number", test: /\d/ },
  { label: "A symbol, like @ or #", test: /[^A-Za-z0-9]/ },
];

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name").max(60, "Use 60 characters or less"),
    email: z.email("Enter a valid email address").max(120, "This email is too long"),
    password: z
      .string()
      .refine(
        (value) => passwordRules.every((rule) => rule.test.test(value)),
        "The password must follow all the rules below",
      ),
    confirm: z.string(),
  })
  .refine((values) => values.password === values.confirm, {
    path: ["confirm"],
    message: "The two passwords do not match",
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
