import SameReportFailModal from "@/components/ui/sameReportFailModal";
import SuccessModal from "@/components/ui/successModal";
import { router, Stack } from "expo-router";
import { Controller } from "react-hook-form";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSignup } from "./useSignup";

export default function SignupPage() {
  const {
    email,
    username,
    password,
    confirm,
    control,
    errors,
    handleSubmit,
    handleSignup,
    showSuccessModal,
    handleCloseModal,
    showSameReportModal,
    handleCloseSameReportModal,
  } = useSignup();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Text style={styles.title}>Akun Baru</Text>

          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <>
                <TextInput
                  placeholder="Email"
                  value={field.value || ""}
                  onChangeText={field.onChange}
                  style={styles.input}
                />
                {errors.email && <Text style={styles.error}>{errors.email.message}</Text>}
              </>
            )}
          />

          <Controller
            control={control}
            name="username"
            render={({ field }) => (
              <>
                <TextInput
                  placeholder="Username"
                  value={field.value || ""}
                  onChangeText={field.onChange}
                  style={styles.input}
                />
                {errors.username && <Text style={styles.error}>{errors.username.message}</Text>}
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
                  secureTextEntry
                  value={field.value || ""}
                  onChangeText={field.onChange}
                  style={styles.input}
                />
                {errors.password && <Text style={styles.error}>{errors.password.message}</Text>}
              </>
            )}
          />

          <Controller
            control={control}
            name="confirm"
            render={({ field }) => (
              <>
                <TextInput
                  placeholder="Konfirmasi Password"
                  secureTextEntry
                  value={field.value || ""}
                  onChangeText={field.onChange}
                  style={styles.input}
                />
                {errors.confirm && <Text style={styles.error}>{errors.confirm.message}</Text>}
              </>
            )}
          />
          <TouchableOpacity onPress={() => router.replace("/(auth)/(login)/page")}>
            <Text style={styles.backToLogin}>Sudah punya akun? Masuk</Text>
          </TouchableOpacity>


          <TouchableOpacity onPress={handleSubmit(handleSignup)} style={styles.signupButton}>
            <Text style={styles.signupText}>Buat Akun</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
      <SuccessModal
        visible={showSuccessModal}
        message="Akun berhasil dibuat, mohon verifikasi akun di email anda."
        onClose={handleCloseModal}
      />

      <SameReportFailModal
        visible={showSameReportModal}
        message="Pendaftaran akun gagal."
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
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
  },
  error: {
    color: "red",
    fontSize: 13,
    marginBottom: 12,
    marginLeft: 4
  },
  signupButton: {
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  signupText: {
    color: "#ffffff",
    textAlign: "center",
    fontWeight: "600",
  },
  separator: {
    textAlign: "center",
    color: "#9ca3af",
    marginBottom: 12,
  },
  backToLogin: {
  textAlign: "center",
  color: "#2563eb",
  fontWeight: "600",
  marginBottom: 12
}

});