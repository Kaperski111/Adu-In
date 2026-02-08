import { supabase } from "@/lib/supabase";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert } from "react-native";
import { LaporanStatus, Report, UpdateReportInput } from "../../../model/report/report-entity";

export default function useReportDetail() {
    const { id } = useLocalSearchParams();
    const [laporan, setLaporan] = useState<Report | null>(null);
    const [originalImageUrl, setOriginalImageUrl] = useState<string>(""); // Simpan imageUrl asli
    const [loading, setLoading] = useState(true);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showSameReportModal, setShowSameReportModal] = useState(false);
    const [failMessage, setFailMessage] = useState<string>("");

    const [form, setForm] = useState<UpdateReportInput>({
        namaPelapor: "",
        judul: "",
        deskripsi: "",
        status: "PENDING",
        imageUrl: "",
    });

    const fetchReport = async () => {
        if (!id) {
            console.error("[fetchReport] No ID provided");
            setLoading(false);
            return;
        }

        // Pastikan id adalah string atau number
        const reportId = typeof id === 'string' ? id : Array.isArray(id) ? id[0] : String(id);

        const { data, error } = await supabase
            .from("reports")
            .select("*")
            .eq("id", reportId)
            .single();

        if (error || !data) {
            setLoading(false);
            return;
        }

        const mapped: Report = {
            id: data.id,
            namaPelapor: data.nama_pelapor,
            judul: data.judul,
            location: { latitude: data.latitude, longitude: data.longitude },
            alamat: data.alamat,
            tanggal: data.tanggal,
            deskripsi: data.deskripsi,
            imageUrl: data.image_url,
            status: data.status as LaporanStatus,
        };

        setLaporan(mapped);
        setOriginalImageUrl(mapped.imageUrl); // Simpan imageUrl asli
        setForm({
            namaPelapor: mapped.namaPelapor,
            judul: mapped.judul,
            deskripsi: mapped.deskripsi,
            status: mapped.status,
            imageUrl: mapped.imageUrl,
        });
        setLoading(false);
    };

    const uploadImage = async (uri: string, reportId: string) => {
        try {
            // Cek apakah user sudah authenticated
            const { data: { user }, error: authError } = await supabase.auth.getUser();
            console.log("[uploadImage] User check:", { user: user?.id, authError });
            
            if (authError || !user) {
                console.error("[uploadImage] User not authenticated:", authError);
                return null;
            }

            // Convert URI foto ke ArrayBuffer untuk upload (React Native compatible)
            console.log("[uploadImage] Fetching image from URI:", uri);
            const response = await fetch(uri);
            const arrayBuffer = await response.arrayBuffer();
            console.log("[uploadImage] ArrayBuffer size:", arrayBuffer.byteLength);
            
            // Generate unique filename dengan path (sama dengan addreport)
            const fileExt = uri.split('.').pop() || 'jpg';
            const fileName = `${user.id}_${Date.now()}.${fileExt}`;
            const filePath = `reports/${fileName}`;
            console.log("[uploadImage] Uploading to path:", filePath);

            // Upload ke Supabase Storage (pakai ArrayBuffer untuk React Native)
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('reports')
                .upload(filePath, arrayBuffer, {
                    contentType: `image/${fileExt}`,
                    upsert: false,
                });

            if (uploadError) {
                console.error("[uploadImage] Upload error:", uploadError);
                console.error("[uploadImage] Error details:", {
                    message: uploadError.message,
                    name: uploadError.name
                });
                // Log lebih detail untuk debugging RLS issue
                if (uploadError.message?.includes("row-level security") || uploadError.message?.includes("RLS")) {
                    console.error("[uploadImage] RLS Policy Error: Pastikan user sudah login dan RLS policy di Supabase Storage bucket 'reports' mengizinkan INSERT untuk authenticated users");
                    console.error("[uploadImage] Current user ID:", user.id);
                }
                return null;
            }

            console.log("[uploadImage] Upload successful:", uploadData);

            // Get public URL dari uploaded file
            const { data: urlData } = supabase.storage
                .from('reports')
                .getPublicUrl(filePath);

            console.log("[uploadImage] Public URL:", urlData.publicUrl);
            return urlData.publicUrl;
        } catch (err) {
            console.error("[uploadImage] General error:", err);
            return null;
        }
    };



    const takePhoto = async () => {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted || !laporan) return;

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.7,
        });

        if (result.canceled) return;

        setUploadingImage(true);

        const uri = result.assets[0].uri;
        const uploadedUrl = await uploadImage(uri, laporan.id);

        setUploadingImage(false);

        if (!uploadedUrl) return;

        setForm(prev => ({ ...prev, imageUrl: uploadedUrl }));
        // Jangan update laporan.imageUrl di takePhoto juga, biarkan tetap asli
    };

    // Handler untuk saat status berubah - trigger camera otomatis
    const handleStatusChange = async (newStatus: LaporanStatus) => {
        if (!laporan) return;

        // Simpan status asli laporan untuk fallback jika user cancel atau upload gagal
        const originalStatus = laporan.status;

        // Set status baru dulu
        setForm(prev => ({ ...prev, status: newStatus }));

        // Request camera permission
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
            Alert.alert("Izin Diperlukan", "Akses kamera diperlukan untuk mengambil foto");
            // Reset status ke status asli jika permission ditolak
            setForm(prev => ({ ...prev, status: originalStatus }));
            return;
        }

        // Launch camera
        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.7,
        });

        // Jika user cancel camera, reset status ke status asli
        if (result.canceled || !result.assets || result.assets.length === 0) {
            setForm(prev => ({ ...prev, status: originalStatus }));
            return;
        }

        // Upload foto baru
        setUploadingImage(true);
        try {
            const uri = result.assets[0]?.uri;
            if (!uri) {
                throw new Error("URI foto tidak ditemukan");
            }
            const uploadedUrl = await uploadImage(uri, laporan.id);
            setUploadingImage(false);

            // Jika upload gagal, show fail modal dan reset status ke status asli
            if (!uploadedUrl) {
                setFailMessage("Gagal mengunggah foto");
                setShowSameReportModal(true);
                setForm(prev => ({ ...prev, status: originalStatus }));
                return;
            }

            // Jika berhasil, set foto baru ke form (tapi jangan update laporan.imageUrl agar old_image_url tetap benar)
            setForm(prev => ({ ...prev, imageUrl: uploadedUrl }));
            // Jangan update laporan.imageUrl agar old_image_url tetap menggunakan imageUrl asli
        } catch (err) {
            console.error("[handleStatusChange] Error during upload:", err);
            setUploadingImage(false);
            setFailMessage("Gagal mengunggah foto");
            setShowSameReportModal(true);
            setForm(prev => ({ ...prev, status: originalStatus }));
        }
    };

    const updateReport = async () => {
        try {
            if (!laporan) return;

            if (
                form.status === laporan.status &&
                form.imageUrl === laporan.imageUrl
            ) return;

            const { data: existingUpdate, error: checkError } = await supabase
                .from("reports_controller")
                .select("id")
                .eq("report_id", laporan.id)
                .eq("old_status", laporan.status)
                .eq("new_status", form.status)
                .eq("status", 0) // Hanya cek yang masih pending (status 0), bukan yang sudah approved (1) atau rejected (2)
                .limit(1)
                .maybeSingle();

            if (checkError) {
                console.error("[updateReport] Error checking existing update:", checkError);
                setFailMessage("Terjadi kesalahan saat memeriksa data");
                setShowSameReportModal(true);
                return;
            }

            if (existingUpdate) {
                setFailMessage("Sudah ada perubahan yang sama dan masih menunggu persetujuan.");
                setShowSameReportModal(true);
                return;
            }

            const payload = {
                report_id: laporan.id,
                // Gunakan originalImageUrl sebagai old_image_url (foto asli sebelum update)
                old_image_url: originalImageUrl || laporan.imageUrl,
                new_image_url: form.imageUrl,
                old_status: laporan.status,
                new_status: form.status,
            };

            const { error } = await supabase
                .from("reports_controller")
                .insert(payload);

            if (error) {
                console.error("[updateReport] Error inserting update:", error);
                setFailMessage("Gagal menyimpan perubahan. Silakan coba lagi.");
                setShowSameReportModal(true);
                return;
            }

            setShowSuccessModal(true);
            setIsEditing(false);
            fetchReport();
        } catch (err) {
            console.error("[updateReport] Unexpected error:", err);
            setFailMessage("Terjadi kesalahan tidak terduga. Silakan coba lagi.");
            setShowSameReportModal(true);
        }
    };

    const cancelEdit = () => {
        if (!laporan) return;
        setIsEditing(false);
        setForm({
            namaPelapor: laporan.namaPelapor,
            judul: laporan.judul,
            deskripsi: laporan.deskripsi,
            status: laporan.status,
            imageUrl: laporan.imageUrl,
        });
    };

    const handleCloseModal = () => {
        setShowSuccessModal(false);
    };

    const handleCloseSameReportModal = () => {
        setShowSameReportModal(false);
        setFailMessage(""); // Reset message saat modal ditutup
    };

    useEffect(() => {
        fetchReport();
    }, []);

    return {
        laporan,
        loading,
        form,
        setForm,
        isEditing,
        setIsEditing,
        uploadingImage,
        takePhoto,
        handleStatusChange,
        updateReport,
        cancelEdit,
        showSuccessModal,
        handleCloseModal,
        showSameReportModal,
        handleCloseSameReportModal,
        failMessage,
    };
}
