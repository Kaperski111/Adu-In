import { useState, useEffect } from "react";
import { ReportDetail, LaporanStatus } from "@/model/report/report-entity";

export default function useReport() {
    const [laporan, setLaporan] = useState<ReportDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setTimeout(() => {
            const mockData: ReportDetail = {
                id: "1",
                namaPelapor: "Nama Sementara",
                lokasi: "JL. Sementara",
                tanggal: "10-10-2025 12:00:00",
                status: "PENDING",
                deskripsi: "Deskripsi sementara",
                imageUrl: "Image Sementara",
            };

            setLaporan(mockData);
            setLoading(false);
        }, 600);
    }, []);

    const updateReport = (updated: Partial<ReportDetail>) => {
        if (!laporan) return;
        setLaporan({
            ...laporan,
            ...updated,
        });
    };

    return { laporan, loading, updateReport };
}