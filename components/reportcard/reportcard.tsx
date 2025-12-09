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
  const [namaPelapor, setNamaPelapor] = useState<string>("");
  const [judul, setJudul] = useState<string>("");
  const [deskripsi, setDeskripsi] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Form validation: button enabled jika semua field terisi
  const isFormValid = !!(
    imageUri && 
    namaPelapor.trim() && 
    judul.trim() &&
    deskripsi.trim()
  );

  const takePhoto = async () => {
    // Request camera permission
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Izin Diperlukan", "Akses kamera diperlukan untuk mengambil foto");
      return;
    }

    // Launch camera with back camera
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
      // 1. Request location permission & get GPS coordinates
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Izin Diperlukan", "Akses lokasi diperlukan untuk membuat laporan");
        setIsSubmitting(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // 2. Reverse geocode untuk dapat alamat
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

      // 3. Upload image ke Supabase Storage (jika perlu)
      // Untuk sekarang, kita simpan imageUri dulu, nanti bisa di-upload ke storage
      const imageUrl = imageUri; // TODO: Upload ke Supabase Storage

      // 4. Get current user
      const storedUser = await AsyncStorage.getItem("currentUser");
      if (!storedUser) {
        Alert.alert("Error", "Silakan login terlebih dahulu");
        router.replace("/(auth)/(login)/page");
        return;
      }

      const user = JSON.parse(storedUser);
      const userId = user?.id;

      // 5. Insert report ke database
      const reportData: CreateReportInput = {
        namaPelapor: namaPelapor.trim(),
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
        nama_pelapor: reportData.namaPelapor,
        judul: reportData.judul,
        latitude: reportData.location.latitude,
        longitude: reportData.location.longitude,
        alamat: reportData.alamat || null,
        deskripsi: reportData.deskripsi,
        image_url: reportData.imageUrl,
        status: "PENDING",
      });

      if (error) {
        console.error("Error creating report:", error);
        Alert.alert("Error", "Gagal membuat laporan. Silakan coba lagi.");
        return;
      }

      Alert.alert("Berhasil", "Laporan berhasil dibuat!", [
        {
          text: "OK",
          onPress: () => router.replace("/(main)/homepage/page"),
        },
      ]);
    } catch (error) {
      console.error("Submit error:", error);
      Alert.alert("Error", "Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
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
  };
}

