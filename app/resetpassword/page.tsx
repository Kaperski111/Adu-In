import SameReportFailModal from "@/components/ui/sameReportFailModal";
import SuccessModal from "@/components/ui/successModal";
import { Stack, useLocalSearchParams } from "expo-router";
import { Controller } from "react-hook-form";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useResetPassword } from "./useResetPassword";

export default function ResetPasswordPage() {
    const searchParams = useLocalSearchParams<Record<string, string>>();
    const {
        control,
        handleSubmit,
        isLoading,
        onSubmit,
        showSuccessModal,
        showSameReportModal,
        handleCloseModal,
        handleCloseSameReportModal
    } = useResetPassword(searchParams);

    return (
        <>
        <Stack.Screen options={{ headerShown: false }} />
        <ScrollView
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
        >
            <View style={styles.container}>
                <Text style={styles.title}>Reset Password</Text>

                <Controller
                    control={control}
                    name="password"
                    render={({ field, fieldState }) => (
                        <>
                            <TextInput
                                placeholder="Password Baru"
                                placeholderTextColor="#999"
                                secureTextEntry
                                value={field.value}
                                onChangeText={field.onChange}
                                style={styles.input}
                            />
                            {fieldState.error && <Text style={styles.error}>{fieldState.error.message}</Text>}
                        </>
                    )}
                />

                <Controller
                    control={control}
                    name="confirmPassword"
                    render={({ field, fieldState }) => (
                        <>
                            <TextInput
                                placeholder="Konfirmasi Password"
                                placeholderTextColor="#999"
                                secureTextEntry
                                value={field.value}
                                onChangeText={field.onChange}
                                style={styles.input}
                            />
                            {fieldState.error && <Text style={styles.error}>{fieldState.error.message}</Text>}
                        </>
                    )}
                />

                <TouchableOpacity
                    onPress={handleSubmit(onSubmit)}
                    style={styles.buttonAccept}
                    disabled={isLoading}
                >
                    <Text style={styles.buttonText}>{isLoading ? "Mengirim..." : "Simpan Password"}</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>

        <SuccessModal
            visible={showSuccessModal}
            message="Password berhasil diganti"
            onClose={handleCloseModal}
        />
                          
        <SameReportFailModal
            visible={showSameReportModal}
            message={"Password gagal diganti"}
            onClose={handleCloseSameReportModal}
        />
        </>
    );
}

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#ffffff",
        paddingHorizontal: 24,
        justifyContent: "center", 
        alignItems: "center",     
    },
    title: {
        fontSize: 24,
        fontWeight: "600",
        marginBottom: 32,
        textAlign: "center",
        color: "#000000",
    },
    input: {
        width: "100%",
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
        alignSelf: "flex-start",
    },
    buttonAccept: {
        width: "100%",
        backgroundColor: "#2563eb",
        paddingVertical: 12,
        borderRadius: 12,
        marginTop: 16,
    },
    buttonText: {
        color: "#ffffff",
        textAlign: "center",
        fontWeight: "600",
    },
    subtitle: {
        fontSize: 14,
        color: "#6b7280",
        textAlign: "center",
        marginBottom: 24,
    },
});
