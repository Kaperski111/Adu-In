import { supabase } from "@/lib/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

export type TabType = "home" | "report" | "history" | "user" | "update";

export function useProfile() {

    const [activeTab, setActiveTab] = useState<TabType>("user");
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    //tab function (tab changing)
    const onTabPress = (tab: TabType) => {
        setActiveTab(tab);
    };

    const router = useRouter();
    const {
        control,
        setValue
    } = useForm(
        {
            defaultValues: {
                username: "",
                email: "",
                profilePicture: "",
            },
        }
    );

    const [isAdmin, setIsAdmin] = useState(false);

    const checkIsAdmin = async () => {
        try {
            const storedUser = await AsyncStorage.getItem("currentUser");

            if (!storedUser) {

                setIsAdmin(false);
                return;
            }

            const user = JSON.parse(storedUser);

            const { data, error } = await supabase
                .from("users")
                .select("access_rank")
                .eq("id", user.id)
                .single();

            if (error) {
                console.log(error);
                setIsAdmin(false);
                return;
            }

            setIsAdmin(data.access_rank === 1);
        } catch (error) {
            console.log("Check admin error:", error);
            setIsAdmin(false);
        }
    }

    const [loading, setLoading] = useState(true);
    const loadUser = async () => {
        try {
            const storedUser = await AsyncStorage.getItem("currentUser");
            if (!storedUser) {
                console.log("No stored user found");
                return;
            }

            const user = JSON.parse(storedUser);
            const userId = user?.id;

            const { data, error } = await supabase
                .from("users")
                .select("username, email, picture")
                .eq("id", userId)
                .single();

            if (error) {
                console.error("Error fetching user profile:", error);
            }

            setValue("username", data?.username || "");
            setValue("email", data?.email || "");
            setValue("profilePicture", data?.picture || "");

        } catch (error) {
            console.error("Failed to load user profile:", error);
        } finally {
            setLoading(false);
        }
    };

    const goToEdit = () => router.push("/(main)/profile/edit/page");
    const goToChangePassword = () => router.push("/(main)/profile/changePassword/page");
    const logout = async () => {
        try {
            await supabase.auth.signOut();

            await AsyncStorage.removeItem("currentUser");
            await AsyncStorage.removeItem("userUsername");

            setShowSuccessModal(true);
            // router.replace("/(auth)/(login)/page");
            setTimeout(() => {
                router.dismissAll();
                router.replace("/(auth)/(login)/page");
            }, 300);


        } catch (error) {
            console.log("Logout error:", error);
        }
    };

    useEffect(() => {
        checkIsAdmin();
        loadUser();
    }, []);

    const handleCloseModal = () => {
        setShowSuccessModal(false);
    };

    useEffect(() => {
    });

    return {
        control,
        loading,
        goToEdit,
        goToChangePassword,
        logout,
        activeTab,
        onTabPress,
        isAdmin,
        showSuccessModal,
        handleCloseModal
    };
}