"use client";
import { supabase } from "@/lib/supabase";
import { SignupInput, signupSchema } from "@/schema/signup-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useForm } from "react-hook-form";

export const useSignup = () => {
  const router = useRouter();
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
    watch,
  } = useForm<SignupInput>({
      resolver: zodResolver(signupSchema),
        defaultValues: {
        email: "",
        username: "",
        password: "",
        confirm: ""
      },
  });

  const email = watch("email");
  const username = watch("username");
  const password = watch("password");
  const confirm = watch("confirm");

  const handleSignup = async (data: SignupInput) => {
    try{
        const { data: authData, error: signUpError } = await supabase.auth.signUp({
            email: data.email,
            password: data.password,
        });

        if (signUpError) {
            console.log("Supabase signup error:", signUpError);
            alert(signUpError.message);
            return;
        }

        const user = authData.user;

        if (!user) {
            alert("Failed to create user");
            return;
        }

        console.log("Auth created:", user.id);

        const { error: insertError } = await supabase
            .from("users")
            .insert({
                id: user.id,               
                email: data.email,
                username: data.username,
                password: data.password,   
                picture: null,
                access_rank: 0,
        });

        if (insertError) {
        console.log("Supabase table insert error:", insertError);
        alert("Failed to save user data");
        return;
        }

        console.log("User saved in table");

        alert("Account created successfully!");

        router.push("/(auth)/(login)/page");
    } catch (err){
      console.log("Firebase Error: ", err);
      alert("Failed to create account");
    }
  };

  return {
    control,
    handleSubmit,
    handleSignup,
    errors,
    email,
    username,
    password,
    confirm,
    setValue,
  };
};