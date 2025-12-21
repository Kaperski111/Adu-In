import { Report } from "@/model/report/report-entity";
import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useFocusEffect } from "expo-router";
import React, { useCallback, useRef } from "react";
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import MapView, { Circle, Marker, Polyline } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ReportCard from "../../../app/(cards)/reportcard/reportcard";
import BottomNavBar from "../../../components/ui/bottomNavBar";
import BottomNavBarAdmin from "../../../components/ui/bottomNavBarAdmin";
import { useMap } from "./useHomepage";

export default function HomePage() {
  const {
    activeTab,
    onTabPress,
    searchText,
    setSearchText,
    onSearchChange,
    resetActiveTab,
    location,
    allReports,
    selectedReport,
    setSelectedReport,
    zoomLevel,
    setZoomLevel,
    getZoomDelta,
    loading,
    fetchReports,
    placeSuggestions,
    setPlaceSuggestions,
    getPlaceDetails,
    isSearching,
    selectedPlaceLocation,
    setSelectedPlaceLocation,
    routeData,
    setRouteData,
    getDirections,
    isAdmin
  } = useMap();

  const mapRef = useRef<MapView>(null);
  const insets = useSafeAreaInsets();

  // Refresh data saat kembali ke homepage
  useFocusEffect(
    useCallback(() => {
      resetActiveTab();
      // Refresh reports saat kembali ke page
      fetchReports();
    }, [fetchReports, resetActiveTab])
  );

  // Zoom ke user location saat location sudah didapat atau zoom level berubah
  React.useEffect(() => {
    if (location && mapRef.current) {
      const delta = getZoomDelta(zoomLevel);
      mapRef.current.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: delta,
        longitudeDelta: delta,
      }, 1000);
    }
  }, [location, zoomLevel, getZoomDelta]);

  // Handle place selection
  const handlePlaceSelect = async (place: any) => {
    console.log("📍 Selecting place:", place.description, place.place_id);
    setSearchText(place.description);
    setPlaceSuggestions([]);
    
    const placeDetails = await getPlaceDetails(place.place_id);
    console.log("📍 Place details:", placeDetails);
    
    if (placeDetails) {
      console.log("📍 Location:", placeDetails.location);
      
      // Set selected place location untuk marker ungu
      setSelectedPlaceLocation({
        latitude: placeDetails.location.latitude,
        longitude: placeDetails.location.longitude,
        name: placeDetails.name,
      });
      
      // Wait a bit untuk ensure mapRef is ready
      setTimeout(() => {
        if (mapRef.current) {
          console.log("📍 Animating to region:", {
            lat: placeDetails.location.latitude,
            lng: placeDetails.location.longitude,
          });
          mapRef.current.animateToRegion({
            latitude: placeDetails.location.latitude,
            longitude: placeDetails.location.longitude,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          }, 1000);
        } else {
          console.error("❌ mapRef.current is null");
        }
      }, 100);
    } else {
      console.error("❌ placeDetails is null");
    }
  };

  // Handle directions button
  const handleDirections = async () => {
    if (!selectedPlaceLocation || !location) {
      return;
    }

    // Fetch route dari Google Directions API
    const route = await getDirections(
      { latitude: location.latitude, longitude: location.longitude },
      { latitude: selectedPlaceLocation.latitude, longitude: selectedPlaceLocation.longitude }
    );

    if (route) {
      setRouteData(route);
      
      // Fit map to show entire route
      if (mapRef.current && route.coordinates.length > 0) {
        const coordinates = route.coordinates;
        const minLat = Math.min(...coordinates.map((c: {latitude: number; longitude: number}) => c.latitude));
        const maxLat = Math.max(...coordinates.map((c: {latitude: number; longitude: number}) => c.latitude));
        const minLng = Math.min(...coordinates.map((c: {latitude: number; longitude: number}) => c.longitude));
        const maxLng = Math.max(...coordinates.map((c: {latitude: number; longitude: number}) => c.longitude));
        
        const latDelta = (maxLat - minLat) * 1.5; // Add padding
        const lngDelta = (maxLng - minLng) * 1.5;
        
        mapRef.current.fitToCoordinates(coordinates, {
          edgePadding: { top: 100, right: 50, bottom: 200, left: 50 },
          animated: true,
        });
      }
    }
  };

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

          {/* Marker untuk selected place (ungu) */}
          {selectedPlaceLocation && (
            <Marker
              coordinate={{
                latitude: selectedPlaceLocation.latitude,
                longitude: selectedPlaceLocation.longitude,
              }}
              pinColor="#A855F7" // Ungu
              title={selectedPlaceLocation.name}
            />
          )}

          {/* Route Polyline */}
          {routeData && routeData.coordinates.length > 0 && (
            <Polyline
              coordinates={routeData.coordinates}
              strokeColor="#2563EB"
              strokeWidth={5}
              lineCap="round"
              lineJoin="round"
            />
          )}

          {/* Markers untuk setiap report (semua reports ditampilkan) */}
          {allReports.map((report: Report) => (
            <Marker
              key={report.id}
              coordinate={{
                latitude: report.location.latitude,
                longitude: report.location.longitude,
              }}
              pinColor={getMarkerColor(report.status)}
              onPress={() => setSelectedReport(report)}
            />
          ))}
        </MapView>

        {/* Search Bar */}
        <View style={[styles.searchBar, { top: insets.top + 16 }]}>
          <Ionicons name="search" size={27} color="#888" />
          <TextInput
            placeholder="Cari tempat, mall, sekolah..."
            style={styles.searchInput}
            value={searchText}
            onChangeText={onSearchChange}
            onFocus={() => {
              if (searchText.length >= 2) {
                // Re-search jika sudah ada text
              }
            }}
            onBlur={() => {
              // Delay hide suggestions untuk allow tap
              setTimeout(() => setPlaceSuggestions([]), 200);
            }}
          />
          {isSearching && (
            <Ionicons name="hourglass-outline" size={20} color="#888" />
          )}
        </View>

        {/* Place Suggestions Dropdown */}
        {placeSuggestions.length > 0 && (
          <View style={[styles.suggestionsContainer, { top: insets.top + 16 + 48 + 16 }]}>
            <FlatList
              data={placeSuggestions}
              keyExtractor={(item) => item.place_id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.suggestionItem}
                  onPress={() => {
                    console.log(`📍 Selected place: ${item.description}`);
                    handlePlaceSelect(item);
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons name="location-outline" size={20} color="#3B82F6" />
                  <View style={styles.suggestionTextContainer}>
                    <Text style={styles.suggestionMainText}>{item.structured_formatting.main_text}</Text>
                    <Text style={styles.suggestionSecondaryText}>
                      {item.structured_formatting.secondary_text}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
              style={styles.suggestionsList}
              keyboardShouldPersistTaps="handled"
            />
          </View>
        )}

        {/* Filter Buttons (1-5 Km) - untuk zoom map */}
        <View style={[styles.filterContainer, { top: insets.top + 16 + 48 + 16 }]}>
          {[1, 2, 3, 4, 5].map((km) => {
            const isSelected = zoomLevel === km;
            return (
              <TouchableOpacity
                key={km}
                style={[
                  styles.filterButton,
                  isSelected && styles.filterButtonSelected,
                ]}
                onPress={() => {
                  setZoomLevel(km);
                  // Zoom map ke radius yang dipilih
                  if (location && mapRef.current) {
                    const delta = getZoomDelta(km);
                    mapRef.current.animateToRegion({
                      latitude: location.latitude,
                      longitude: location.longitude,
                      latitudeDelta: delta,
                      longitudeDelta: delta,
                    }, 1000);
                  }
                }}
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

        {/* Route Info Card - di bawah filter */}
        {selectedPlaceLocation && routeData && (
          <View style={[styles.routeInfoCardContainer, { top: insets.top + 16 + 48 + 16 + 40 + 8 }]}>
            <View style={styles.routeInfoCard}>
              <View style={styles.routeInfoRow}>
                <Ionicons name="time-outline" size={18} color="#2563EB" />
                <Text style={styles.routeInfoText}>{routeData.duration}</Text>
              </View>
              <View style={styles.routeInfoDivider} />
              <View style={styles.routeInfoRow}>
                <Ionicons name="navigate-outline" size={18} color="#2563EB" />
                <Text style={styles.routeInfoText}>{routeData.distance}</Text>
              </View>
              {routeData.cost && (
                <>
                  <View style={styles.routeInfoDivider} />
                  <View style={styles.routeInfoRow}>
                    <Ionicons name="cash-outline" size={18} color="#2563EB" />
                    <Text style={styles.routeInfoText}>{routeData.cost}</Text>
                  </View>
                </>
              )}
            </View>
          </View>
        )}

        {/* Directions Button - di kiri, muncul saat tempat dipilih tapi belum ada rute */}
        {selectedPlaceLocation && !routeData && (
          <TouchableOpacity
            style={styles.directionsButton}
            onPress={handleDirections}
            activeOpacity={0.8}
          >
            <Text style={styles.directionsButtonText}>Arahkan</Text>
          </TouchableOpacity>
        )}

        {/* Lokasi Saya Button - di kanan, untuk zoom kembali ke user location */}
        {location && (
          <TouchableOpacity
            style={styles.myLocationButton}
            onPress={() => {
              if (location && mapRef.current) {
                const delta = getZoomDelta(zoomLevel || 1);
                mapRef.current.animateToRegion({
                  latitude: location.latitude,
                  longitude: location.longitude,
                  latitudeDelta: delta,
                  longitudeDelta: delta,
                }, 1000);
              }
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.myLocationButtonText}>Lokasi saya</Text>
          </TouchableOpacity>
        )}

        {/* bottom nav bar */}
        <BottomNavBar activeTab={activeTab} onTabPress={onTabPress} />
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
    alignSelf: "center",
    flexDirection: "row",
    width: "88%", // Sama dengan searchbar width
    justifyContent: "space-between", // Gap sama panjangnya dengan searchbar
    zIndex: 1,
  },
  filterButton: {
    backgroundColor: "#fff",
    paddingHorizontal: 12, // Dikecilin dari 16
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    minWidth: 50, // Pastikan button tidak terlalu kecil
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
  suggestionsContainer: {
    position: "absolute",
    top: 90,
    alignSelf: "center",
    width: "88%",
    backgroundColor: "#fff",
    borderRadius: 12,
    maxHeight: 300,
    elevation: 5,
    zIndex: 10,
    marginTop: 4,
  },
  suggestionsList: {
    maxHeight: 300,
  },
  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  suggestionTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  suggestionMainText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    fontFamily: "PlusJakartaSans",
    marginBottom: 2,
  },
  suggestionSecondaryText: {
    fontSize: 12,
    color: "#6B7280",
    fontFamily: "PlusJakartaSans",
  },
  routeInfoCardContainer: {
    position: "absolute",
    alignSelf: "center", // Di tengah
    zIndex: 2,
  },
  routeInfoCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    flexDirection: "row", // Horizontal layout
    alignItems: "center",
  },
  directionsButton: {
    position: "absolute",
    bottom: 120, // Di atas navbar (navbar bottom: 30, height ~70, gap ~20)
    left: 30, // Sejajar dengan sisi kiri navbar (paddingHorizontal navbar)
    backgroundColor: "#2563EB", // Warna biru navbar
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    zIndex: 2,
  },
  routeInfoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  routeInfoDivider: {
    width: 1,
    height: 20,
    backgroundColor: "#E5E7EB",
    marginHorizontal: 12,
  },
  routeInfoText: {
    marginLeft: 6,
    fontSize: 14,
    color: "#111827",
    fontWeight: "500",
  },
  directionsButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  myLocationButton: {
    position: "absolute",
    bottom: 120, // Di atas navbar (navbar bottom: 30, height ~70, gap ~20)
    right: 30, // Sejajar dengan sisi kanan navbar (paddingHorizontal navbar)
    backgroundColor: "#2563EB", // Warna biru navbar
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    zIndex: 2,
  },
  myLocationButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
