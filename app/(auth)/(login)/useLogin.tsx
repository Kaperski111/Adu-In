import { LoginInput, loginSchema } from "@/schema/login-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { supabase } from "../../../lib/supabase";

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
    const [isLoading, setIsLoading] = useState(false);


    const validateLogin = async (data: LoginInput) => {
        if (isLoading) return; // Prevent double submit
        
        try {
            setIsLoading(true);
            
            if (!data || !data.email || !data.password) {
                setFailMessage("Email dan password harus diisi");
                setShowSameReportModal(true);
                setIsLoading(false);
                return;
            }

            const email = data.email?.trim();
            const password = data.password;

            if (!email || !password) {
                setFailMessage("Email dan password harus diisi");
                setShowSameReportModal(true);
                setIsLoading(false);
                return;
            }

            const { data: authData, error } =
                await supabase.auth.signInWithPassword({
                    email: email,
                    password: password,
            });

            if (error) {
                console.log("Login error:", error);
                // Translate common Supabase error messages to Indonesian
                let errorMsg = "Email atau Password salah";
                if (error.message) {
                    if (error.message.includes("Invalid login credentials") || error.message.includes("invalid")) {
                        errorMsg = "Email atau Password salah";
                    } else if (error.message.includes("Email not confirmed")) {
                        errorMsg = "Email belum dikonfirmasi";
                    } else if (error.message.includes("User not found")) {
                        errorMsg = "User tidak ditemukan";
                    } else {
                        errorMsg = "Email atau Password salah";
                    }
                }
                setFailMessage(errorMsg);
                setShowSameReportModal(true);
                setIsLoading(false);
                return;
            }

            if (!authData || !authData.session || !authData.user) {
                setFailMessage("Login gagal: Respon tidak valid");
                setShowSameReportModal(true);
                setIsLoading(false);
                return;
            }

            const session = authData.session;
            const user = authData.user;

            if (!session || !user) {
                setFailMessage("Login gagal: Data session atau user tidak ditemukan");
                setShowSameReportModal(true);
                setIsLoading(false);
                return;
            }

            try {
                const sessionString = JSON.stringify(session);
                const userString = JSON.stringify(user);
                
                if (!sessionString || !userString) {
                    throw new Error("Gagal memproses data session");
                }
                
                await AsyncStorage.setItem("supabase_session", sessionString);
                await AsyncStorage.setItem("currentUser", userString);
            } catch (storageError: any) {
                console.log("Storage error:", storageError);
                setFailMessage(storageError?.message || "Gagal menyimpan session");
                setShowSameReportModal(true);
                setIsLoading(false);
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
                setIsLoading(false);
                // Use setTimeout to ensure state updates complete before navigation
                setTimeout(() => {
                    router.replace("/(main)/homepage/page");
                }, 100);
            } catch (routerError: any) {
                console.log("Router error:", routerError);
                setFailMessage(routerError?.message || "Gagal melakukan navigasi");
                setShowSameReportModal(true);
                setIsLoading(false);
            }

        } catch (err: any) {
            console.log("Supabase Login Error:", err);
            // Translate error messages to Indonesian
            let errorMsg = "Login gagal";
            if (err?.message) {
                if (err.message.includes("stringify")) {
                    errorMsg = "Gagal memproses data session";
                } else if (err.message.includes("Invalid login credentials") || err.message.includes("invalid")) {
                    errorMsg = "Email atau Password salah";
                } else {
                    errorMsg = "Login gagal";
                }
            }
            setFailMessage(errorMsg);
            setShowSameReportModal(true);
            setIsLoading(false);
        }
    }

    const handleCloseModal = () => {
        setShowSuccessModal(false);
    };

    const handleCloseSameReportModal = () => {
        setShowSameReportModal(false);
    };

    const handleForgotPassword = () => {
        router.push("/(auth)/(forgotpassword)/page");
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
        handleCloseSameReportModal,
        isLoading,
        handleForgotPassword
    };
}