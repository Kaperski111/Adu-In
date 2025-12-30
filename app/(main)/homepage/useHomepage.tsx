import { supabase } from "@/lib/supabase";
import { Report } from "@/model/report/report-entity";
import { MapService } from "@/services/MapService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { useEffect, useRef, useState } from "react";

export type TabType = "home" | "report" | "history" | "user" | "update";

// Function untuk hitung jarak antara 2 koordinat (Haversine formula)
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Radius bumi dalam meter
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Jarak dalam meter
}

export function useMap() {
  const [activeTab, setActiveTab] = useState<TabType>("home");
  // const [searchText, setSearchText] = useState("");
  // const [location, setLocation] = useState<any>(null);
  const [allReports, setAllReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1); // Default 1km (untuk zoom map)
  const [loading, setLoading] = useState<boolean>(true);
  // const mapService = new MapService();

  //tab function (tab changing)
  const onTabPress = (tab: TabType) => {
    setActiveTab(tab);
  };

  const [mapData, setMapData] = useState<any[]>([]); // placeholder
  const [searchText, setSearchText] = useState("");
  const [location, setLocation] = useState<any>(null);
  const [placeSuggestions, setPlaceSuggestions] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedPlaceLocation, setSelectedPlaceLocation] = useState<{latitude: number; longitude: number; name: string} | null>(null);
  const [routeData, setRouteData] = useState<{
    coordinates: Array<{latitude: number; longitude: number}>;
    duration: string;
    distance: string;
    cost?: string;
  } | null>(null);
  const [currentRegion, setCurrentRegion] = useState<{
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  } | null>(null);
  const [isUserLocationVisible, setIsUserLocationVisible] = useState<boolean>(true);
  const mapService = useRef(new MapService()).current;

  // Search places menggunakan Google Places Autocomplete API
  const searchPlaces = async (query: string) => {
    if (!query || query.length < 2) {
      setPlaceSuggestions([]);
      return;
    }

    try {
      setIsSearching(true);
      // Get API key - coba dari berbagai sumber
      const apiKey = 
        process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
        Constants.expoConfig?.extra?.googleMapsApiKey ||
        Constants.expoConfig?.android?.config?.googleMaps?.apiKey;

      
      if (!apiKey) {
        console.error("❌ Google Maps API key not found. Please set EXPO_PUBLIC_GOOGLE_MAPS_API_KEY in .env file");
        setPlaceSuggestions([]);
        return;
      }

      // Call Google Places Autocomplete API
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(query)}&key=${apiKey}&components=country:id&language=id`
      );

      const data = await response.json();

      if (data.status === "OK" && data.predictions) {
        setPlaceSuggestions(data.predictions);
      } else if (data.status === "REQUEST_DENIED") {
        setPlaceSuggestions([]);
      } else {
        setPlaceSuggestions([]);
      }
    } catch (error) {
      console.error("Error searching places:", error);
      setPlaceSuggestions([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Get place details (lat/long) dari place_id
  const getPlaceDetails = async (placeId: string) => {
    try {
      // Get API key - coba dari berbagai sumber
      const apiKey = 
        process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
        Constants.expoConfig?.extra?.googleMapsApiKey ||
        Constants.expoConfig?.android?.config?.googleMaps?.apiKey;
      
      if (!apiKey) {
        console.error("❌ Google Maps API key not found");
        return null;
      }

      const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=${apiKey}&fields=geometry,name,formatted_address`;
      
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === "OK" && data.result) {
        const result = {
          name: data.result.name,
          address: data.result.formatted_address,
          location: {
            latitude: data.result.geometry.location.lat,
            longitude: data.result.geometry.location.lng,
          },
        };
        return result;
      } else {
        console.error("❌ Places Details API error:", data.status, data.error_message || "");
        return null;
      }
    } catch (error) {
      console.error("❌ Error getting place details:", error);
      return null;
    }
  };

  // Decode polyline dari Google Maps
  const decodePolyline = (encoded: string): Array<{latitude: number; longitude: number}> => {
    const poly = [];
    let index = 0;
    const len = encoded.length;
    let lat = 0;
    let lng = 0;

    while (index < len) {
      let b;
      let shift = 0;
      let result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const dlat = ((result & 1) !== 0 ? ~(result >> 1) : (result >> 1));
      lat += dlat;

      shift = 0;
      result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const dlng = ((result & 1) !== 0 ? ~(result >> 1) : (result >> 1));
      lng += dlng;

      poly.push({
        latitude: lat * 1e-5,
        longitude: lng * 1e-5,
      });
    }
    return poly;
  };

  // Get directions/route dari user location ke destination
  const getDirections = async (origin: {latitude: number; longitude: number}, destination: {latitude: number; longitude: number}) => {
    try {
      // Get API key
      const apiKey = 
        process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
        Constants.expoConfig?.extra?.googleMapsApiKey ||
        Constants.expoConfig?.android?.config?.googleMaps?.apiKey;
      
      if (!apiKey) {
        console.error("❌ Google Maps API key not found");
        return null;
      }

      const originStr = `${origin.latitude},${origin.longitude}`;
      const destinationStr = `${destination.latitude},${destination.longitude}`;
      
      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${originStr}&destination=${destinationStr}&key=${apiKey}&language=id&units=metric`;
      
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === "OK" && data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const leg = route.legs[0];
        
        // Decode polyline
        const points = decodePolyline(route.overview_polyline.points);
        
        // Format duration dan distance
        const duration = leg.duration.text;
        const distance = leg.distance.text;
        
        // Cek toll cost (jika ada)
        let cost = undefined;
        if (route.fare) {
          cost = `IDR ${route.fare.value}`;
        }
        
        const result = {
          coordinates: points,
          duration,
          distance,
          cost,
        };
        
        console.log("✅ Route retrieved:", result);
        return result;
      } else {
        console.error("❌ Directions API error:", data.status, data.error_message || "");
        return null;
      }
    } catch (error) {
      console.error("❌ Error getting directions:", error);
      return null;
    }
  };
  const [isAdmin, setIsAdmin] = useState(false);

   const checkIsAdmin = async () => {
        try {
            const storedUser = await AsyncStorage.getItem("currentUser");

            if (!storedUser) {
                
                setIsAdmin(false);
                return;
            }

            const user = JSON.parse(storedUser);

            const { data, error } = await supabase
                .from("users")
                .select("access_rank")
                .eq("id", user.id)
                .single();

            if (error) {
            console.log(error);
            setIsAdmin(false);
            return;
            }

            setIsAdmin(data.access_rank === 1);
        } catch (error) {
            console.log("Check admin error:", error);
            setIsAdmin(false);
        }
    }
    
  //update search
  const onSearchChange = (text: string) => {
    setSearchText(text);
    // Clear marker ungu dan route jika search text dihapus
    if (text.trim().length === 0) {
      setSelectedPlaceLocation(null);
      setRouteData(null);
    }
  };

  // search dengan useEffect
  useEffect(() => {
    if (searchText.length < 2) {
      setPlaceSuggestions([]);
      return;
    }

    const timeoutId = setTimeout(() => {
      searchPlaces(searchText);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchText]);

  //biar reset terus ke tab home
  const resetActiveTab = () => setActiveTab("home");

  // Fetch semua reports dari Supabase
  const fetchReports = async () => {
    try {
      const { data, error } = await supabase
        .from("reports")
        .select("id, nama_pelapor, judul, latitude, longitude, alamat, deskripsi, image_url, status, tanggal")
        .order("tanggal", { ascending: false });

      if (error) {
        console.error("Error fetching reports:", error);
        return;
      }

      // Hitung waktu 1 hari yang lalu (dalam milliseconds)
      const oneDayAgo = new Date();
      oneDayAgo.setDate(oneDayAgo.getDate() - 1);
      const oneDayAgoMs = oneDayAgo.getTime();

      // Transform data dan filter
      const reports: Report[] = (data || [])
        .filter((report: any) => {
          // Filter koordinat yang valid
          const hasValidCoordinates = 
            report.latitude != null &&
            report.longitude != null &&
            !isNaN(report.latitude) &&
            !isNaN(report.longitude);

          if (!hasValidCoordinates) return false;

          // Filter: Jika status DONE dan sudah lebih dari 1 hari, exclude dari list
          if (report.status === "DONE") {
            const reportDate = new Date(report.tanggal);
            const reportDateMs = reportDate.getTime();
            // Jika laporan DONE lebih dari 1 hari yang lalu, jangan tampilkan
            if (reportDateMs < oneDayAgoMs) {
              return false;
            }
          }

          return true;
        })
        .map((report: any) => ({
          id: report.id,
          namaPelapor: report.nama_pelapor,
          judul: report.judul,
          location: {
            latitude: report.latitude,
            longitude: report.longitude,
          },
          alamat: report.alamat || "",
          tanggal: report.tanggal,
          deskripsi: report.deskripsi,
          imageUrl: report.image_url,
          status: report.status,
        }));


      // 🛑 Stop looping: hanya update jika ada perubahan
      const same =
        reports.length === allReports.length &&
        reports.every((r, i) => allReports[i]?.id === r.id);

      if (same) {
        console.log("⚠️ Reports unchanged, skip update");
        return;
      }

      setAllReports(reports);
    } catch (error) {
      console.error("Error fetching reports:", error);
    }
  };


  // Function untuk convert km ke latitudeDelta/longitudeDelta untuk zoom
  // 1 degree ≈ 111km, jadi untuk radius X km: delta = (X * 2) / 111
  const getZoomDelta = (km: number): number => {
    return (km * 2) / 111; // * 2 karena radius, jadi diameter
  };

  // Function untuk cek apakah user location masih terlihat di current region
  const checkUserLocationVisibility = (
    userLocation: {latitude: number; longitude: number} | null,
    region: {latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number} | null
  ): boolean => {
    if (!userLocation || !region) {
      return true; // Default visible jika belum ada data
    }

    const latMin = region.latitude - region.latitudeDelta / 2;
    const latMax = region.latitude + region.latitudeDelta / 2;
    const lngMin = region.longitude - region.longitudeDelta / 2;
    const lngMax = region.longitude + region.longitudeDelta / 2;

    const isVisible = 
      userLocation.latitude >= latMin &&
      userLocation.latitude <= latMax &&
      userLocation.longitude >= lngMin &&
      userLocation.longitude <= lngMax;

    return isVisible;
  };

  // Handler untuk region change (saat user pan/zoom map)
  const handleRegionChangeComplete = (region: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  }) => {
    setCurrentRegion(region);
    const isVisible = checkUserLocationVisibility(location, region);
    setIsUserLocationVisible(isVisible);
  };

  // Function untuk zoom kembali ke user location
  const zoomToUserLocation = (mapRef: any, currentZoomLevel: number) => {
    if (location && mapRef?.current) {
      const delta = getZoomDelta(currentZoomLevel || 1);
      mapRef.current.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: delta,
        longitudeDelta: delta,
      }, 1000);
      // Set visible setelah zoom selesai
      setTimeout(() => {
        setIsUserLocationVisible(true);
      }, 1100);
    }
  };


  // Load location dan reports saat component mount
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        await mapService.requestPermission();
        const loc = await mapService.getCurrentLocation();
        setLocation(loc.coords);
        await fetchReports();
      } catch (error) {
        console.error("Location error:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    checkIsAdmin();
  })

  return {
    activeTab,
    onTabPress,
    searchText,
    setSearchText,
    onSearchChange,
    resetActiveTab,
    location,
    allReports, // Tampilkan semua reports, tidak di-filter
    selectedReport,
    setSelectedReport,
    zoomLevel,
    setZoomLevel,
    getZoomDelta,
    loading,
    fetchReports, // Export function untuk refresh data
    placeSuggestions,
    setPlaceSuggestions,
    getPlaceDetails,
    isSearching,
    selectedPlaceLocation,
    setSelectedPlaceLocation,
    routeData,
    setRouteData,
    getDirections,
    isAdmin,
    isUserLocationVisible,
    handleRegionChangeComplete,
    zoomToUserLocation
  };
}