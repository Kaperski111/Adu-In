import { supabase } from "@/lib/supabase";
import { ResetPasswordForm, resetPasswordSchema } from "@/schema/resetPassword-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

export const useResetPassword = (searchParams: Record<string, string | undefined>) => {
  const router = useRouter();
  const accessToken = searchParams.access_token;
  const refreshToken = searchParams.refresh_token;
  const type = searchParams.type;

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

  useEffect(() => {
    const initRecoverySession = async () => {
      if (type === "recovery" && accessToken && refreshToken) {
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });

        if (error) {
          setShowSameReportModal(true);
        }
      }
    };

    initRecoverySession();
  }, [accessToken, refreshToken, type]);

  const onSubmit = async (data: ResetPasswordForm) => {
    try {
      setIsLoading(true);

      const { error } = await supabase.auth.updateUser({ password: data.password });
      if (error) throw error;

      setShowSuccessModal(true);
    } catch (err: any) {
      setShowSameReportModal(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowSuccessModal(false);
    router.dismissAll();
    router.replace("/(auth)/(login)/page");
  }
  const handleCloseSameReportModal = () => setShowSameReportModal(false);

  return {
    control,
    handleSubmit,
    errors,
    isLoading,
    onSubmit,
    accessToken,
    type,
    showSuccessModal,
    showSameReportModal,
    handleCloseModal,
    handleCloseSameReportModal,
  };
};
