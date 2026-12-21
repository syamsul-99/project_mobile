import * as Clipboard from "expo-clipboard";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../../context/ThemeContext";
import {
  registerForPushNotificationsAsync,
  setupAndroidChannel,
} from "../../services/notificationService";

export default function PushScreen() {
  const { colors } = useTheme();
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setupAndroidChannel();
  }, []);

  const handleRegister = async () => {
    setLoading(true);
    try {
      const t = await registerForPushNotificationsAsync();
      setToken(t);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!token) return;
    await Clipboard.setStringAsync(token);
    Alert.alert("Tersalin", "Push token berhasil disalin!");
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
        disabled={loading}
        style={{
          backgroundColor: colors.primary,
          padding: 16,
          borderRadius: 12,
          marginBottom: 20,
          alignItems: "center",
        }}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text
            style={{ color: "#fff", fontWeight: "bold", textAlign: "center" }}
          >
            📲 Daftarkan Token Push
          </Text>
        )}
      </TouchableOpacity>

      {token && (
        <View
          style={{
            backgroundColor: colors.surface,
            padding: 16,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text
            style={{ fontWeight: "bold", color: colors.text, marginBottom: 8 }}
          >
            ExponentPushToken:
          </Text>
          <Text
            style={{ color: colors.primary, fontSize: 12, marginBottom: 14 }}
            selectable
          >
            {token}
          </Text>

          <TouchableOpacity
            onPress={handleCopy}
            style={{
              backgroundColor: colors.primary,
              padding: 12,
              borderRadius: 8,
              alignItems: "center",
            }}
          >
            <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 14 }}>
              📋 Salin Token
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}
