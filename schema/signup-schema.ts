import { z } from "zod";

export const signupSchema = z
  .object({
    email: z.string().nonempty("Email must be filled").email("Email format not valid"),
    username: z.string().nonempty("Username must be filled"),
    password: z.string().nonempty("Password must be filled"),
    confirm: z.string().nonempty("Password Confirmation must be filled"),
  })
  .refine((data) => data.password === data.confirm, {
    message: "Password tidak sama",
    path: ["confirm"], 
  });

export type SignupInput = z.infer<typeof signupSchema>;