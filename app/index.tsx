import { supabase } from "@/lib/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';

export default function Index() {
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      // Supabase otomatis restore session dari AsyncStorage (karena persistSession: true)
      // Cek session yang sudah di-restore
      const { data: { session }, error } = await supabase.auth.getSession();

      if (error) {
        console.log("Error getting session:", error);
        setIsCheckingSession(false);
        return;
      }

      if (session && session.user) {
        // Session valid, user sudah login
        setIsAuthenticated(true);
      } else {
        // Tidak ada session, pastikan storage bersih
        await AsyncStorage.removeItem("supabase_session");
        await AsyncStorage.removeItem("currentUser");
        await AsyncStorage.removeItem("userUsername");
      }

      setIsCheckingSession(false);
    } catch (error) {
      console.error("Error checking session:", error);
      setIsCheckingSession(false);
    }
  };

  // Tampilkan loading saat cek session
  if (isCheckingSession) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  // Redirect berdasarkan status authentication
  if (isAuthenticated) {
    return <Redirect href="/(main)/homepage/page" />;
  }

  return <Redirect href="/(auth)/(login)/page" />;
  // return <Redirect href="/resetpassword/page" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
});

// export default function Index() {
//   return <Redirect href="/(main)/map/page" />;
// }