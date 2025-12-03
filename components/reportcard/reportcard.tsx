import { ReportDetail } from "@/model/report/report-entity";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

type ReportCardProps = ReportDetail & {
  onPress?: () => void;
};

export default function ReportCard({
  id,
  namaPelapor,
  lokasi,
  tanggal,
  deskripsi,
  imageUrl,
  status,
  onPress,
}: ReportCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image source={{ uri: imageUrl }} style={styles.image} />

      <View style={styles.content}>
        <Text style={styles.title}>{deskripsi}</Text>

        <Text style={styles.status}>{status}</Text>

        <Text style={styles.date}>{tanggal}</Text>

        <Text style={styles.address}>{lokasi}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 16,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 12,
    marginRight: 12,
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
  },
  title: {
    fontSize: 18,
    fontFamily: "PlusJakartaSans",
    fontWeight: "700",
    marginBottom: 4,
  },
  status: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans",
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 6,
  },
  date: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans",
    fontWeight: "400",
    color: "#374151",
    marginBottom: 4,
  },
  address: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans",
    fontWeight: "400",
    color: "#4B5563",
  },
});
