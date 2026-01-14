import { z } from "zod";

export const resetPasswordSchema = z
  .object({
    password: z.string().min(6, "Password minimal 6 karakter"),
    confirmPassword: z.string().min(6, "Konfirmasi password minimal 6 karakter"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password dan konfirmasi harus sama",
    path: ["confirmPassword"], // error akan muncul di field confirmPassword
  });

export type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;
