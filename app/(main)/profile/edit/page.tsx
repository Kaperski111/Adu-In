import cancelEditIcon from "@/assets/images/cancelUpdateIcon.png";
import SameReportFailModal from "@/components/ui/sameReportFailModal";
import SuccessModal from "@/components/ui/successModal";
import { Stack } from "expo-router";
import { Controller } from "react-hook-form";
import { Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useEditProfile } from "./useEditProfile";

export default function EditProfilePage() {
    const {
        control,
        loading,
        backToMain,
        pickImage,
        resolveUpdate,
        showSuccessModal,
        handleCloseModal,
        showSameReportModal,
        handleCloseSameReportModal,
    } = useEditProfile();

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
            <View style={styles.blueBackground}>
              <View style={styles.headerRow}>
                <Text style={styles.headerTitle}>Profil</Text>

                <TouchableOpacity onPress={backToMain}>
                  <Image source={cancelEditIcon} style={{ width: 72, height: 24 }} />
                </TouchableOpacity>
              </View>

              <Controller
                control={control}
                name="profilePicture"
                render={({ field }) => (
                  <TouchableOpacity onPress={pickImage}>
                    <Image
                      source={
                        field.value
                          ? { uri: field.value }
                          : require("../../../../assets/images/Default_pfp.jpg")
                      }
                      style={styles.profileImage}
                    />
                  </TouchableOpacity>
                )}
              />
            </View>

            <View style={styles.card}>
              <Controller
                control={control}
                name="username"
                render={({ field }) => (
                  <TextInput
                    style={styles.input}
                    value={field.value}
                    onChangeText={field.onChange}
                  />
                )}
              />

              <Controller
                control={control}
                name="email"
                render={({ field }) => (
                  <TextInput
                    style={[styles.input, styles.emailInput]}
                    editable={false}
                    value={field.value}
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
          message="Perubahan profil berhasil disimpan."
          onClose={handleCloseModal}
        />
        
        <SameReportFailModal
          visible={showSameReportModal}
          message="Perubahan profil gagal."
          onClose={handleCloseSameReportModal}
        />
    </>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F9F9F9",
    },

    cancelButton: {
        position: "absolute",
        top: 45,
        right: 20,
        zIndex: 10,
        // backgroundColor: "#ffffffaa",
        paddingVertical: 8,
        // borderRadius: 20,
    },
    cancelText: {
        color: "#DF4B4B",
        fontWeight: "600",
        fontSize: 15,
    },

    headerBox: {
        backgroundColor: "#2F64F8",
        height: 180,
        justifyContent: "center",
        alignItems: "center",
        borderBottomLeftRadius: 50,
        borderBottomRightRadius: 50,
    },

    contentBox: {
        marginTop: -70,
        alignItems: "center",
        paddingHorizontal: 25,
    },

    profileImage: {
        width: 160,
        height: 160,
        borderRadius: 20,
        marginBottom: 25,
    },

    input: {
        width: "100%",
        backgroundColor: "#FFFFFF",
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 15,
        fontSize: 16,
        fontWeight: "600",
        color: "#000",
        marginBottom: 20,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 2,
    },

    emailInput: {
        backgroundColor: "#D9D9D9",
        fontWeight: "400",
        color: "#555",
    },

    updateButton: {
        width: "100%",
        backgroundColor: "#2F64F8",
        paddingVertical: 18,
        borderRadius: 15,
        marginTop: 10,
        alignItems: "center",
    },

    updateText: {
        color: "#FFFFFF",
        fontSize: 17,
        fontWeight: "600",
    },

    icon: {
        fontSize: 24,
        color: "white",
    },

    blueBackground: {
        backgroundColor: "#2563EB",
        paddingTop: 60,
        paddingBottom: 100,
        alignItems: "center",
    },

    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        width: "100%",
        paddingHorizontal: 30,
        marginBottom: 20,
    },

    headerTitle: {
        color: "#FFFFFF",
        fontSize: 28,
        fontWeight: "700",
    },

    card: {
        marginTop: -40,
        backgroundColor: "#fff",
        padding: 20,
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        minHeight: 600,
    },
});