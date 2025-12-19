import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";

export type TabType = "home" | "report" | "history" | "user" | "update";

export default function useAccUpdate() {
    const [activeTab, setActiveTab] = useState<TabType>("update");
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const onTabPress = (tab: TabType) => setActiveTab(tab);

    async function fetchData() {
        setLoading(true);

        const { data: res, error } = await supabase
        .from("reports_controller")
        .select(`
            id,
            status,
            new_status,
            created_at,
            reports:report_id (
                longitude,
                user_id,
                tanggal,
                created_at,
                updated_at,
                id,
                latitude,
                judul,
                nama_pelapor,
                alamat,
                deskripsi,
                image_url,
                status
            )
        `)
        .eq("status", 0) 
        .order("created_at", { ascending: false })
        .limit(1);

        if (error) {
            console.error("Error fetching data:", error);
            setData([]);
        } else {
            const formattedData = res?.map((item: any) => ({
                ...item.reports,  
                new_status: item.new_status, 
            })) ?? [];

            setData(formattedData);
        }
        setLoading(false);
    }

    useEffect(() => {
        fetchData();

        const channel = supabase
            .channel("report_changes")
            .on("postgres_changes", { event: "INSERT", schema: "public", table: "reports_controller" }, fetchData)
            .on("postgres_changes", { event: "DELETE", schema: "public", table: "reports_controller" }, fetchData)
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
    };
}
