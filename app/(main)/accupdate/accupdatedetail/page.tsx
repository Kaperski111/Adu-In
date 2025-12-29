import SuccessModal from "@/components/ui/successModal";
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
import useReportDetail from "./useAccUpdateDetail";

export default function ReportDetail() {
    const {
        laporan,
        loading,
        form,
        acceptReport,
        rejectReport,
        setForm,
        handleCloseModal,
        showSuccessModal,
        successMessage
    } = useReportDetail();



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

                        <Text style={styles.headerTitle}>Detail Update Laporan</Text>

                        <View style={{ width: 24 }} />
                    </View>

                    <View style={styles.imageContainer}>
                        <View>
                            <Text style={styles.label}>Gambar Lama</Text>
                            <Image source={{ uri: laporan.imageUrlLama }} style={styles.bgImage} />
                        </View>

                        <View>
                            <Text style={styles.label}>Gambar Baru</Text>
                            <Image source={{ uri: laporan.imageUrlBaru }} style={styles.bgImage} />
                        </View>
                    </View>


                </View>

                <View style={styles.card}>
                    <Text style={styles.laporanTitle}>{laporan.judul}</Text>

                    <Text style={styles.label}>Status Laporan Lama</Text>
                    <View
                        style={[styles.dropdown]}
                    >
                        <Picker
                            enabled={false}
                            selectedValue={form.statusLama}
                            style={{ backgroundColor: "#e0e0e0" }}
                        >
                            <Picker.Item label="Pending" value="PENDING" />
                            <Picker.Item label="On Progress" value="ON PROGRESS" />
                            <Picker.Item label="Done" value="DONE" />
                        </Picker>
                    </View>
                    <Text style={styles.helperText}>
                        Status laporan sebelum diajukan pembaruan
                    </Text>

                    <Text style={styles.label}>Status Laporan Baru</Text>
                    <View
                        style={[styles.dropdown]}
                    >
                        <Picker
                            enabled={false}
                            selectedValue={form.statusBaru}
                            style={{ backgroundColor: "#e0e0e0" }}
                        >
                            <Picker.Item label="Pending" value="PENDING" />
                            <Picker.Item label="On Progress" value="ON PROGRESS" />
                            <Picker.Item label="Done" value="DONE" />
                        </Picker>
                    </View>
                    <Text style={styles.helperText}>
                        Status laporan yang diajukan untuk diperbarui
                    </Text>

                    <Text style={styles.label}>Nama Pelapor</Text>
                    <TextInput
                        style={[styles.input]}
                        value={form.namaPelapor}
                        editable={false}
                        pointerEvents="none"
                    />

                    <Text style={styles.label}>Lokasi Kejadian</Text>
                    <TextInput
                        style={[styles.alamat]}
                        editable={false}
                        multiline
                        value={laporan.alamat}
                        pointerEvents="none"
                    />

                    <Text style={styles.label}>Dibuat Pada</Text>
                    <TextInput
                        style={[styles.input]}
                        editable={false}
                        value={formatDateTime(laporan.tanggal)}
                    />

                    <Text style={styles.label}>Deskripsi Laporan</Text>
                    <TextInput
                        style={[styles.description]}
                        multiline
                        value={form.deskripsi}
                        editable={false}
                        pointerEvents="none"
                    />

                    <TouchableOpacity style={styles.updateBtn} onPress={acceptReport}>
                        <Text style={styles.buttonText}>Perbarui</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.cancelBtn} onPress={rejectReport}>
                        <Text style={styles.buttonText}>Batalkan</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <SuccessModal
                visible={showSuccessModal}
                message={successMessage}
                onClose={handleCloseModal}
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

    imageContainer: {
        paddingHorizontal: 20,
        width: "100%",
    },
    bgImage: {
        width: "100%",
        height: 200,
        borderRadius: 12,
        borderWidth: 2,
        marginBottom: 20,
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
        marginBottom: 8,
        overflow: "hidden",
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

    cancelBtn: {
        marginTop: 20,
        backgroundColor: "#DC2626",
        padding: 15,
        borderRadius: 12,
        alignItems: "center",
    },

    buttonText: {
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
        color: "#fff",
        marginBottom: 6,
        marginLeft: 6,
    },
    helperText: {
        fontSize: 12,
        color: "#6B7280",
        marginBottom: 12,
        marginLeft: 6,
    },


});
