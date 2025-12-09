import { Controller } from "react-hook-form";
import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useEditProfile } from "./useEditProfile";
import { Stack, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import cancelEditIcon from "@/assets/images/cancelUpdateIcon.png"

export default function EditProfilePage() {
    const {
        control,
        loading,
        backToMain,
        pickImage,
        resolveUpdate
    } = useEditProfile();

    // if (loading) return <Text>Loading...</Text>;

    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <View style={styles.container}>

                <TouchableOpacity style={styles.cancelButton} onPress={backToMain}>
                   <Image source={cancelEditIcon} style={{ width: 72, height: 24 }}></Image>
                </TouchableOpacity>

                <View style={styles.headerBox}>
                    <Text style={styles.headerTitle}>Profil</Text>
                </View>

                <View style={styles.contentBox}>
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

                    <Controller
                        control={control}
                        name="username"
                        render={({ field }) => (
                            <TextInput
                                style={styles.input}
                                editable={true}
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
    headerTitle: {
        color: "#FFFFFF",
        fontSize: 30,
        fontWeight: "700",
        marginTop: 20,
        marginBottom: 50,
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
});