import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    TextInput,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import useReport from "./useReportDetail";
import editReportIcon from "../../../assets/images/editReportIcon.png";
import cancelUpdateIcon from "../../../assets/images/cancelUpdateIcon.png";
import { LaporanStatus } from "@/model/report/report-entity";
import { Stack } from "expo-router";

export default function ReportDetail() {
    const { laporan, loading, updateReport } = useReport();

    const [isEditing, setIsEditing] = useState(false);

    // Temporary editable local state
    const [form, setForm] = useState({
        namaPelapor: "",
        lokasi: "",
        tanggal: "",
        status: "PENDING" as LaporanStatus,
        deskripsi: "",
    });

    React.useEffect(() => {
        if (laporan) {
            setForm({
                namaPelapor: laporan.namaPelapor,
                lokasi: laporan.lokasi,
                tanggal: laporan.tanggal,
                status: laporan.status,
                deskripsi: laporan.deskripsi,
            });
        }
    }, [laporan]);

    if (loading || !laporan) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2563EB" />
            </View>
        );
    }

    const handleCancel = () => {
        setIsEditing(false);
        setForm({
            namaPelapor: laporan.namaPelapor,
            lokasi: laporan.lokasi,
            tanggal: laporan.tanggal,
            status: laporan.status,
            deskripsi: laporan.deskripsi,
        });
    };

    const handleUpdate = () => {
        updateReport(form);
        setIsEditing(false);
    };


    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <ScrollView style={styles.container}>
                <View style={styles.blueBackground}>
                    <Text style={styles.headerTitle}>Detail Laporan</Text>

                    {/* Edit Icon */}
                    {!isEditing && (
                        <TouchableOpacity
                            style={styles.editIconContainer}
                            onPress={() => setIsEditing(true)}
                        >
                            <Image source={editReportIcon} style={styles.editIcon} />
                        </TouchableOpacity>
                    )}

                    {/* Cancel Update Icon */}
                    {isEditing && (
                        <TouchableOpacity
                            style={styles.cancelUpdateContainer}
                            onPress={handleCancel}
                        >
                            <Image source={cancelUpdateIcon} style={styles.cancelUpdateIcon} />
                        </TouchableOpacity>
                    )}

                    <Image source={{ uri: laporan.imageUrl }} style={styles.bgImage} />
                </View>

                <View style={styles.card}>
                    <Text style={styles.laporanTitle}>Jalan Berlubang</Text>

                    <TextInput
                        style={styles.input}
                        value={form.namaPelapor}
                        editable={isEditing}
                        onChangeText={(t) => setForm({ ...form, namaPelapor: t })}
                    />

                    <TextInput
                        style={styles.input}
                        value={form.lokasi}
                        editable={isEditing}
                        onChangeText={(t) => setForm({ ...form, lokasi: t })}
                    />

                    <TextInput
                        style={styles.input}
                        value={form.tanggal}
                        editable={isEditing}
                        onChangeText={(t) => setForm({ ...form, tanggal: t })}
                    />

                    {/* Status Dropdown */}
                    <View style={styles.dropdown}>
                        <Picker
                            selectedValue={form.status}
                            enabled={isEditing}
                            onValueChange={(val) => setForm({ ...form, status: val })}
                            dropdownIconColor="#333"
                        >
                            <Picker.Item label="PENDING" value="PENDING" />
                            <Picker.Item label="ON PROGRESS" value="ON PROGRESS" />
                            <Picker.Item label="DONE" value="DONE" />
                        </Picker>
                    </View>

                    <TextInput
                        style={styles.description}
                        value={form.deskripsi}
                        editable={isEditing}
                        multiline
                        onChangeText={(t) => setForm({ ...form, deskripsi: t })}
                    />

                    {/* Perbarui Button */}
                    {isEditing && (
                        <TouchableOpacity style={styles.updateBtn} onPress={handleUpdate}>
                            <Text style={styles.updateBtnText}>Perbarui</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#ffffff" },

    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    blueBackground: {
        backgroundColor: "#2563EB",
        paddingTop: 25,
        paddingBottom: 80,
        alignItems: "center",
        position: "relative",
    },

    headerTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: "#fff",
        marginBottom: 20,
    },

    editIconContainer: {
        position: "absolute",
        right: 35,
        top: 30,
    },

    editIcon: {
        width: 24,
        height: 24,
        resizeMode: "contain",
    },

    cancelUpdateContainer: {
        position: "absolute",
        right: 35,
        top: 12,
    },

    cancelUpdateIcon: {
        width: 60,
        height: 60,
        resizeMode: "contain",
    },

    bgImage: {
        width: 320,
        height: 200,
        borderRadius: 14,
        borderWidth: 2,
        borderColor: "#fff",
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
        fontWeight: "600",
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
        color: "#333",
    },

    dropdown: {
        backgroundColor: "#e0e0e0",
        borderRadius: 12,
        marginBottom: 15,
        paddingHorizontal: 6,
    },

    description: {
        backgroundColor: "#e0e0e0",
        borderRadius: 12,
        height: 150,
        padding: 15,
        textAlignVertical: "top",
        fontSize: 14,
        color: "#333",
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
        fontWeight: "600",
    },
});