"use client";

import { supabase } from "@/lib/supabase";
import { SignupInput, signupSchema } from "@/schema/signup-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useState } from "react";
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
      confirm: "",
    },
  });

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showSameReportModal, setShowSameReportModal] = useState(false);

  const email = watch("email");
  const username = watch("username");
  const password = watch("password");
  const confirm = watch("confirm");

  const handleSignup = async (data: SignupInput) => {
    try {
      const { data: existingUser } = await supabase
        .from("users")
        .select("id")
        .eq("email", data.email)
        .single();

      if (existingUser) {
        setErrorMessage("Email sudah terdaftar");
        setShowSameReportModal(true);
        return;
      }

      const { data: authData, error: signUpError } =
        await supabase.auth.signUp({
          email: data.email,
          password: data.password,
        });

      if (signUpError) {
        setErrorMessage(signUpError.message);
        setShowSameReportModal(true);
        return;
      }


      const user = authData.user;
      if (!user) {
        setErrorMessage("Gagal dalam pembuatan user");
        setShowSameReportModal(true);
        return;
      }


      const { error: insertError } = await supabase.from("users").insert({
        id: user.id,
        email: data.email,
        username: data.username,
        password: data.password,
        picture: null,
        access_rank: 0,
      });

      if (insertError) {
        setErrorMessage("Gagal menyimpan data pengguna");
        setShowSameReportModal(true);
        return;
      }


      setShowSuccessModal(true);
    } catch (err) {
      console.log("Supabase Error:", err);
      setErrorMessage("Terjadi kesalahan. Silakan coba kembali.");
      setShowSameReportModal(true);
    }
  };

  const handleCloseModal = () => {
    setShowSuccessModal(false);
    router.replace("/(auth)/(login)/page");
  };

  const handleCloseSameReportModal = () => {
    setShowSameReportModal(false);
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
    showSuccessModal,
    handleCloseModal,
    showSameReportModal,
    handleCloseSameReportModal,
    errorMessage,
  };
};
