import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import cancelIcon from "../../../assets/images/cancelUpdateIcon.png";
import redTrashIcon from "../../../assets/images/redTrashIcon.png";
import trashIcon from "../../../assets/images/trashIcon.png";
import BottomNavBar from "../../../components/ui/bottomNavBar";
import BottomNavBarAdmin from "../../../components/ui/bottomNavBarAdmin";
import SuccessModal from "../../../components/ui/successModal";
import useReportHistory from "./useReportHistory";



export default function ReportHistoryPage() {
    const {
        data,
        loading,
        activeTab,
        onTabPress,
        setSelectedId,
        setShowConfirm,
        setShowSuccess,
        showConfirm,
        deleteReport,
        showSuccess,
        setIsDeleteMode,
        isDeleteMode,
        isAdmin,
        isSelf,
        setIsSelf
    } = useReportHistory();

    useFocusEffect(
        useCallback(() => {
            onTabPress("history");
        }, [])
    );

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);

        const day = d.getDate().toString().padStart(2, "0");
        const month = (d.getMonth() + 1).toString().padStart(2, "0");
        const year = d.getFullYear();

        const hour = d.getHours().toString().padStart(2, "0");
        const minute = d.getMinutes().toString().padStart(2, "0");

        return `${day}/${month}/${year} - ${hour}.${minute}`;
    };


    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <View
                style={{
                    flex: 1,
                    backgroundColor: "#fff",
                    paddingHorizontal: 16,
                    paddingTop: isAdmin ? 140 : 96,
                }}
            >
                <View style={styles.headerOverlay}>
                    <View style={styles.searchBar}>
                        <TouchableOpacity onPress={() => router.replace("/(main)/homepage/page")} style={{ width: 40 }}>
                            <Ionicons name="arrow-back" size={24} color="#000" />
                        </TouchableOpacity>

                        <Text style={{ fontSize: 18, fontWeight: "700", color: "#000" }}>
                            Riwayat Laporan
                        </Text>

                        <TouchableOpacity onPress={() => setIsDeleteMode(!isDeleteMode)} style={{ width: 40, alignItems: "flex-end" }}>
                            {isDeleteMode ? (
                                <Image source={cancelIcon} style={{ width: 72, height: 24 }} />
                            ) : (
                                <Image source={trashIcon} style={{ width: 24, height: 24 }} />
                            )}
                        </TouchableOpacity>

                        {/* <View style={{ width: 40 }} /> */}
                    </View>

                    {isAdmin && (
                        <View style={styles.filterContainer}>
                            <TouchableOpacity
                                onPress={() => setIsSelf(true)}
                                style={[
                                    styles.filterButton,
                                    isSelf && styles.filterButtonSelected,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.filterButtonText,
                                        isSelf && styles.filterButtonTextSelected,
                                    ]}
                                >
                                    Sendiri
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setIsSelf(false)}
                                style={[
                                    styles.filterButton,
                                    !isSelf && styles.filterButtonSelected,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.filterButtonText,
                                        !isSelf && styles.filterButtonTextSelected,
                                    ]}
                                >
                                    Semua
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {loading ? (
                    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                        <Text style={{ color: "#999" }}>Memuat...</Text>
                    </View>
                ) : data.length === 0 ? (
                    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                        <Text style={{ color: "#999" }}>Belum ada laporan</Text>
                    </View>
                ) : (
                    <FlatList
                        data={data}
                        keyExtractor={(item) => item.id.toString()}
                        contentContainerStyle={{
                            paddingTop: 8,
                            paddingBottom: 140,
                        }}
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                onPress={() => {
                                    if (!isDeleteMode) {
                                        router.push({
                                            pathname: "/(main)/reportdetail/page",
                                            params: { id: item.id }
                                        });

                                    }
                                }}
                                activeOpacity={0.7}
                                style={{
                                    flexDirection: "row",
                                    backgroundColor: "#fff",
                                    borderRadius: 12,
                                    padding: 12,
                                    marginBottom: 10,
                                    marginTop: 10,
                                    borderWidth: 1,
                                    borderColor: "#E3E7EC",
                                }}
                            >

                                <Image source={{ uri: item.image_url }} style={{ width: 100, height: 100, borderRadius: 10 }} />

                                <View style={{ flex: 1, marginLeft: 16, justifyContent: "center" }}>
                                    {isDeleteMode && (
                                        <TouchableOpacity
                                            style={{
                                                position: "absolute",
                                                right: 8,
                                                top: 8,
                                                width: 24,
                                                height: 24,
                                                justifyContent: "center",
                                                alignItems: "center",
                                                zIndex: 10,
                                            }}
                                            onPress={() => {
                                                setSelectedId(item.id);
                                                setShowConfirm(true);
                                            }}
                                        >
                                            <Image source={redTrashIcon} style={{ width: 24, height: 24 }} />
                                        </TouchableOpacity>
                                    )}


                                    <Text style={{ fontSize: 20, color: "#000", fontWeight: 700, marginBottom: 2 }}>{item.judul}</Text>
                                    {isAdmin && (isSelf == false) && (
                                        <Text style={{ fontSize: 12, color: "#6B7280", fontWeight: 600, marginBottom: 2 }}>{item.user?.username}</Text>
                                    )}
                                    <Text style={{ fontSize: 12, color: "#6B7280", fontWeight: 600, marginBottom: 2 }}>{item.status}</Text>
                                    <Text style={{ fontSize: 12, color: "#6B7280", fontWeight: 600, marginBottom: 2 }}>{formatDate(item.created_at)}</Text>
                                    {item.alamat ? (
                                        <Text style={{ fontSize: 12, color: "#6B7280", fontWeight: 600 }}>{item.alamat}</Text>
                                    ) : null}
                                </View>
                            </TouchableOpacity>
                        )}

                    />

                )}
                {showConfirm && (
                    <View style={{
                        position: "absolute", top: 0, bottom: 0, left: 0, right: 0,
                        backgroundColor: "rgba(0,0,0,0.4)",
                        justifyContent: "center", alignItems: "center", paddingHorizontal: 24
                    }}>
                        <View style={{
                            backgroundColor: "#fff",
                            width: "100%", borderRadius: 16, padding: 20, alignItems: "center"
                        }}>
                            <Text style={{ fontSize: 18, fontWeight: "700", marginBottom: 10 }}>Hapus Laporan</Text>
                            <Text style={{ fontSize: 14, color: "#444", textAlign: "center", marginBottom: 20 }}>
                                Apakah kamu yakin untuk menghapus laporan?
                            </Text>

                            <View style={{ flexDirection: "row", gap: 10 }}>
                                <TouchableOpacity
                                    style={{ paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10, borderWidth: 1, borderColor: "#1C64F2" }}
                                    onPress={() => setShowConfirm(false)}
                                >
                                    <Text style={{ color: "#1C64F2", fontWeight: "600" }}>Cancel</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={{ paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10, backgroundColor: "#EF4444" }}
                                    onPress={deleteReport}
                                >
                                    <Text style={{ color: "#fff", fontWeight: "600" }}>Delete</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                )}
                <SuccessModal
                    visible={showSuccess}
                    message={"Laporanmu berhasil\ndihapus!"}
                    onClose={() => {
                        setShowSuccess(false);
                        setIsDeleteMode(false);
                    }}

                />




            </View>
            {isAdmin ? (
                <BottomNavBarAdmin activeTab={activeTab} onTabPress={onTabPress} />)
                : (<BottomNavBar activeTab={activeTab} onTabPress={onTabPress} />)}
        </>
    );
}


const styles = StyleSheet.create({
    headerOverlay: {
        position: "absolute",
        top: 48,
        left: 0,
        right: 0,
        paddingHorizontal: 16,
        zIndex: 10,
    },


    /* Search Bar */
    searchBar: {
        backgroundColor: "#fff",
        borderRadius: 24,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 10,
        elevation: 5,
        justifyContent: "space-between",
    },

    searchInput: {
        flex: 1,
        paddingVertical: 12,
        marginLeft: 6,
    },

    /* Filter */
    filterContainer: {
        flexDirection: "row",
        justifyContent: "center",
        gap: 12,
        marginTop: 12,
    },
    filterButton: {
        minWidth: 100,
        alignItems: "center",
        backgroundColor: "#fff",
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    filterButtonSelected: {
        backgroundColor: "#2563EB",
        borderColor: "#2563EB",
    },

    filterButtonText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#6B7280",
    },
    filterButtonTextSelected: {
        color: "#fff",
    },
});