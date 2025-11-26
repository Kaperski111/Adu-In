import React, { useCallback } from "react";
import { View, TextInput, TouchableOpacity, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import historyIcon from "../../../assets/images/historyIcon.png";
import homeIcon from "../../../assets/images/homeIcon.png";
import addReportIcon from "../../../assets/images/addReportIcon.png";
import userIcon from "../../../assets/images/userIcon.png";
import underlineIcon from "../../../assets/images/underlineIcon.png";
import { useMap } from "./useHomepage";
import { useFocusEffect, useRouter } from "expo-router";

export default function HomePage() {
  const { activeTab, onTabPress, searchText, onSearchChange, resetActiveTab } = useMap();
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      resetActiveTab();
    }, [])
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#eeeeee" }}>
      {/* Maps area */}
      <View style={{ flex: 1, backgroundColor: "#eeeeee" }}></View>

      {/* Search bar */}
      <View
        style={{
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
        }}
      >
        <Ionicons name="search" size={27} color="#888" />
        <TextInput
          placeholder="Search..."
          style={{ flex: 1, paddingVertical: 14, marginLeft: 3 }}
          value={searchText}
          onChangeText={onSearchChange}
        />
      </View>

      {/* Bottom nav bar */}
      <View
        style={{
          position: "absolute",
          bottom: 30,
          left: 0,
          right: 0,
          alignItems: "center",
          paddingHorizontal: 30,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            paddingHorizontal: 50,
            backgroundColor: "#2563EB",
            borderRadius: 25,
            paddingVertical: 20,
            elevation: 10,
            width: "100%",
          }}
        >
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => {
              onTabPress("home");
              //default sudah home
            }}
          >
            <Image source={homeIcon} style={styles.icon} />
            {activeTab === "home" && <Image source={underlineIcon} style={styles.underline} />}
          </TouchableOpacity>

          {/* Add Report */}
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => {
              onTabPress("report");
              router.push("/");
            }}
          >
            <Image source={addReportIcon} style={styles.icon} />
            {activeTab === "report" && <Image source={underlineIcon} style={styles.underline} />}
          </TouchableOpacity>

          {/* History */}
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => {
              onTabPress("history");
              router.push("/(main)/reportdetail/page");
            }}
          >
            <Image source={historyIcon} style={styles.icon} />
            {activeTab === "history" && <Image source={underlineIcon} style={styles.underline} />}
          </TouchableOpacity>

          {/* User */}
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => {
              onTabPress("user");
              router.push("/(auth)/(login)/page");
            }}
          >
            <Image source={userIcon} style={styles.icon} />
            {activeTab === "user" && <Image source={underlineIcon} style={styles.underline} />}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  iconButton: {
    alignItems: "center",
  },
  icon: {
    width: 30,
    height: 30,
  },
  underline: {
    width: 30,
    height: 3,
    marginTop: 4,
  },
});