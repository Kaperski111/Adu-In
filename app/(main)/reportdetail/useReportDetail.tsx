import { supabase } from "@/lib/supabase";
import { LaporanStatus, Report, UpdateReportInput } from "@/model/report/report-entity";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

export default function useReportDetail() {
    const { id } = useLocalSearchParams();
    const [laporan, setLaporan] = useState<Report | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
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

        if (error) {
            console.error("Error fetching report:", error);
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
            namaPelapor: data.nama_pelapor,
            judul: data.judul,
            deskripsi: data.deskripsi,
            status: data.status,
            imageUrl: data.image_url,
        });
        setLoading(false);
    };


    async function uploadImage(uri: string) {
        try {
            const response = await fetch(uri);
            const blob = await response.blob();
            const filename = `report_${id}_${Date.now()}.jpg`;

            const { error } = await supabase.storage
                .from("reports")
                .upload(filename, blob, {
                    contentType: "image/jpeg",
                    upsert: true
                });

            if (error) {
                alert("Upload error: " + error.message);
                return null;
            }

            const { data } = supabase.storage
                .from("reports")
                .getPublicUrl(filename);

            return data?.publicUrl ?? null;

        } catch (err) {
            alert("Upload error: " + err);
            return null;
        }
    }

    async function uploadImageRevision(uri: string, id: string) {
        try {
            // Baca gambar sebagai base64
            const base64 =await FileSystem.readAsStringAsync(uri, {
                encoding: "base64",
            });

            const filename = `report_${id}_${Date.now()}.jpg`;

            // Upload ke Supabase
            const { error } = await supabase.storage
                .from("reports")
                .upload(filename, Buffer.from(base64, "base64"), {
                    contentType: "image/jpeg",
                    upsert: true
                });

            if (error) {
                alert("Upload error pas ngestore: " + error.message);
                return null;
            }

            const { data } = supabase.storage
                .from("reports")
                .getPublicUrl(filename);

            return data?.publicUrl ?? null;

        } catch (err) {
            console.error("Upload error:", err);
            alert("Upload error: " + err);
            return null;
        }
    }

    async function takePhoto() {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
            alert("Izin kamera dibutuhkan untuk mengganti foto");
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.7,
        });

        if (!result.canceled) {
            setUploadingImage(true);
            const uri = result.assets[0].uri;

            const uploadedUrl = await uploadImage(uri);
            setUploadingImage(false);

            if (!uploadedUrl) return;

            await supabase.from("reports")
                .update({ image_url: uploadedUrl })
                .eq("id", id);

            setLaporan(prev => prev ? { ...prev, imageUrl: uploadedUrl } : prev);
            setForm(prev => ({ ...prev, imageUrl: uploadedUrl }));
        }

    }

    const updateReport = async () => {
        if (!laporan) return;

        if (form.status === laporan.status && form.imageUrl === laporan.imageUrl) {
            alert("Tidak ada perubahan untuk di-update");
            return;
        }
        
        let newImageUrl = laporan.imageUrl;

        const isNewImage = form.imageUrl && form.imageUrl !== laporan.imageUrl;

        if (isNewImage) {
            const uploadedUrl = await uploadImageRevision(form.imageUrl!, laporan.id);

            if (!uploadedUrl) {
                alert("Gagal upload gambar baru");
                return;
            }

            newImageUrl = uploadedUrl;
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

        if (error) {
            console.error("Error inserting to buffer:", error);
            return;
        }

        alert("Perubahan berhasil disimpan di buffer, menunggu approval.");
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
    };
}
