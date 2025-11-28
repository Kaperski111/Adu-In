import React, { useCallback } from "react";
import { View, TextInput, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import BottomNavBar from "../../../components/ui/bottomNavBar";
import { useFocusEffect } from "expo-router";
import { useMap } from "./useHomepage";

export default function HomePage() {
  const { activeTab, onTabPress, searchText, onSearchChange, resetActiveTab } = useMap();

  useFocusEffect(
    useCallback(() => {
      resetActiveTab();
    }, [])
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#eeeeee" }}>
      <View style={{ flex: 1 }} />

      <View style={styles.searchBar}>
        <Ionicons name="search" size={27} color="#888" />
        <TextInput
          placeholder="Search..."
          style={styles.searchInput}
          value={searchText}
          onChangeText={onSearchChange}
        />
      </View>

      {/* bottom nav bar */}
      <BottomNavBar activeTab={activeTab} onTabPress={onTabPress} />

    </View>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    position: "absolute",
    top: 30,
    alignSelf: "center",
    width: "88%",
    backgroundColor: "#fff",
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 4,
    elevation: 5,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    marginLeft: 3,
  },
});
