import { supabase } from "@/lib/supabase";
import { LoginInput, loginSchema } from "@/schema/login-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";

export const useLogin = () => {
    const router = useRouter();

    const {
        control,
        handleSubmit,
        setValue,
        formState: { errors },
        watch,
    } = useForm<LoginInput>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
        email: "",
        password: "",
        },
    });
    const [showSuccessModal, setShowSuccessModal] = useState(false);
      const [showSameReportModal, setShowSameReportModal] = useState(false);
      const [failMessage, setFailMessage] = useState<string>("");


    const validateLogin = async (data: LoginInput) => {
        try {
            if (!data.email || !data.password) {
                setFailMessage("Email and password are required");
                setShowSameReportModal(true);
                return;
            }

            const { data: authData, error } =
                await supabase.auth.signInWithPassword({
                    email: data.email.trim(),
                    password: data.password,
            });

            if (error) {
                console.log("Login error:", error);
                setFailMessage(error.message || "Email or Password is incorrect");
                setShowSameReportModal(true);
                return;
            }

            if (!authData || !authData.session || !authData.user) {
                setFailMessage("Login failed: Invalid response");
                setShowSameReportModal(true);
                return;
            }

            const session = authData.session;
            const user = authData.user;

            try {
                await AsyncStorage.setItem("supabase_session", JSON.stringify(session));
                await AsyncStorage.setItem("currentUser", JSON.stringify(user));
            } catch (storageError) {
                console.log("Storage error:", storageError);
                setFailMessage("Failed to save session");
                setShowSameReportModal(true);
                return;
            }

            try {
                const { data: userData, error: userError } = await supabase
                    .from("users")
                    .select("username")
                    .eq("id", user.id)
                    .single();

                if (!userError && userData && userData.username) {
                    await AsyncStorage.setItem("userUsername", userData.username);
                }
            } catch (err) {
                console.log("Error fetching username on login:", err);
                // Don't block login if username fetch fails
            }

            try {
                router.replace("/(main)/homepage/page");
            } catch (routerError) {
                console.log("Router error:", routerError);
                setFailMessage("Failed to navigate");
                setShowSameReportModal(true);
            }

        } catch (err: any) {
            console.log("Supabase Login Error:", err);
            setFailMessage(err?.message || "Login failed");
            setShowSameReportModal(true);
        }
    }

    const handleCloseModal = () => {
        setShowSuccessModal(false);
    };

    const handleCloseSameReportModal = () => {
        setShowSameReportModal(false);
    };

    return{
        validateLogin,
        control,
        handleSubmit,
        setValue,
        errors,
        showSuccessModal,
        showSameReportModal,
        failMessage,
        handleCloseModal,
        handleCloseSameReportModal
    };
}