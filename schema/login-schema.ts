import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().nonempty("Email must be filled").email("Email format not valid"),
  password: z.string().nonempty("Password must be filled"),
});

export type LoginInput = z.infer<typeof loginSchema>;