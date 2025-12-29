import editProfileIcon from "@/assets/images/editReportIcon.png";
import BottomNavBar from "@/components/ui/bottomNavBar";
import BottomNavBarAdmin from "@/components/ui/bottomNavBarAdmin";
import SuccessModal from "@/components/ui/successModal";
import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Controller } from "react-hook-form";
import { Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useProfile } from "./useProfile";

export default function ProfilePage() {
    const {
        control,
        loading,
        goToEdit,
        goToChangePassword,
        logout,
        activeTab,
        onTabPress,
        isAdmin,
        showSuccessModal,
        handleCloseModal
    } = useProfile();

    // if (loading) return <Text>Loading...</Text>;

    useFocusEffect(
        useCallback(() => {
            onTabPress("user");
        }, [])
    );

    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <ScrollView style={styles.container}>
                <View style={styles.blueBackground}>
                    <View style={styles.headerRow}>
                        <TouchableOpacity
                            style={styles.backIconBox}
                            onPress={() => router.replace("/(main)/homepage/page")}
                        >
                            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                        </TouchableOpacity>

                        <Text style={styles.headerText}>
                            Profil
                        </Text>

                        <TouchableOpacity style={styles.editIconBox} onPress={goToEdit}>
                            <Image source={editProfileIcon} style={{ width: 20, height: 20 }}></Image>
                        </TouchableOpacity>
                    </View>
                    <Controller
                        control={control}
                        name="profilePicture"
                        render={({ field }) => (
                            <Image source={
                                field.value
                                    ? { uri: field.value }
                                    : require('../../../assets/images/Default_pfp.jpg')
                            }
                                style={styles.profileImage}
                            />
                        )
                        }
                    />
                    
                </View>

                <View style={styles.card}>
                    

                    <Controller
                        control={control}
                        name="username"
                        render={({ field }) => (
                            <TextInput style={styles.input} editable={false} value={field.value} />
                        )
                        }
                    />
                    <Controller
                        control={control}
                        name="email"
                        render={({ field }) => (
                            <TextInput style={styles.input} editable={false} value={field.value} />
                        )
                        }
                    />

                    <TouchableOpacity style={styles.acceptButton} onPress={goToChangePassword}>
                        <Text style={styles.buttonText}>Ganti Kata Sandi</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.logoutButton} onPress={logout}>
                        <Text style={styles.buttonText}>Keluar</Text>
                    </TouchableOpacity>

                
                </View>
                
            </ScrollView>
            <SuccessModal
                        visible={showSuccessModal}
                        message="Perubahan berhasil disimpan dan menunggu persetujuan."
                        onClose={handleCloseModal}
                      />
            {isAdmin ? (
                    <BottomNavBarAdmin activeTab={activeTab} onTabPress={onTabPress}/>) 
                    : (<BottomNavBar activeTab={activeTab} onTabPress={onTabPress}/>)}
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFFFFF",
    },

    headerBox: {
        backgroundColor: "#2F64F8",
        paddingTop: 60,
        paddingBottom: 80,
        alignItems: "center",
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
        position: "relative",
    },

    backIconBox: {
        position: "absolute",
        top: 60,
        left: 25,
        backgroundColor: "#FFFFFF22",
        padding: 10,
        borderRadius: 50,
    },

    headerText: {
        color: "#FFFFFF",
        fontSize: 28,
        fontWeight: "700",
    },

    editIconBox: {
        position: "absolute",
        top: 55,
        right: 25,
        backgroundColor: "#FFFFFF22",
        padding: 10,
        borderRadius: 50,
    },

    editIcon: {
        fontSize: 22,
        color: "#FFFFFF",
    },

    profileSection: {
        marginTop: -70,
        alignItems: "center",
        paddingHorizontal: 20,
    },

    profileImage: {
        width: 180,
        height: 180,
        borderRadius: 20,
        marginBottom: 25,
    },

    input: {
        width: "100%",
        backgroundColor: "#E3E3E3",
        paddingVertical: 15,
        paddingHorizontal: 20,
        borderRadius: 15,
        fontSize: 16,
        color: "#000",
        marginBottom: 20,
    },

    changePasswordButton: {
        width: "100%",
        backgroundColor: "#2F64F8",
        paddingVertical: 18,
        borderRadius: 15,
        marginTop: 10,
        marginBottom: 10,
        alignItems: "center",
    },

    changePasswordText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "600",
    },

    acceptButton: {
        width: "100%",
        backgroundColor: "#2F64F8",
        paddingVertical: 18,
        borderRadius: 15,
        marginTop: 10,
        alignItems: "center",
    },

    logoutButton: {
        width: "100%",
        backgroundColor: "#DC2626",
        paddingVertical: 18,
        borderRadius: 15,
        marginTop: 10,
        alignItems: "center",
    },

    buttonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "600",
    },

    blueBackground: {
        backgroundColor: "#2563EB",
        paddingTop: 25,
        paddingBottom: 80,
        alignItems: "center",
    },

    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        paddingHorizontal: 30,
        marginTop: 30,
        marginBottom: 20,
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