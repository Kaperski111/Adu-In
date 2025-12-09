import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export type TabType = "home" | "report" | "history" | "user";

export default function useReportHistory() {
    const [activeTab, setActiveTab] = useState<TabType>("history");
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [showConfirm, setShowConfirm] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [isDeleteMode, setIsDeleteMode] = useState(false);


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
        setIsDeleteMode
    };
}
