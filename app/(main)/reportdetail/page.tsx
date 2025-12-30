import SameReportFailModal from "@/components/ui/sameReportFailModal";
import SuccessModal from "@/components/ui/successModal";
import { LaporanStatus } from "@/model/report/report-entity";
import { Picker } from "@react-native-picker/picker";
import { Stack, router } from "expo-router";
import React from "react";
import {
    ActivityIndicator,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import cancelUpdateIcon from "../../../assets/images/cancelUpdateIcon.png";
import editReportIcon from "../../../assets/images/editReportIcon.png";
import useReportDetail from "./useReportDetail";

export default function ReportDetail() {
    const {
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
    } = useReportDetail();


    const imageToShow = form.imageUrl || laporan?.imageUrl || "";

    function formatDateTime(dateStr: string) {
        const d = new Date(dateStr);
        const day = d.getDate();
        const month = d.getMonth() + 1;
        const year = d.getFullYear();
        const hour = d.getHours().toString().padStart(2, "0");
        const minute = d.getMinutes().toString().padStart(2, "0");
        return `${day}/${month}/${year} – ${hour}:${minute}`;
    }

    if (loading || !laporan) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2563EB" />
            </View>
        );
    }


    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <ScrollView style={styles.container}>
                <View style={styles.blueBackground}>
                    <View style={styles.headerRow}>
                        <TouchableOpacity onPress={() => router.back()}>
                            <Text style={styles.backArrow}>‹</Text>
                        </TouchableOpacity>

                        <Text style={styles.headerTitle}>Detail Laporan</Text>

                        {!isEditing ? (
                            <TouchableOpacity onPress={() => setIsEditing(true)}>
                                <Image source={editReportIcon} style={styles.icon} />
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity onPress={cancelEdit}>
                                <Image source={cancelUpdateIcon} style={styles.cancelIcon} />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* IMAGE */}
                    {isEditing ? (
                        <TouchableOpacity disabled={uploadingImage} onPress={takePhoto}>
                            {imageToShow ? (
                                <Image source={{ uri: imageToShow }} style={styles.bgImage} />
                            ) : (
                                <View style={[styles.bgImage, { justifyContent: "center", alignItems: "center" }]}>
                                    <Text style={{ color: "#fff" }}>Ambil Foto</Text>
                                </View>
                            )}
                            <Text style={styles.photoHint}>
                                {uploadingImage ? "Mengunggah..." : "Ambil ulang"}
                            </Text>
                        </TouchableOpacity>
                    ) : (
                        <Image source={{ uri: laporan.imageUrl }} style={styles.bgImage} />
                    )}


                </View>

                {/* CARD */}
                <View style={styles.card}>
                    <Text style={styles.laporanTitle}>{laporan.judul}</Text>

                    {/* Nama Pelapor */}
                    <Text style={styles.label}>Nama Pelapor</Text>
                    <TextInput
                        style={[styles.input]}
                        value={form.namaPelapor}
                        editable={false}
                        pointerEvents="none"
                    // onChangeText={(t) => setForm({ ...form, namaPelapor: t })}
                    />

                    {/* Alamat */}
                    <Text style={styles.label}>Lokasi Kejadian</Text>
                    <TextInput
                        style={[styles.alamat]}
                        editable={false}
                        multiline
                        value={laporan.alamat}
                        pointerEvents="none"
                    />

                    {/* Dibuat Pada */}
                    <Text style={styles.label}>Dibuat Pada</Text>
                    <TextInput
                        style={[styles.input]}
                        editable={false}
                        value={formatDateTime(laporan.tanggal)}
                    />

                    {/* Status Laporan */}
                    <Text style={styles.label}>Status Laporan</Text>
                    <View
                        style={[styles.dropdown, isEditing && { backgroundColor: "#fff" }]}
                    >
                        <Picker
                            enabled={isEditing}
                            selectedValue={form.status}
                            onValueChange={(v) => {
                                // Trigger camera jika status berbeda dari status asli laporan
                                if (v !== laporan.status) {
                                    handleStatusChange(v as LaporanStatus);
                                } else {
                                    // Jika kembali ke status asli, reset form
                                    setForm({ ...form, status: v, imageUrl: laporan.imageUrl });
                                }
                            }}
                        >
                            <Picker.Item label="Pending" value="PENDING" />
                            <Picker.Item label="On Progress" value="ON PROGRESS" />
                            <Picker.Item label="Done" value="DONE" />
                        </Picker>
                    </View>

                    {/* Deskripsi */}
                    <Text style={styles.label}>Deskripsi Laporan</Text>
                    <TextInput
                        style={[styles.description]}
                        multiline
                        value={form.deskripsi}
                        editable={false}
                        pointerEvents="none"
                    // onChangeText={(t) => setForm({ ...form, deskripsi: t })}
                    />

                    {/* Tombol Simpan */}
                    {isEditing && (
                        <TouchableOpacity style={styles.updateBtn} onPress={updateReport}>
                            <Text style={styles.updateBtnText}>Perbarui</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </ScrollView>

            <SuccessModal
                visible={showSuccessModal}
                message="Perubahan berhasil disimpan dan menunggu persetujuan."
                onClose={handleCloseModal}
            />

            <SameReportFailModal
                visible={showSameReportModal}
                message={failMessage || "Terjadi kesalahan"}
                onClose={handleCloseSameReportModal}
            />
        </>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#ffffff" },
    loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        paddingHorizontal: 30,
        marginTop: 30,
        marginBottom: 20,
    },

    blueBackground: {
        backgroundColor: "#2563EB",
        paddingTop: 25,
        paddingBottom: 80,
        alignItems: "center",
    },
    backArrow: {
        fontSize: 26,
        color: "#fff"
    },

    headerTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: "#fff",

    },

    icon: {
        width: 24,
        height: 24
    },
    cancelIcon: {
        width: 50,
        height: 50,
        resizeMode: "contain"
    },

    bgImage: {
        width: 380,
        height: 285,
        borderRadius: 14,
        borderWidth: 2,
        borderColor: "#fff",
        resizeMode: "cover"
    },

    card: {
        marginTop: -40,
        backgroundColor: "#fff",
        padding: 20,
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        minHeight: 600,
    },

    laporanTitle: {
        fontSize: 20,
        fontWeight: "700",
        textAlign: "center",
        marginBottom: 20,
        color: "#000",
    },

    input: {
        backgroundColor: "#e0e0e0",
        borderRadius: 12,
        padding: 15,
        marginBottom: 15,
        fontSize: 14,
        borderWidth: 1,
        borderColor: "#d1d5db",
    },
    alamat: {
        backgroundColor: "#e0e0e0",
        borderRadius: 12,
        padding: 15,
        marginBottom: 15,
        fontSize: 14,
        minHeight: 50,
        borderWidth: 1,
        borderColor: "#d1d5db",
    },
    dropdown: {
        width: "100%",
        backgroundColor: "#e0e0e0",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#d1d5db",
        marginBottom: 15,

    },

    description: {
        backgroundColor: "#e0e0e0",
        borderRadius: 12,
        height: 150,
        padding: 15,
        textAlignVertical: "top",
        borderWidth: 1,
        borderColor: "#d1d5db",
    },

    updateBtn: {
        marginTop: 20,
        backgroundColor: "#2563EB",
        padding: 15,
        borderRadius: 12,
        alignItems: "center",
    },

    updateBtnText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600"
    },
    photoHint: {
        textAlign: "center",
        color: "#fff",
        marginTop: 6,
        fontSize: 14,
        fontWeight: 600
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#000",
        marginBottom: 6,
        marginLeft: 6,
    },

});
