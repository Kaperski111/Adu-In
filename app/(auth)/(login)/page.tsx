import SameReportFailModal from "@/components/ui/sameReportFailModal";
import SuccessModal from "@/components/ui/successModal";
import { Stack, useRouter } from "expo-router";
import { Controller } from "react-hook-form";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useLogin } from "./useLogin";

export default function LoginPage() {
  const router = useRouter();
  const {
    control,
    handleSubmit,
    errors,
    validateLogin,
    showSuccessModal,
    showSameReportModal,
    failMessage,
    handleCloseModal,
    handleCloseSameReportModal,
    isLoading,
    handleForgotPassword
  } = useLogin();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
        <View style={styles.container}>
          <Text style={styles.title}>Hai, Selamat Datang!</Text>
          
          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <>
                <TextInput
                  placeholder="Email"
                  placeholderTextColor="#999"
                  value={field.value || ""}
                  onChangeText={field.onChange}
                  style={styles.input}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                {errors.email && <Text style={styles.error}>{errors.email.message}</Text>}
              </>
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <>
                <TextInput
                  placeholder="Password"
                  placeholderTextColor="#999"
                  secureTextEntry
                  value={field.value || ""}
                  onChangeText={field.onChange}
                  style={styles.input}
                  autoCapitalize="none"
                />
                {errors.password && <Text style={styles.error}>{errors.password.message}</Text>}
              </>
            )}
          />
          <TouchableOpacity
            onPress={handleForgotPassword}
            style={styles.forgotPasswordContainer}
          >
            <Text style={styles.forgotPasswordText}>Lupa password?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => {
              try {
                handleSubmit(validateLogin)();
              } catch (error) {
                console.log("Button press error:", error);
              }
            }} 
            style={styles.loginButton}
            disabled={isLoading}
          >
            <Text style={styles.loginText}>{isLoading ? "Loading..." : "Masuk"}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push("/(auth)/(signup)/page")}>
            <Text style={styles.signupText}>Buat Akun Baru</Text>
          </TouchableOpacity>
        </View> 
      </ScrollView>
      
      <SuccessModal
        visible={showSuccessModal}
        message="Perubahan berhasil disimpan dan menunggu persetujuan."
        onClose={handleCloseModal}
      />
            
      <SameReportFailModal
        visible={showSameReportModal}
        message={failMessage}
        onClose={handleCloseSameReportModal}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 32,
    textAlign: "center",
    color: "#000000",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    backgroundColor: "#ffffff",
    color: "#000000",
  },
  error: {
    color: "red",
    fontSize: 14,
    marginBottom: 8,
  },
  loginButton: {
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  loginText: {
    color: "#ffffff",
    textAlign: "center",
    fontWeight: "600",
  },
  separator: {
    textAlign: "center",
    color: "#9ca3af",
    marginBottom: 12,
  },
  googleText: {
    textAlign: "center",
    fontWeight: "600",
  },
  signupText: {
    textAlign: "center",
    color: "#2563eb",
    fontWeight: "600",
  },
  forgotPasswordContainer: {
    alignSelf: "flex-end",
    marginBottom: 20,
  },

  forgotPasswordText: {
    fontSize: 12,
    color: "#007AFF",
  },
});