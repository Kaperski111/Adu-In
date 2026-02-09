import FailModal from "@/components/ui/sameReportFailModal";
import SuccessModal from "@/components/ui/successModal";
import { Stack } from "expo-router";
import { Controller } from "react-hook-form";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { useChangePassword } from "./useChangePassword";


export default function ChangePasswordPage() {
    const {
        control,
        loading,
        backToProfile,
        resolveUpdate,
        showSuccessModal,
        handleCloseModal,
        showErrorModal,
        errorMessage,
        handleCloseErrorModal,
    } = useChangePassword();

    // if (loading) return <Text>Loading...</Text>;

    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <ScrollView
                contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.container}>

                    <View style={styles.headerRow}>
                        <TouchableOpacity onPress={backToProfile}>
                            <Icon name="chevron-back" size={28} color="#000" />
                        </TouchableOpacity>

                        <Text style={styles.headerTitle}>Kata Sandi</Text>

                        <View style={{ width: 28 }} />
                    </View>

                    <View style={styles.paddingBox}>

                    </View>

                    <View style={styles.content}>

                        <Controller
                            control={control}
                            name="password"
                            render={({ field }) => (
                                <TextInput
                                    style={styles.input}
                                    placeholder="Password baru"
                                    placeholderTextColor="#999"
                                    value={field.value}
                                    onChangeText={field.onChange}
                                />
                            )}
                        />

                        <Controller
                            control={control}
                            name="confirm"
                            render={({ field }) => (
                                <TextInput
                                    style={styles.input}
                                    placeholder="Konfirmasi password"
                                    placeholderTextColor="#999"
                                    value={field.value}
                                    onChangeText={field.onChange}
                                />
                            )}
                        />

                        <TouchableOpacity style={styles.updateButton} onPress={resolveUpdate}>
                            <Text style={styles.updateText}>Perbarui</Text>
                        </TouchableOpacity>

                    </View>

                </View>
            </ScrollView>
            <SuccessModal
                visible={showSuccessModal}
                message="Perubahan password berhasil disimpan."
                onClose={handleCloseModal}
            />

            <FailModal
                visible={showErrorModal}
                message={errorMessage}
                onClose={handleCloseErrorModal}
            />

        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F9F9F9",
        paddingTop: 20,
        alignItems: "center",
    },

    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        paddingHorizontal: 20,
        paddingTop: 20,
        marginBottom: 25,
    },


    backButton: {
        alignSelf: "flex-start",
        marginLeft: 20,
        marginTop: 0,
    },

    headerTitle: {
        fontSize: 24,
        fontWeight: "700",
        color: "#000",
        marginBottom: 0,
    },

    paddingBox: {
        width: "80%",
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderRadius: 14,
        marginBottom: 40,
    },

    content: {
        width: "100%",
        paddingHorizontal: 20,
        gap: 16,
    },

    input: {
        width: "100%",
        backgroundColor: "#fff",
        paddingVertical: 14,
        paddingHorizontal: 18,
        borderRadius: 14,
        fontSize: 16,
        color: "#000",
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 2,
    },

    updateButton: {
        width: "100%",
        backgroundColor: "#2F64F8",
        paddingVertical: 16,
        borderRadius: 14,
        marginTop: 10,
        alignItems: "center",
    },

    updateText: {
        color: "#fff",
        fontSize: 17,
        fontWeight: "600",
    },
});