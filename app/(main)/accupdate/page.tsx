import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { FlatList, Image, Text, TouchableOpacity, View } from "react-native";
import BottomNavBarAdmin from "../../../components/ui/bottomNavBarAdmin";
import useAccUpdate from "./useAccUpdate";



export default function ReportHistoryPage() {
    const { 
        data, 
        loading, 
        activeTab, 
        onTabPress, 
    } = useAccUpdate();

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
            <View style={{ flex: 1, backgroundColor: "#fff", paddingHorizontal: 16 }}>

                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingHorizontal: 8,
                        paddingTop: 60,
                        paddingBottom: 20,
                        borderBottomWidth: 1,
                        borderBottomColor: "#FFF",
                    }}
                >
                    <TouchableOpacity onPress={() => router.replace("/(main)/homepage/page")} style={{ width: 40 }}>
                        <Ionicons name="arrow-back" size={24} color="#000" />
                    </TouchableOpacity>

                    <Text style={{ fontSize: 18, fontWeight: "700", color: "#000" }}>
                        List Report Update
                    </Text>

                    <View style={{ width: 40 }} />
                </View>

                {loading ? (
                    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                        <Text style={{ color: "#999" }}>Memuat...</Text>
                    </View>
                ) : data.length === 0 ? (
                    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                        <Text style={{ color: "#999" }}>Belum ada update laporan</Text>
                    </View>
                ) : (
                    <FlatList
                        data={data}
                        keyExtractor={(item) => item.id.toString()}
                        contentContainerStyle={{ paddingBottom: 100 }}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                onPress={() => {
                                    router.push({
                                        pathname: "/(main)/accupdate/accupdatedetail/page",
                                        params: { id: item.id }
                                    });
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
                                    <Text style={{ fontSize: 20, color: "#000", fontWeight: 700, marginBottom: 2 }}>{item.judul}</Text>
                                    <View style={{ flexDirection: "row", marginBottom: 2 }}>
                                        <Text style={{ fontSize: 12, color: "#6B7280", fontWeight: 600 }}>
                                            {item.status}
                                        </Text>

                                        <Text style={{ fontSize: 12, color: "#6B7280", fontWeight: 600, marginHorizontal: 6 }}>
                                            →
                                        </Text>

                                        <Text style={{ fontSize: 12, color: "#6B7280", fontWeight: 600 }}>
                                            {item.new_status}
                                        </Text>
                                    </View>
                                    <Text style={{ fontSize: 12, color: "#6B7280", fontWeight: 600, marginBottom: 2 }}>{formatDate(item.created_at)}</Text>
                                    {item.alamat ? (
                                        <Text style={{ fontSize: 12, color: "#6B7280", fontWeight: 600 }}>{item.alamat}</Text>
                                    ) : null}
                                </View>
                            </TouchableOpacity>
                        )}
                    />
                )}

            </View>
            <BottomNavBarAdmin activeTab={activeTab} onTabPress={onTabPress} />
        </>
    );
}
