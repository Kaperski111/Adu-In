import * as Location from "expo-location";

export class MapService {
  async requestPermission() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      throw new Error("Location permission denied");
    }
  }

  async getCurrentLocation() {
    return Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
  }
}
