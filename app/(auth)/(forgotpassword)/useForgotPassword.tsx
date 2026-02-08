import { supabase } from "@/lib/supabase";
import { ForgotPasswordForm, forgotPasswordSchema } from "@/schema/forgotPassword-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";

export const useForgotPassword = () => {
    const [isLoading, setIsLoading] = useState(false);

    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<ForgotPasswordForm>({
        resolver: zodResolver(forgotPasswordSchema),
    });

    const router = useRouter();
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showSameReportModal, setShowSameReportModal] = useState(false);

    const submitForgotPassword = async (data: ForgotPasswordForm) => {
    try {
            setIsLoading(true);

            const { error } = await supabase.auth.resetPasswordForEmail(
                data.email,
                {
                redirectTo: "testapp://resetpassword/page",
                }
            );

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
        router.replace("/(auth)/(login)/page");
    };

    const handleCloseSameReportModal = () => {
        setShowSameReportModal(false);
    };

  return {
    control,
    handleSubmit,
    errors,
    submitForgotPassword,
    isLoading,
    showSuccessModal,
    showSameReportModal,
    handleCloseModal,
    handleCloseSameReportModal
  };
};
