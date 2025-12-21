import SameReportFailModal from "@/components/ui/sameReportFailModal";
import SuccessModal from "@/components/ui/successModal";
import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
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
  const {
    imageUri,
    namaPelapor,
    judul,
    deskripsi,
    takePhoto,
    retakePhoto,
    setNamaPelapor,
    setJudul,
    setDeskripsi,
    handleSubmit,
    isSubmitting,
    isFormValid,
    showSuccessModal,
    handleCloseModal,
    showSameReportModal,
    handleCloseSameReportModal,
  } = useAddReport();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.replace("/(main)/homepage/page")}>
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
            value={namaPelapor}
            onChangeText={setNamaPelapor}
          />

          {/* Judul Input */}
          <TextInput
            placeholder="Judul..."
            placeholderTextColor="#9CA3AF"
            style={styles.input}
            value={judul}
            onChangeText={setJudul}
          />

          {/* Keterangan Text Area */}
          <TextInput
            placeholder="Keterangan..."
            placeholderTextColor="#9CA3AF"
            style={styles.textArea}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            value={deskripsi}
            onChangeText={setDeskripsi}
          />

          {/* Lapor Button */}
          <TouchableOpacity
            style={[
              styles.laporButton,
              isFormValid && styles.laporButtonActive
            ]}
            disabled={!isFormValid || isSubmitting}
            onPress={handleSubmit}
          >
            <Text style={[
              styles.laporButtonText,
              isFormValid && styles.laporButtonTextActive
            ]}>
              {isSubmitting ? "Mengirim..." : "Lapor"}
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Success Modal */}
        <SuccessModal
          visible={showSuccessModal}
          message="Laporanmu berhasil dibuat"
          onClose={handleCloseModal}
        />

        {/* Same Report Fail Modal */}
        <SameReportFailModal
          visible={showSameReportModal}
          message="Laporan di tempat yang sama sudah ada!"
          onClose={handleCloseSameReportModal}
        />
      </View>
    </>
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
    fontWeight: "600",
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
  laporButtonActive: {
    backgroundColor: "#3B82F6",
  },
  laporButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#9CA3AF",
    fontFamily: "PlusJakartaSans",
  },
  laporButtonTextActive: {
    color: "#FFFFFF",
  },
});
