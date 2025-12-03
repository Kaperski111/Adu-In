import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { useAddReport } from "./useAddReport";

export default function AddReportPage() {
  const router = useRouter();
  const { imageUri, takePhoto, retakePhoto } = useAddReport();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Buat Laporan</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Image Upload Area */}
        <View style={styles.imageContainer}>
          <TouchableOpacity 
            style={[
              styles.imageUploadArea,
              imageUri && styles.imageUploadAreaFilled
            ]} 
            onPress={imageUri ? undefined : takePhoto}
          >
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.image} />
            ) : (
              <Ionicons name="camera" size={40} color="#9CA3AF" />
            )}
          </TouchableOpacity>
          {imageUri && (
            <TouchableOpacity style={styles.retakeButton} onPress={retakePhoto}>
              <Text style={styles.retakeButtonText}>Ambil ulang</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Nama Pelapor Input */}
        <TextInput
          placeholder="Nama Pelapor..."
          placeholderTextColor="#9CA3AF"
          style={styles.input}
        />

        {/* Alamat Input */}
        <TextInput
          placeholder="Masukkan Alamat..."
          placeholderTextColor="#9CA3AF"
          style={styles.input}
        />

        {/* Pilih Titik Button */}
        <TouchableOpacity style={styles.pilihTitikButton}>
          <Text style={styles.pilihTitikText}>Pilih titik</Text>
        </TouchableOpacity>

        {/* Keterangan Text Area */}
        <TextInput
          placeholder="Keterangan..."
          placeholderTextColor="#9CA3AF"
          style={styles.textArea}
          multiline
          numberOfLines={6}
          textAlignVertical="top"
        />

        {/* Lapor Button */}
        <TouchableOpacity style={styles.laporButton} disabled>
          <Text style={styles.laporButtonText}>Lapor</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    fontFamily: "PlusJakartaSans",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  imageContainer: {
    marginBottom: 20,
  },
  imageUploadArea: {
    width: "100%",
    height: 200,
    backgroundColor: "#F9FAFB",
    borderWidth: 2,
    borderColor: "#E5E7EB",
    borderStyle: "dashed",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  imageUploadAreaFilled: {
    borderStyle: "solid",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  retakeButton: {
    alignSelf: "flex-end",
    backgroundColor: "#3B82F6",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  retakeButtonText: {
    fontSize: 14,
    color: "#FFFFFF",
    fontWeight: "500",
    fontFamily: "PlusJakartaSans",
  },
  input: {
    width: "100%",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 16,
    fontFamily: "PlusJakartaSans",
  },
  pilihTitikButton: {
    alignSelf: "flex-start",
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 16,
  },
  pilihTitikText: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
    fontFamily: "PlusJakartaSans",
  },
  textArea: {
    width: "100%",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    minHeight: 120,
    marginBottom: 24,
    fontFamily: "PlusJakartaSans",
  },
  laporButton: {
    width: "100%",
    backgroundColor: "#D1D5DB",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
  },
  laporButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#9CA3AF",
    fontFamily: "PlusJakartaSans",
  },
});
