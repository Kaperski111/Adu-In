import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useFocusEffect } from "expo-router";
import React, { useCallback, useRef } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import MapView, { Circle, Marker } from "react-native-maps";
import ReportCard from "../../../app/(cards)/reportcard/reportcard";
import BottomNavBar from "../../../components/ui/bottomNavBar";
import BottomNavBarAdmin from "../../../components/ui/bottomNavBarAdmin";
import { useMap } from "./useHomepage";

export default function HomePage() {
  const {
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
    fetchReports,
    isAdmin
  } = useMap();

  const mapRef = useRef<MapView>(null);

  // Refresh data saat kembali ke homepage
  useFocusEffect(
    useCallback(() => {
      resetActiveTab();
      // Refresh reports saat kembali ke page
      fetchReports();
    }, [fetchReports, resetActiveTab])
  );

  // Zoom ke user location saat location sudah didapat
  React.useEffect(() => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 1000);
    }
  }, [location]);

  // Get marker color berdasarkan status
  const getMarkerColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "#EF4444"; // Merah
      case "ON PROGRESS":
        return "#F59E0B"; // Kuning
      case "DONE":
        return "#10B981"; // Hijau
      default:
        return "#6B7280"; // Grey
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ flex: 1, backgroundColor: "#eeeeee" }}>
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFillObject}
          initialRegion={
            location
              ? {
                latitude: location.latitude,
                longitude: location.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }
              : undefined
          }
          showsUserLocation={true}
          showsMyLocationButton={false}
        >
          {/* User location circle (biru) */}
          {location && (
            <Circle
              center={{
                latitude: location.latitude,
                longitude: location.longitude,
              }}
              radius={10}
              fillColor="rgba(59, 130, 246, 0.3)"
              strokeColor="rgba(59, 130, 246, 0.8)"
              strokeWidth={2}
            />
          )}

          {/* Markers untuk setiap report */}
          {filteredReports.map((report) => {
            console.log(`📍 Rendering marker for report: ${report.judul} at ${report.location.latitude}, ${report.location.longitude}`);
            return (
              <Marker
                key={report.id}
                coordinate={{
                  latitude: report.location.latitude,
                  longitude: report.location.longitude,
                }}
                pinColor={getMarkerColor(report.status)}
                onPress={() => setSelectedReport(report)}
              />
            );
          })}
        </MapView>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={27} color="#888" />
          <TextInput
            placeholder="Search..."
            style={styles.searchInput}
            value={searchText}
            onChangeText={onSearchChange}
          />
        </View>

        {/* Filter Buttons (1-5 Km) */}
        <View style={styles.filterContainer}>
          {[1, 2, 3, 4, 5].map((km) => {
            const radiusInMeters = km * 1000;
            const isSelected = radiusFilter === radiusInMeters;
            return (
              <TouchableOpacity
                key={km}
                style={[
                  styles.filterButton,
                  isSelected && styles.filterButtonSelected,
                ]}
                onPress={() => setRadiusFilter(radiusInMeters)}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    isSelected && styles.filterButtonTextSelected,
                  ]}
                >
                  {km} Km
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ReportCard Overlay saat tap marker */}
        {selectedReport && (
          <>
            <TouchableOpacity
              style={StyleSheet.absoluteFillObject}
              activeOpacity={1}
              onPress={() => setSelectedReport(null)}
            />
            <View style={styles.cardOverlay}>
              <ReportCard
                id={selectedReport.id}
                namaPelapor={selectedReport.namaPelapor}
                judul={selectedReport.judul}
                location={selectedReport.location}
                alamat={selectedReport.alamat}
                tanggal={selectedReport.tanggal}
                deskripsi={selectedReport.deskripsi}
                imageUrl={selectedReport.imageUrl}
                status={selectedReport.status}
                onPress={() => {
                  router.push({
                    pathname: "/(main)/reportdetail/page",
                    params: { id: selectedReport.id }
                  });
                }}
              />
            </View>
          </>
        )}


        {/* bottom nav bar */}
        {isAdmin ? (
        <BottomNavBarAdmin activeTab={activeTab} onTabPress={onTabPress}/>) 
        : (<BottomNavBar activeTab={activeTab} onTabPress={onTabPress}/>)}
      </View>
    </>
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
    zIndex: 1,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    marginLeft: 3,
  },
  filterContainer: {
    position: "absolute",
    top: 95,
    alignSelf: "center",
    flexDirection: "row",
    gap: 8,
    zIndex: 1,
  },
  filterButton: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  filterButtonSelected: {
    backgroundColor: "#3B82F6",
    borderColor: "#3B82F6",
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6B7280",
    fontFamily: "PlusJakartaSans",
  },
  filterButtonTextSelected: {
    color: "#fff",
  },
  cardOverlay: {
    position: "absolute",
    bottom: 100,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    zIndex: 2,
  },
});
