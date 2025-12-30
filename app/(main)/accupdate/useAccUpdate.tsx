import { supabase } from "@/lib/supabase";
import { useCallback, useEffect, useState } from "react";

export type TabType = "home" | "report" | "history" | "user" | "update";

export default function useAccUpdate() {
    const [activeTab, setActiveTab] = useState<TabType>("update");
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const onTabPress = (tab: TabType) => setActiveTab(tab);

    const fetchData = useCallback(async () => {
        try {
            console.log("[useAccUpdate] Starting fetchData...");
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
            .order("created_at", { ascending: false });

            console.log("[useAccUpdate] Query result:", { res, error });

            if (error) {
                console.error("[useAccUpdate] Error fetching data:", error);
                setData([]);
                setLoading(false);
                return;
            }

            // Handle jika res null atau undefined
            if (!res) {
                console.log("[useAccUpdate] No data returned");
                setData([]);
                setLoading(false);
                return;
            }

            const formattedData = res.map((item: any) => {
                // Handle jika reports null atau undefined
                if (!item || !item.reports) {
                    return null;
                }
                return {
                    ...item.reports,  
                    new_status: item.new_status,
                    controller_id: item.id, // Tambahkan controller_id untuk tracking
                    controller_created_at: item.created_at, // Untuk sorting
                };
            }).filter((item: any) => item !== null);

            // Deduplicate: hanya ambil 1 entry per report_id (yang terbaru berdasarkan controller_created_at)
            const uniqueData = formattedData.reduce((acc: any[], current: any) => {
                const existing = acc.find((item: any) => item.id === current.id);
                if (!existing) {
                    acc.push(current);
                } else {
                    // Jika ada duplicate, ambil yang controller_created_at lebih baru
                    const existingDate = new Date(existing.controller_created_at);
                    const currentDate = new Date(current.controller_created_at);
                    if (currentDate > existingDate) {
                        const index = acc.indexOf(existing);
                        acc[index] = current;
                    }
                }
                return acc;
            }, []);

            console.log("[useAccUpdate] Setting data:", uniqueData.length, "items");
            setData(uniqueData);
        } catch (err) {
            console.error("[useAccUpdate] Error processing data:", err);
            setData([]);
        } finally {
            console.log("[useAccUpdate] Setting loading to false");
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();

        const channel = supabase
            .channel("report_changes")
            .on("postgres_changes", { event: "INSERT", schema: "public", table: "reports_controller" }, fetchData)
            .on("postgres_changes", { event: "UPDATE", schema: "public", table: "reports_controller" }, fetchData)
            .on("postgres_changes", { event: "DELETE", schema: "public", table: "reports_controller" }, fetchData)
            .subscribe();

        return () => {
            void supabase.removeChannel(channel);
        };
    }, [fetchData]);


    return {
        data,
        loading,
        activeTab,
        onTabPress,
        fetchData, // Expose fetchData untuk manual refresh
    };
}
