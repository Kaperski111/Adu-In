import { supabase } from "@/lib/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";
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
    const [isAdmin, setIsAdmin] = useState(false);

  const checkIsAdmin = async () => {
    try {
      const storedUser = await AsyncStorage.getItem("currentUser");

      if (!storedUser) {
        setIsAdmin(false);
        return;
      }

      const user = JSON.parse(storedUser);

      const accessRank =
        user?.user_metadata?.access_rank; // sesuaikan kalau beda

      if (accessRank === 1) {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    } catch (error) {
      console.log("Check admin error:", error);
      setIsAdmin(false);
    }
  }


    const onTabPress = (tab: TabType) => setActiveTab(tab);

    async function fetchData() {
        setLoading(true);
        const { data: res } = await supabase
            .from("reports")
            .select("*")
            .order("id", { ascending: false });

        setData(res ?? []);
        setLoading(false);
    }

    async function deleteReport() {
        if (!selectedId) return;
        await supabase.from("reports").delete().eq("id", selectedId);
        setShowConfirm(false);
        setShowSuccess(true);

        fetchData();
    }


    useEffect(() => {
        fetchData();

        const channel = supabase
            .channel("report_changes")
            .on("postgres_changes", { event: "INSERT", schema: "public", table: "reports" }, fetchData)
            .on("postgres_changes", { event: "DELETE", schema: "public", table: "reports" }, fetchData)
            .subscribe();

        return () => {
            void supabase.removeChannel(channel);
        };
    }, []);

    useEffect(() => {
        checkIsAdmin();
    })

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
        isAdmin
    };
}
