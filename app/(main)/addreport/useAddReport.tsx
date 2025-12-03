import * as ImagePicker from "expo-image-picker";
import { useState } from "react";

export function useAddReport() {
  const [imageUri, setImageUri] = useState<string | null>(null);

  const takePhoto = async () => {
    // Request camera permission
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      alert("Permission needed to access camera");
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

  return {
    imageUri,
    takePhoto,
    retakePhoto,
  };
}

