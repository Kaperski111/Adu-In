import { supabase } from "@/lib/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";

export type TabType = "home" | "report" | "history" | "user" | "update";

export default function useReportHistory() {
    const [activeTab, setActiveTab] = useState<TabType>("history");
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [showConfirm, setShowConfirm] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [isDeleteMode, setIsDeleteMode] = useState(false);
    const [isAdmin, setIsAdmin] = useState<boolean>(false);
    const [isSelf, setIsSelf] = useState<boolean>(false);

    const checkIsAdmin = async () => {
        setLoading(true);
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

            if(data.access_rank === 1){
                setIsAdmin(true);
            }

            setLoading(false);
        } catch (error) {
            console.log("Check admin error:", error);
            setIsAdmin(false);
        }
    }


    const onTabPress = (tab: TabType) => setActiveTab(tab);

    async function fetchData() {
        setLoading(true);
        if(isAdmin){
            if(isSelf == true){
                const storedUser = await AsyncStorage.getItem("currentUser");
                
                if (!storedUser) {
                    throw new Error("No user stored in AsyncStorage");
                }

                const user = JSON.parse(storedUser);
                const userId = user?.id;

                const { data: res } = await supabase
                    .from("reports")
                    .select("*")
                    .eq("user_id", userId)
                    .order("id", { ascending: false });

                setData(res ?? []);
            }else{
                const { data: res, error } = await supabase
                    .from("reports")
                    .select("*, user:users(id, username)")
                    .order("id", { ascending: false });
                    
                    console.log("Cek nama username", res)
                if (error) {
                    console.log("Admin gagal fetch data report:", error);
                    return;
                }

                setData(res ?? []);
            }
            
        }else{
            const storedUser = await AsyncStorage.getItem("currentUser");
            
            if (!storedUser) {
                throw new Error("No user stored in AsyncStorage");
            }

            const user = JSON.parse(storedUser);
            const userId = user?.id;

            const { data: res } = await supabase
            .from("reports")
            .select("*")
            .eq("user_id", userId)
            .order("id", { ascending: false });

            setData(res ?? []);
        }

        setLoading(false);
    }

    async function deleteReport() {
        if (!selectedId) return;

        try {
            const storedUser = await AsyncStorage.getItem("currentUser");
            if (!storedUser) {
                alert("Token user sudah habis!");
                router.replace("/(auth)/(login)/page");
                return;
            }

            const user = JSON.parse(storedUser);

            const { data: report, error } = await supabase
                .from("reports")
                .select("user_id")
                .eq("id", selectedId)
                .single();

            if (error || !report) {
                console.log("Failed to fetch report:", error);
                return;
            }

            const isMaker = report.user_id === user.id;
            const isAllowed = isAdmin || isMaker;

            if (!isAllowed) {
                alert("Tak ada izin untuk mendelete laporan tersebut!");
                return;
            }

            const { error: controllerError } = await supabase
            .from("reports_controller")
            .delete()
            .eq("report_id", selectedId);

            if (controllerError) {
                console.log("Delete controller gagal:", controllerError);
                return;
            }

            const { error: reportError } = await supabase
                .from("reports")
                .delete()
                .eq("id", selectedId);

            if (reportError) {
                console.log("Delete report gagal:", reportError);
                return;
            }

            setShowConfirm(false);
            setShowSuccess(true);
            fetchData();
        } catch (error) {
            console.log("Delete report catch gagal:", error);
        }
    }

    useEffect(() => {
        checkIsAdmin();
    }, []);

    useEffect(() => {
        fetchData();
    }, [isAdmin, isSelf]);

    useEffect(() => {

        const channel = supabase
            .channel("report_changes")
            .on("postgres_changes", { event: "INSERT", schema: "public", table: "reports" }, fetchData)
            .on("postgres_changes", { event: "DELETE", schema: "public", table: "reports" }, fetchData)
            .subscribe();

        return () => {
            void supabase.removeChannel(channel);
        };
    }, []);

    return {
        data,
        loading,
        activeTab,
        onTabPress,
        showConfirm,
        setShowConfirm,
        showSuccess,
        setShowSuccess,
        setSelectedId,
        deleteReport,
        isDeleteMode,
        setIsDeleteMode,
        isAdmin,
        isSelf,
        setIsSelf
    };
}
