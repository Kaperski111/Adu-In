import { MapService } from "@/services/MapService";
import { useEffect, useState } from "react";

export type TabType = "home" | "report" | "history" | "user";

export function useMap() {
  const [activeTab, setActiveTab] = useState<TabType>("home");

  //tab function (tab changing)
  const onTabPress = (tab: TabType) => {
    setActiveTab(tab);
  };

  const [mapData, setMapData] = useState<any[]>([]); // placeholder
  const [searchText, setSearchText] = useState("");
  const [location, setLocation] = useState<any>(null);
  const mapService = new MapService();

  //update search
  const onSearchChange = (text: string) => {
    setSearchText(text);
  };

  //biar reset terus ke tab home
  const resetActiveTab = () => setActiveTab("home");

  useEffect(() => {
    (async () => {
      try {
        await mapService.requestPermission();
        const loc = await mapService.getCurrentLocation();
        setLocation(loc.coords);
      } catch (error) {
        console.error("Location error:", error);
      }
    })();
  }, []);

  return {
    activeTab,
    onTabPress,
    searchText,
    onSearchChange,
    mapData,
    resetActiveTab,
    location
  };
}