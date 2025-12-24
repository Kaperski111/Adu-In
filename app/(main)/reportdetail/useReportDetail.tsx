import { supabase } from "@/lib/supabase";
import { LaporanStatus, Report, UpdateReportInput } from "@/model/report/report-entity";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

export default function useReportDetail() {
    const { id } = useLocalSearchParams();
    const [laporan, setLaporan] = useState<Report | null>(null);
    const [loading, setLoading] = useState(true);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showSameReportModal, setShowSameReportModal] = useState(false);

    const [form, setForm] = useState<UpdateReportInput>({
        namaPelapor: "",
        judul: "",
        deskripsi: "",
        status: "PENDING",
        imageUrl: "",
    });

    const fetchReport = async () => {
        if (!id) return;

        const { data, error } = await supabase
            .from("reports")
            .select("*")
            .eq("id", id)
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
        const response = await fetch(uri);
        const blob = await response.blob();

        const filename = `report_${reportId}_${Date.now()}.jpg`;

        const { error } = await supabase.storage
            .from("reports")
            .upload(filename, blob, {
                contentType: "image/jpeg",
                upsert: true,
            });

        if (error) return null;

        const { data } = supabase.storage
            .from("reports")
            .getPublicUrl(filename);

        return data.publicUrl;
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
        setLaporan(prev => prev ? { ...prev, imageUrl: uploadedUrl } : prev);
    };

    const updateReport = async () => {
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
            .eq("status", 1)
            .limit(1)
            .maybeSingle();

        if (checkError) {
            alert("Error pengecekan");
            return;
        }

        if (existingUpdate) {
            setShowSameReportModal(true);
            return;
        }

        const payload = {
            report_id: laporan.id,
            old_image_url: laporan.imageUrl,
            new_image_url: form.imageUrl,
            old_status: laporan.status,
            new_status: form.status,
        };

        const { error } = await supabase
            .from("reports_controller")
            .insert(payload);

        if (error) return;

        setShowSuccessModal(true);
        setIsEditing(false);
        fetchReport();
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
        updateReport,
        cancelEdit,
        showSuccessModal,
        handleCloseModal,
        showSameReportModal,
        handleCloseSameReportModal,
    };
}
