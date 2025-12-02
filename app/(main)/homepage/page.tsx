import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import React, { useCallback } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import MapView from "react-native-maps";
import BottomNavBar from "../../../components/ui/bottomNavBar";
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
      <MapView
        style={StyleSheet.absoluteFillObject}
        initialRegion={{
          latitude: -6.2,
          longitude: 106.816666,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      />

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
