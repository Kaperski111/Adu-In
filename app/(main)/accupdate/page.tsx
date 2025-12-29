import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import BottomNavBarAdmin from "../../../components/ui/bottomNavBarAdmin";
import useAccUpdate from "./useAccUpdate";



export default function ReportHistoryPage() {
    const { 
        data, 
        loading, 
        activeTab, 
        onTabPress,
        fetchData, // Ambil fetchData untuk refresh
    } = useAccUpdate();

    useFocusEffect(
        useCallback(() => {
            onTabPress("update");
            // Refresh data saat kembali ke halaman ini dengan delay kecil untuk pastikan realtime subscription sudah trigger
            const timer = setTimeout(() => {
                fetchData();
            }, 100);
            return () => clearTimeout(timer);
        }, [fetchData])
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
                <View style={styles.container}>

                    <View
                        style={styles.header}
                    >
                        <TouchableOpacity onPress={() => router.replace("/(main)/homepage/page")} style={styles.backButton}>
                            <Ionicons name="arrow-back" size={24} color="#000" />
                        </TouchableOpacity>

                        <Text style={styles.headerTitle}>
                            List Report Update
                        </Text>

                    <View style={styles.backButton} />
                </View>

                {loading ? (
                    <View style={styles.center}>
                        <Text style={styles.mutedText}>Memuat...</Text>
                    </View>
                ) : data.length === 0 ? (
                    <View style={styles.center}>
                        <Text style={styles.mutedText}>Belum ada update laporan</Text>
                    </View>
                ) : (
                    <FlatList
                        data={data}
                        keyExtractor={(item) => `${item.id}-${item.controller_id}`}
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
                                style={styles.card}
                            >
                                <Image source={{ uri: item.image_url }} style={styles.image} />
                                <View style={styles.cardContent}>
                                    <Text style={styles.title}>{item.judul}</Text>
                                    <View style={styles.statusRow}>
                                        <Text style={styles.statusText}>
                                            {item.status}
                                        </Text>

                                        <Text style={styles.arrow}>
                                            →
                                        </Text>

                                        <Text style={styles.statusText}>
                                            {item.new_status}
                                        </Text>
                                    </View>
                                    <Text style={styles.metaText}>{formatDate(item.created_at)}</Text>
                                    {item.alamat ? (
                                        <Text style={styles.metaText}>{item.alamat}</Text>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 16,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#FFF",
  },
  backButton: {
    width: 40,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  mutedText: {
    color: "#999",
  },

  listContent: {
    paddingBottom: 100,
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E3E7EC",
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 10,
  },
  cardContent: {
    flex: 1,
    marginLeft: 16,
    justifyContent: "center",
  },
  title: {
    fontSize: 20,
    color: "#000",
    fontWeight: "700",
    marginBottom: 2,
  },
  statusRow: {
    flexDirection: "row",
    marginBottom: 2,
  },
  statusText: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "600",
  },
  arrow: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "600",
    marginHorizontal: 6,
  },
  metaText: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "600",
    marginBottom: 2,
  },
});
