import { supabase } from "@/lib/supabase";
import { ResetPasswordForm, resetPasswordSchema } from "@/schema/resetPassword-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

export const useResetPassword = () => {
  const router = useRouter();
  const hasProcessedRef = useRef(false);

  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showSameReportModal, setShowSameReportModal] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const normalizeParam = (param?: string | string[]) => {
    if (!param) return null;
    return Array.isArray(param) ? param[0] : param;
  };

  const handleRecoveryLink = async (url: string, source: "cold" | "runtime") => {

    if (hasProcessedRef.current) {
      return;
    }

    const parsed = Linking.parse(url);
    
    const rawType = parsed.queryParams?.type;
    const rawToken = parsed.queryParams?.token;

    const type = normalizeParam(rawType);
    const token = normalizeParam(rawToken);


    if (type !== "recovery" || !token) {
      return;
    }

    hasProcessedRef.current = true;

    const { error } = await supabase.auth.exchangeCodeForSession(token);

    if (error) {
      setShowSameReportModal(true);
      return;
    }

  };

  useEffect(() => {
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleRecoveryLink(url, "cold");
      }
    });
  }, []);

  useEffect(() => {
    const sub = Linking.addEventListener("url", ({ url }) => {
      handleRecoveryLink(url, "runtime");
    });

    return () => sub.remove();
  }, []);

  const onSubmit = async (data: ResetPasswordForm) => {
    try {
      setIsLoading(true);

      const { error } = await supabase.auth.updateUser({
        password: data.password,
      });

      if (error) {
        throw error;
      }

      setShowSuccessModal(true);
    } catch {
      setShowSameReportModal(true);
    } finally {
      setIsLoading(false);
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
    errors,
    isLoading,
    onSubmit,
    showSuccessModal,
    showSameReportModal,
    handleCloseModal,
    handleCloseSameReportModal,
  };
};
