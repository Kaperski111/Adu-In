import { supabase } from "@/lib/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Buffer } from "buffer";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

export function useEditProfile() { 
    const router = useRouter();
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showSameReportModal, setShowSameReportModal] = useState(false); 
    const { 
        control, 
        setValue,
        getValues 
    } = useForm(
        { defaultValues: { 
            username: "",
            email: "", 
            profilePicture: "", }, 
        }
    ); 
    
    const [loading, setLoading] = useState(true); 
    const [imageFile, setImageFile] = useState<string|null>(null);
    
    const loadUser = async () => { 
        try { 
            const storedUser = await AsyncStorage.getItem("currentUser");
            if (!storedUser) {
                console.log("No stored user found");
                return;
            }

            const user = JSON.parse(storedUser);
            const userId = user?.id;

            const { data, error } = await supabase
                .from("users")
                .select("username, email, picture")
                .eq("id", userId)
                .single();

            if (error) {
                console.error("Error fetching user profile:", error);
            }

            setValue("username", data?.username || "");
            setValue("email", data?.email || "");
            setValue("profilePicture", data?.picture || "");

        } catch (error) { 
            console.error("Failed to load user profile:", error); 
        } finally { 
            setLoading(false); 
        } 
    }; 

    const pickImage = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            alert("Permission needed to access gallery");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.8,
        });

        if (!result.canceled) {
            const uri = result.assets[0].uri;
            setImageFile(uri);
            setValue("profilePicture", uri);
        }
    };
    
    const uploadImageToSupabase = async (uri: string, userId: string) => {
        try {
            const fileExt = uri.split(".").pop();
            const fileName = `${userId}_${Date.now()}.${fileExt}`;
            const filePath = `profile/${fileName}`;

            const fileData = await FileSystem.readAsStringAsync(uri, {
                encoding: "base64",
            });

            const { error: uploadError } = await supabase.storage
                .from("user-profile")
                .upload(filePath, Buffer.from(fileData, "base64"), {
                    contentType: "image/jpeg",
                });

            if (uploadError) {
                console.error(uploadError);
                return null;
            }

            const { data } = supabase.storage
                .from("user-profile")
                .getPublicUrl(filePath);

            return data.publicUrl;

        } catch (err) {
            console.error("Upload error:", err);
            return null;
        }
    };

    const resolveUpdate = async () => {
        setLoading(true);

        try {
            const storedUser = await AsyncStorage.getItem("currentUser");
            
            if (!storedUser) {
                throw new Error("No user stored in AsyncStorage");
            }

            const user = JSON.parse(storedUser);
            const userId = user?.id;

            let updateData: { username: string; picture?: string } = {
                username: getValues("username"),
            };

            if (imageFile) {
                const imageUrl = await uploadImageToSupabase(imageFile, userId);
                if(imageUrl){
                    updateData.picture = imageUrl;
                }
            }

            const { error } = await supabase
                .from("users")
                .update(updateData)
                .eq("id", userId);

            if (error) {
                setShowSameReportModal(true)
                console.log("Failed to update:", error);
            } else {
                setShowSuccessModal(true);
                await AsyncStorage.setItem("userUsername", updateData.username);
            }

            router.push("/(main)/profile/page");
        } catch (err) {
            console.error("Update failed:", err);

        } finally {
            setLoading(false);
        }
    };

    const backToMain = () => router.push("/(main)/profile/page");

    const handleCloseModal = () => {
        setShowSuccessModal(false);
    };

    const handleCloseSameReportModal = () => {
        setShowSameReportModal(false);
    };

    useEffect(() => { 
        loadUser(); 
    }, []); 
    
    return { 
        control, 
        loading, 
        backToMain,
        pickImage,
        resolveUpdate,
        showSuccessModal,
        handleCloseModal,
        showSameReportModal,
        handleCloseSameReportModal,
    }; 
}