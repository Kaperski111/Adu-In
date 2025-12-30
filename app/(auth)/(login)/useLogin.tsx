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
                setFailMessage(error.message || "Email atau Password salah");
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
                    throw new Error("Failed to stringify session or user");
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
            setFailMessage(err?.message || "Login gagal");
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
        isLoading
    };
}