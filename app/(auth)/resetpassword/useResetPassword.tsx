import { supabase } from "@/lib/supabase";
import { ResetPasswordForm, resetPasswordSchema } from "@/schema/resetPassword-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "react-native";

export const useResetPassword = (searchParams: Record<string, string | undefined>) => {
  const router = useRouter();
  const accessToken = searchParams.access_token;
  const type = searchParams.type;

  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showSameReportModal, setShowSameReportModal] = useState(false);

  // React Hook Form dengan Zod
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

  // Event PASSWORD_RECOVERY agar session ready
  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        console.log("Recovery session siap");
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Submit handler
  const onSubmit = async (data: ResetPasswordForm) => {
    try {
      setIsLoading(true);

      const { error } = await supabase.auth.updateUser({ password: data.password });
      if (error) throw error;

      setShowSuccessModal(true);
    } catch (err: any) {
      Alert.alert("Gagal", err.message);
      setShowSameReportModal(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseModal = () => setShowSuccessModal(false);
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
