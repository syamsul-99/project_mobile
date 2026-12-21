import { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import {
    registerForPushNotificationsAsync,
    setupAndroidChannel,
} from "../../services/notificationService";

export default function PushScreen() {
  const { colors } = useTheme();
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    setupAndroidChannel();
  }, []);

  const handleRegister = async () => {
    const t = await registerForPushNotificationsAsync();
    setToken(t);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 20 }}
    >
      <Text
        style={{
          fontSize: 24,
          fontWeight: "bold",
          color: colors.text,
          marginBottom: 20,
        }}
      >
        Push Notification Token
      </Text>

      <TouchableOpacity
        onPress={handleRegister}
        style={{
          backgroundColor: colors.primary,
          padding: 16,
          borderRadius: 12,
          marginBottom: 20,
        }}
      >
        <Text
          style={{ color: "#fff", fontWeight: "bold", textAlign: "center" }}
        >
          📲 Daftarkan Token Push
        </Text>
      </TouchableOpacity>

      {token && (
        <View
          style={{
            backgroundColor: colors.surface,
            padding: 16,
            borderRadius: 12,
          }}
        >
          <Text
            style={{ fontWeight: "bold", color: colors.text, marginBottom: 8 }}
          >
            ExponentPushToken:
          </Text>
          <Text style={{ color: colors.primary, fontSize: 12 }} selectable>
            {token}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}
