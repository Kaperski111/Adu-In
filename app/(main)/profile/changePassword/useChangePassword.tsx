import { supabase } from "@/lib/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

export function useChangePassword() { 
    const router = useRouter(); 
    const { 
        control, 
        setValue,
        getValues 
    } = useForm(
        { defaultValues: { 
            password: "",
            confirm: "", 
            }, 
        }
    ); 
    
    const [loading, setLoading] = useState(true);
    const [currPassword, setCurrPassword] = useState<string>("");
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    
    const loadUser = async () => { 
        try { 
            const storedUser = await AsyncStorage.getItem("currentUser");
            if (!storedUser) {
                console.log("No stored user found");
                throw new Error("Failed to load user data");
            }

            const user = JSON.parse(storedUser);
            const userId = user?.id;

            const { data, error } = await supabase
                .from("users")
                .select("password")
                .eq("id", userId)
                .single();

            if (error) {
                console.error("Error fetching user password:", error);
            }

            setCurrPassword(data?.password);

        } catch (error) { 
            console.error("Failed to load user profile:", error); 
        } finally { 
            setLoading(false); 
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

            setCurrPassword(currPassword);

            const password = getValues("password");
            const confirm = getValues("confirm");

            if(currPassword == password){
                throw new Error("Password masih sama dengan yang lama");
            }

            if(password != confirm){
                throw new Error("Password dan konfirmasi harus sama");
            }

            let updateData: { password: string;  } = {
                password: getValues("password"),
            };

            const { error: authError } = await supabase.auth.updateUser({
                password: password,
            });

            if (authError) throw authError;

            await supabase
                .from("users")
                .update(updateData)
                .eq("id", userId);

            await AsyncStorage.removeItem("currentUser");
            await supabase.auth.signOut();
            setShowSuccessModal(true);
            router.replace("/(auth)/(login)/page");
        } catch (err) {
            console.error("Update failed:", err);

        } finally {
            setLoading(false);
        }
    };

    const backToProfile = () => router.push("/(main)/profile/page");

    const handleCloseModal = () => {
        setShowSuccessModal(false);
    };

    useEffect(() => { 
        loadUser(); 
    }, []); 
    
    return { 
        control, 
        loading, 
        backToProfile,
        resolveUpdate,
        showSuccessModal, 
        handleCloseModal
    }; 
}