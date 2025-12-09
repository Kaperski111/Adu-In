import { supabase } from "@/lib/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

export type TabType = "home" | "report" | "history" | "user";

export function useProfile() {

    const [activeTab, setActiveTab] = useState<TabType>("user");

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
    const backToMain = () => router.push("/(main)/homepage/page");

    useEffect(() => {
        loadUser();
    }, []);

    return {
        control,
        loading,
        goToEdit,
        goToChangePassword,
        backToMain,
        activeTab,
        onTabPress
    };
}