import { z } from "zod";

export const forgotPasswordSchema = z.object({
  email: z.string().email("Email tidak valid"),
});

export type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;