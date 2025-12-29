import { supabase } from "@/lib/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

export function useChangePassword() {
    const router = useRouter();
    const {
        control,
        setValue,
        getValues
    } = useForm(
        {
            defaultValues: {
                password: "",
                confirm: "",
            },
        }
    );

    const [loading, setLoading] = useState(true);
    const [currPassword, setCurrPassword] = useState<string>("");
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showErrorModal, setShowErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");


    const loadUser = async () => {
        try {
            const storedUser = await AsyncStorage.getItem("currentUser");
            if (!storedUser) {
                console.log("No stored user found");
                throw new Error("Failed to load user data");
            }

            const user = JSON.parse(storedUser);
            const userId = user?.id;

            const { data, error } = await supabase
                .from("users")
                .select("password")
                .eq("id", userId)
                .single();

            if (error) {
                console.error("Error fetching user password:", error);
            }

            setCurrPassword(data?.password);

        } catch (error) {
            console.error("Failed to load user profile:", error);
        } finally {
            setLoading(false);
        }
    };

    const resolveUpdate = async () => {
        setLoading(true);

        try {
            const storedUser = await AsyncStorage.getItem("currentUser");
            if (!storedUser) {
                setErrorMessage("Sesi pengguna telah berakhir. Silakan login kembali.");
                setShowErrorModal(true);
                return;
            }

            const user = JSON.parse(storedUser);
            const userId = user?.id;

            const password = getValues("password");
            const confirm = getValues("confirm");

            if (!password || !confirm) {
                setErrorMessage("Password dan konfirmasi tidak boleh kosong.");
                setShowErrorModal(true);
                return;
            }

            if (password !== confirm) {
                setErrorMessage("Password dan konfirmasi harus sama.");
                setShowErrorModal(true);
                return;
            }

            if (password === currPassword) {
                setErrorMessage("Password baru tidak boleh sama dengan password lama.");
                setShowErrorModal(true);
                return;
            }

            const { error: authError } = await supabase.auth.updateUser({
                password,
            });

            if (authError) {
                setErrorMessage(authError.message);
                setShowErrorModal(true);
                return;
            }

            await supabase
                .from("users")
                .update({ password })
                .eq("id", userId);

            await AsyncStorage.removeItem("currentUser");
            await supabase.auth.signOut();

            setShowSuccessModal(true);
        } catch (err) {
            setErrorMessage("Terjadi kesalahan saat memperbarui password.");
            setShowErrorModal(true);
        } finally {
            setLoading(false);
        }
    };


    const backToProfile = () => router.push("/(main)/profile/page");

    const handleCloseModal = () => {
        setShowSuccessModal(false);
        router.replace("/(auth)/(login)/page");
    };

    const handleCloseErrorModal = () => {
        setShowErrorModal(false);
    };


    useEffect(() => {
        loadUser();
    }, []);

    return {
        control,
        loading,
        backToProfile,
        resolveUpdate,
        showSuccessModal,
        handleCloseModal,
        showErrorModal,
        errorMessage,
        handleCloseErrorModal,
    };
}