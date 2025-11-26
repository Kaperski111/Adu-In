import { useState } from "react";

export type TabType = "home" | "report" | "history" | "user";

export function useMap() {
  const [activeTab, setActiveTab] = useState<TabType>("home");
  const [searchText, setSearchText] = useState("");

  const [mapData, setMapData] = useState<any[]>([]); // placeholder

  //tab function (tab changing)
  const onTabPress = (tab: TabType) => {
    setActiveTab(tab);
  };

  //update search
  const onSearchChange = (text: string) => {
    setSearchText(text);
  };

  //biar reset terus ke tab home
  const resetActiveTab = () => setActiveTab("home");

  return {
    activeTab,
    onTabPress,
    searchText,
    onSearchChange,
    mapData,
    resetActiveTab,
  };
}