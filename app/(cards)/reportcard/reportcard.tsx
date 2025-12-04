import { Report } from "@/model/report/report-entity";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

type ReportCardProps = Report & {
  onPress?: () => void;
};

export default function ReportCard({
  id,
  judul,
  imageUrl,
  status,
  tanggal,
  alamat,
  onPress,
}: ReportCardProps) {
  // Format tanggal dari ISO string ke format "DD/MM/YYYY - HH.MM"
  const formatTanggal = (tanggalString: string) => {
    try {
      const date = new Date(tanggalString);
      const day = date.getDate().toString().padStart(2, "0");
      const month = (date.getMonth() + 1).toString().padStart(2, "0");
      const year = date.getFullYear();
      const hours = date.getHours().toString().padStart(2, "0");
      const minutes = date.getMinutes().toString().padStart(2, "0");
      return `${day}/${month}/${year} - ${hours}.${minutes}`;
    } catch {
      return tanggalString; // Return as-is if parsing fails
    }
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image source={{ uri: imageUrl }} style={styles.image} />

      <View style={styles.content}>
        <Text style={styles.title}>{judul}</Text>

        <Text style={styles.status}>{status}</Text>

        <Text style={styles.date}>{formatTanggal(tanggal)}</Text>

        <Text style={styles.address}>{alamat}</Text>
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
