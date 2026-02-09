import SameReportFailModal from "@/components/ui/sameReportFailModal";
import SuccessModal from "@/components/ui/successModal";
import { Stack } from "expo-router";
import { Controller } from "react-hook-form";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useForgotPassword } from "./useForgotPassword";

export default function ForgotPasswordPage() {
  const {
    control,
    handleSubmit,
    errors,
    submitForgotPassword,
    isLoading,
    showSuccessModal,
    showSameReportModal,
    handleCloseModal,
    handleCloseSameReportModal
  } = useForgotPassword();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Text style={styles.title}>Lupa Password</Text>

          <Text style={styles.subtitle}>
            Masukkan email yang terdaftar untuk menerima link reset password.
          </Text>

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
                {errors.email && (
                  <Text style={styles.error}>{errors.email.message}</Text>
                )}
              </>
            )}
          />

          <TouchableOpacity
            onPress={handleSubmit(submitForgotPassword)}
            style={styles.buttonAccept}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? "Mengirim..." : "Kirim Link Reset"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
        <SuccessModal
            visible={showSuccessModal}
            message="Silahkan cek email anda"
            onClose={handleCloseModal}
        />
                  
        <SameReportFailModal
            visible={showSameReportModal}
            message={"Gagal dalam mengirim email, Apakah anda sudah mendaftar?"}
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
    marginBottom: 12,
    textAlign: "center",
    color: "#000000",
  },
  subtitle: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
    marginBottom: 24,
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
  buttonAccept: {
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  buttonText: {
    color: "#ffffff",
    textAlign: "center",
    fontWeight: "600",
  },
});
