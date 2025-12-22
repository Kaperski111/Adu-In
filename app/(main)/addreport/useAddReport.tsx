import { supabase } from "@/lib/supabase";
import { CreateReportInput } from "@/model/report/report-entity";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";

export function useAddReport() {
  const router = useRouter();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [judul, setJudul] = useState<string>("");
  const [deskripsi, setDeskripsi] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);
  const [showSameReportModal, setShowSameReportModal] = useState<boolean>(false);

  // Form validation: button enabled jika semua field terisi
  const isFormValid = !!(
    imageUri && 
    judul.trim() &&
    deskripsi.trim()
  );

  const takePhoto = async () => {
    // Request permission camera buat akses
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Izin Diperlukan", "Akses kamera diperlukan untuk mengambil foto");
      return;
    }

    // Mastiin camera belakang
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      cameraType: ImagePicker.CameraType.back,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const retakePhoto = () => {
    setImageUri(null);
    takePhoto();
  };

  const handleSubmit = async () => {
    if (!isFormValid) return;

    setIsSubmitting(true);

    try {
      // Location permission req, akses coordinates GPS
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Izin Diperlukan", "Akses lokasi diperlukan untuk membuat laporan");
        setIsSubmitting(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // Transalsi coordinates jadi alamat
      let alamat = "";
      try {
        const reverseGeocode = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });
        if (reverseGeocode && reverseGeocode.length > 0) {
          const addr = reverseGeocode[0];
          alamat = [
            addr.street,
            addr.streetNumber,
            addr.district,
            addr.city,
            addr.region,
          ]
            .filter(Boolean)
            .join(", ");
        }
      } catch (error) {
        console.log("Reverse geocode error:", error);
        // Continue tanpa alamat jika reverse geocode gagal
      }

      // Get current user (nanti dipake untuk upload image dan username)
      const storedUser = await AsyncStorage.getItem("currentUser");
      if (!storedUser) {
        Alert.alert("Error", "Silakan login terlebih dahulu");
        router.replace("/(auth)/(login)/page");
        setIsSubmitting(false);
        return;
      }

      const user = JSON.parse(storedUser);
      const userId = user?.id;

      // Ambil username dari AsyncStorage (lebih cepat, sudah di-set saat login)
      // Jika tidak ada, baru fetch dari database sebagai fallback
      let username: string | null = await AsyncStorage.getItem("userUsername");
      
      if (!username) {
        // Fallback: fetch dari database jika tidak ada di AsyncStorage
        const { data: userData, error: userError } = await supabase
          .from("users")
          .select("username")
          .eq("id", userId)
          .single();

        if (userError || !userData || !userData.username) {
          Alert.alert("Error", "Gagal mengambil data pengguna. Silakan coba lagi.");
          setIsSubmitting(false);
          return;
        }

        username = userData.username;
        // Simpan untuk next time
        if (username) {
          await AsyncStorage.setItem("userUsername", username);
        }
      }

      // Pastikan username tidak null sebelum digunakan
      if (!username) {
        Alert.alert("Error", "Username tidak ditemukan. Silakan login ulang.");
        setIsSubmitting(false);
        return;
      }

      // Upload foto ke Supabase Storage
      if (!imageUri) {
        Alert.alert("Error", "Foto diperlukan untuk membuat laporan");
        setIsSubmitting(false);
        return;
      }

      // Convert URI foto ke ArrayBuffer untuk upload (React Native compatible)
      const response = await fetch(imageUri);
      const arrayBuffer = await response.arrayBuffer();
      
      // Generate unique filename
      const fileExt = imageUri.split('.').pop() || 'jpg';
      const fileName = `${userId}_${Date.now()}.${fileExt}`;
      const filePath = `reports/${fileName}`;

      // Upload ke Supabase Storage (pakai ArrayBuffer untuk React Native)
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('reports')
        .upload(filePath, arrayBuffer, {
          contentType: `image/${fileExt}`,
          upsert: false,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        Alert.alert("Error", "Gagal mengupload foto. Silakan coba lagi.");
        setIsSubmitting(false);
        return;
      }

      // Get public URL dari uploaded file
      const { data: urlData } = supabase.storage
        .from('reports')
        .getPublicUrl(filePath);

      const imageUrl = urlData.publicUrl;

      // 4. Cek apakah sudah ada report di lokasi yang sama
      // Toleransi: 0.0001 derajat ≈ 10 meter
      const tolerance = 0.0001;
      const { data: existingReports, error: checkError } = await supabase
        .from("reports")
        .select("id, latitude, longitude")
        .gte("latitude", latitude - tolerance)
        .lte("latitude", latitude + tolerance)
        .gte("longitude", longitude - tolerance)
        .lte("longitude", longitude + tolerance);

      if (checkError) {
        console.error("Error checking existing reports:", checkError);
        Alert.alert("Error", "Gagal memverifikasi lokasi. Silakan coba lagi.");
        setIsSubmitting(false);
        return;
      }

      // Cek apakah ada report yang benar-benar sama (dalam toleransi)
      const hasSameLocation = existingReports?.some((report: any) => {
        const latDiff = Math.abs(report.latitude - latitude);
        const lngDiff = Math.abs(report.longitude - longitude);
        return latDiff <= tolerance && lngDiff <= tolerance;
      });

      if (hasSameLocation) {
        setShowSameReportModal(true);
        setIsSubmitting(false);
        return;
      }

      // 5. Insert report ke database
      // Generate timestamp dengan timezone WIB (GMT+7)
      // Convert current time ke WIB (Asia/Jakarta)
      const now = new Date();
      // Get WIB time: UTC + 7 hours
      const wibTime = new Date(now.getTime() + (7 * 60 * 60 * 1000));
      const tanggalWIB = wibTime.toISOString();

      const reportData: CreateReportInput = {
        namaPelapor: username,
        judul: judul.trim(),
        deskripsi: deskripsi.trim(),
        imageUrl,
        location: {
          latitude,
          longitude,
        },
        ...(alamat && { alamat }),
      };

      const { error } = await supabase.from("reports").insert({
        user_id: userId,
        nama_pelapor: username,
        judul: reportData.judul,
        latitude: reportData.location.latitude,
        longitude: reportData.location.longitude,
        alamat: reportData.alamat || null,
        deskripsi: reportData.deskripsi,
        image_url: reportData.imageUrl,
        status: "PENDING",
        tanggal: tanggalWIB,
      });

      if (error) {
        console.error("Error creating report:", error);
        Alert.alert("Error", "Gagal membuat laporan. Silakan coba lagi.");
        return;
      }

      // Show success modal
      setShowSuccessModal(true);
    } catch (error) {
      console.error("Submit error:", error);
      Alert.alert("Error", "Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setShowSuccessModal(false);
    router.replace("/(main)/homepage/page");
  };

  const handleCloseSameReportModal = () => {
    setShowSameReportModal(false);
  };

  return {
    imageUri,
    judul,
    deskripsi,
    takePhoto,
    retakePhoto,
    setJudul,
    setDeskripsi,
    handleSubmit,
    isSubmitting,
    isFormValid,
    showSuccessModal,
    handleCloseModal,
    showSameReportModal,
    handleCloseSameReportModal,
  };
}

