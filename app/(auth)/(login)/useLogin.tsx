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
            const { data: authData, error } =
                await supabase.auth.signInWithPassword({
                    email: data.email,
                    password: data.password,
            });

            if (error) {
                setFailMessage("Email atau Password ada yang tidak sesuai");
                setShowSameReportModal(true);
                return;
            }

            const session = authData.session;
            const user = authData.user;

            await AsyncStorage.setItem("supabase_session", JSON.stringify(session));

            await AsyncStorage.setItem("currentUser", JSON.stringify(user));

            try {
                const { data: userData, error: userError } = await supabase
                    .from("users")
                    .select("username")
                    .eq("id", user.id)
                    .single();

                if (!userError && userData) {
                    await AsyncStorage.setItem("userUsername", userData.username);
                }
            } catch (err) {
                console.log("Error fetching username on login:", err);
            }

            router.replace("/(main)/homepage/page");

        } catch (err: any) {
            console.log("Supabase Login Error:", err);
            setFailMessage("Login gagal");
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