import { supabase } from "@/lib/supabase";
import { Report } from "@/model/report/report-entity";
import { MapService } from "@/services/MapService";
import AsyncStorage from "@react-native-async-storage/async-storage";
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
  const [filteredReports, setFilteredReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [radiusFilter, setRadiusFilter] = useState<number>(1000); // Default 1km (sesuai button pertama)
  const [loading, setLoading] = useState<boolean>(true);
  // const mapService = new MapService();

  //tab function (tab changing)
  const onTabPress = (tab: TabType) => {
    setActiveTab(tab);
  };

  const [mapData, setMapData] = useState<any[]>([]); // placeholder
  const [searchText, setSearchText] = useState("");
  const [location, setLocation] = useState<any>(null);
  const mapService = useRef(new MapService()).current;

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
  };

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

      console.log(`Fetched ${data?.length || 0} reports from database`);

      // Transform data
      const reports: Report[] = (data || [])
        .filter((report: any) =>
          report.latitude != null &&
          report.longitude != null &&
          !isNaN(report.latitude) &&
          !isNaN(report.longitude)
        )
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

      console.log(`Valid reports: ${reports.length} (filtered from ${data?.length || 0} total)`);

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


  // Filter reports berdasarkan radius dari user location
  useEffect(() => {
    if (!location || allReports.length === 0) {
      if (filteredReports.length !== 0) setFilteredReports([]);
      return;
    }

    const filtered = allReports.filter((report) => {
      const distance = calculateDistance(
        location.latitude,
        location.longitude,
        report.location.latitude,
        report.location.longitude
      );
      return distance <= radiusFilter;
    });

    const isSame =
      filtered.length === filteredReports.length &&
      filtered.every(r => filteredReports.some(fr => fr.id === r.id));


    if (!isSame) {
      console.log(`🔍 Filtered ${filtered.length} reports from ${allReports.length} total (radius: ${radiusFilter}m)`);
      setFilteredReports(filtered);
    }
  }, [location, allReports, radiusFilter]);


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
    onSearchChange,
    resetActiveTab,
    location,
    filteredReports,
    selectedReport,
    setSelectedReport,
    radiusFilter,
    setRadiusFilter,
    loading,
    fetchReports, // Export function untuk refresh data
    isAdmin
  };
}