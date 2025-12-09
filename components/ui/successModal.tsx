import { View, Text, Image, TouchableOpacity, Modal } from "react-native";
import thumbUpIcon from "../../assets/images/thumbUpIcon.png";

export default function SuccessModal({ visible, message, onClose }: {
  visible: boolean;
  message: string;
  onClose: () => void;
}) {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.4)",
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 24,
        }}
      >
        <View
          style={{
            backgroundColor: "#FFFFFF",
            width: 280,
            height: 250,
            borderRadius: 16,
            alignItems: "center",
            paddingVertical: 20,
            justifyContent: "space-between",
          }}
        >
          <View style={{ alignItems: "center" }}>
            <Image
              source={thumbUpIcon}
              style={{ width: 100, height: 100, marginBottom: 8 }}
            />

            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                textAlign: "center",
              }}
            >
              {message}
            </Text>
          </View>

          <TouchableOpacity
            style={{
              backgroundColor: "#1C64F2",
              paddingVertical: 8,
              paddingHorizontal: 28,
              borderRadius: 6,
              marginBottom: 10,
              marginTop: 15,
            }}
            onPress={onClose}
          >
            <Text style={{ color: "#fff", fontWeight: "600" }}>Tutup</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
