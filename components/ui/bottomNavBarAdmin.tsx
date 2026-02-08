import { useRouter } from "expo-router";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";
import type { TabType } from "../../app/(main)/homepage/useHomepage";
import addReportIcon from "../../assets/images/addReportIcon.png";
import historyIcon from "../../assets/images/historyIcon.png";
import homeIcon from "../../assets/images/homeIcon.png";
import underlineIcon from "../../assets/images/underlineIcon.png";
import userAdminIcon from "../../assets/images/userAdminIcon.png";
import userIcon from "../../assets/images/userIcon.png";

type BottomNavBarProps = {
  activeTab: TabType;
  onTabPress: (tab: TabType) => void;
};

export default function BottomNavBar({ activeTab, onTabPress }: BottomNavBarProps) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.nav}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => {
            if (activeTab !== "home") {      
              onTabPress("home");
              router.replace("/(main)/homepage/page");
            }
          }}
        >
          <Image source={homeIcon} style={styles.icon} />
          {activeTab === "home" && <Image source={underlineIcon} style={styles.underline} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => {
            if (activeTab !== "report") {
              onTabPress("report");
              router.push("/(main)/addreport/page");
            }
          }}
        >
          <Image source={addReportIcon} style={styles.icon} />
          {activeTab === "report" && <Image source={underlineIcon} style={styles.underline} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => {
            if (activeTab !== "history") {
              onTabPress("history");
              router.push("/(main)/reporthistory/page");
            }
          }}
        >
          <Image source={historyIcon} style={styles.icon} />
          {activeTab === "history" && <Image source={underlineIcon} style={styles.underline} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => {
            if (activeTab !== "user") {
              onTabPress("user");
              router.push("/(main)/profile/page");
            }
          }}
        >
          <Image source={userIcon} style={styles.icon} />
          {activeTab === "user" && <Image source={underlineIcon} style={styles.underline} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => {
            if (activeTab !== "update") {
              onTabPress("update");
              router.push("/(main)/accupdate/page");
            }
          }}
        >
          <Image source={userAdminIcon} style={styles.icon} />
          {activeTab === "update" && <Image source={underlineIcon} style={styles.underline} />}
        </TouchableOpacity>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: 30,
  },
  nav: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 50,
    backgroundColor: "#2563EB",
    borderRadius: 25,
    paddingVertical: 20,
    elevation: 10,
    width: "100%",
  },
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
