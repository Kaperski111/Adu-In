import { supabase } from "@/lib/supabase";
import { AccUpdateReport, AccUpdateReportInput, LaporanStatus } from "@/model/report/report-entity";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

export default function useReportDetail() {
    const { id } = useLocalSearchParams();
    const [laporan, setLaporan] = useState<AccUpdateReport | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string>("");
    const [shouldNavigateBack, setShouldNavigateBack] = useState(false);
    const [form, setForm] = useState<AccUpdateReportInput>({
        namaPelapor: "",
        judul: "",
        deskripsi: "",
        statusLama: "PENDING",
        statusBaru: "PENDING",
        imageUrlLama: "",
        imageUrlBaru: "",
    });

    const fetchReport = async () => {
        if (!id) return;

        const { data: controller, error: errorController } = await supabase
            .from("reports_controller")
            .select("*")
            .eq("report_id", id)
            .order("created_at", { ascending: false })
            .limit(1)
            .single();

        const { data: report, error: errorReports } = await supabase
            .from("reports")
            .select("*")
            .eq("id", id)
            .maybeSingle();

        if (errorReports) {
            console.error("Error fetching report:", errorReports);
            setLoading(false);
            return;
        }

        const mapped: AccUpdateReport = {
            id: report.id,
            namaPelapor: report.nama_pelapor,
            judul: report.judul,
            location: { latitude: report.latitude, longitude: report.longitude},
            alamat: report.alamat,
            tanggal: report.tanggal,
            deskripsi: report.deskripsi,
            // Gunakan image_url dari report sebagai gambar lama (sebelum update)
            // Jika old_image_url tidak ada, gunakan image_url dari report
            imageUrlLama: controller.old_image_url || report.image_url,
            imageUrlBaru: controller.new_image_url || report.image_url,
            statusLama: controller.old_status as LaporanStatus,
            statusBaru: controller.new_status as LaporanStatus,
        };

        setLaporan(mapped);
        setForm({
            namaPelapor: report.nama_pelapor,
            judul: report.judul,
            deskripsi: report.deskripsi,
            statusLama: controller.old_status,
            statusBaru: controller.new_status,
            // Gunakan image_url dari report sebagai gambar lama jika old_image_url tidak ada
            imageUrlLama: controller.old_image_url || report.image_url,
            imageUrlBaru: controller.new_image_url || report.image_url,
        });
        setLoading(false);
    };

    const acceptReport = async () => {
        if (!id) return;

        setLoading(true);

        const { data: controller, error: controllerError } = await supabase
            .from("reports_controller")
            .select(`
                id,
                report_id,
                old_status,
                new_status,
                new_image_url
            `)
            .eq("report_id", id)
            .order("created_at", { ascending: false })
            .limit(1)
            .single();

        if (controllerError || !controller) {
            console.error("Failed to fetch reports_controller:", controllerError);
            setLoading(false);
            return;
        }

        const { error: updateControllerError } = await supabase
            .from("reports_controller")
            .update({ 
                status: 1,
                approved: true,
             })
            .eq("id", controller.id);

        if (updateControllerError) {
            console.error("Failed to update reports_controller:", updateControllerError);
            setLoading(false);
            return;
        }

        const { error: updateReportError } = await supabase
            .from("reports")
            .update({
                status: controller.new_status,
                image_url: controller.new_image_url,
            })
            .eq("id", controller.report_id);

        if (updateReportError) {
            console.error("Failed to update report:", updateReportError);
            setLoading(false);
            return;
        }

         const { error: deleteDuplicateError } = await supabase
            .from("reports_controller")
            .delete()
            .eq("report_id", controller.report_id)
            .eq("old_status", controller.old_status)
            .eq("new_status", controller.new_status)
            .neq("id", controller.id);

        if (deleteDuplicateError) {
            console.error("Delete duplicate error:", deleteDuplicateError);
            setLoading(false);
            return;
        }

        setLoading(false);
        setSuccessMessage("Update Laporan Telah Disetujui");
        setShowSuccessModal(true);
        setShouldNavigateBack(true); // Flag untuk navigate back setelah modal ditutup
    };

    const rejectReport = async () => {
        if (!id) return;

        setLoading(true);

        // Ambil controller yang spesifik (yang terbaru untuk report_id ini)
        const { data: controller, error: controllerError } = await supabase
            .from("reports_controller")
            .select("id")
            .eq("report_id", id)
            .eq("status", 0) // Hanya yang masih pending
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(); // Gunakan maybeSingle() untuk handle case tidak ada hasil

        if (controllerError) {
            console.error("Failed to fetch reports_controller:", controllerError);
            setLoading(false);
            return;
        }

        // Jika tidak ada controller yang pending, berarti sudah di-handle sebelumnya
        if (!controller) {
            console.log("No pending controller found for this report");
            setLoading(false);
            setSuccessMessage("Berhasil membatalkan pembaharuan");
            setShowSuccessModal(true);
            router.back();
            return;
        }

        // Update status menjadi 2 (rejected) untuk controller yang spesifik
        const { error } = await supabase
            .from("reports_controller")
            .update({ status: 2 })
            .eq("id", controller.id);

        if (error) {
            console.error("Failed to reject report:", error);
            setLoading(false);
            return;
        }

        setLoading(false);

        setSuccessMessage("Berhasil membatalkan pembaharuan");
        setShowSuccessModal(true);
        setShouldNavigateBack(true); // Flag untuk navigate back setelah modal ditutup
    }

    const handleCloseModal = () => {
        setShowSuccessModal(false);
        // Navigate back setelah modal ditutup untuk memberi waktu realtime subscription trigger
        if (shouldNavigateBack) {
            setTimeout(() => {
                router.back();
                setShouldNavigateBack(false);
            }, 200);
        }
    };

    useEffect(() => {
        fetchReport();
    }, []);

    return {
        laporan,
        loading,
        form,
        setForm,
        acceptReport,
        rejectReport,
        handleCloseModal,
        showSuccessModal,
        successMessage
    };
}
