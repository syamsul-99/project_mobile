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
    Alert.alert(
      "Disalin",
      "Token sudah ada di clipboard. Tempel di https://expo.dev/notifications",
    );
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
          marginBottom: 16,
        }}
      >
        Push Notification Token
      </Text>

      <View
        style={{
          backgroundColor: colors.surface,
          padding: 16,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: 16,
        }}
      >
        <Text
          style={{ fontWeight: "bold", color: colors.text, marginBottom: 8 }}
        >
          ExponentPushToken:
        </Text>
        <Text
          style={{
            color: token ? colors.primary : colors.textMuted,
            fontSize: 13,
          }}
          selectable
        >
          {token ?? "Belum ada token. Tekan tombol di bawah."}
        </Text>
      </View>

      <TouchableOpacity
        onPress={handleRegister}
        disabled={loading}
        style={{
          backgroundColor: colors.primary,
          padding: 16,
          borderRadius: 12,
          marginBottom: 12,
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

      <TouchableOpacity
        onPress={handleCopy}
        disabled={!token}
        style={{
          backgroundColor: colors.surface,
          padding: 14,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.primary,
          alignItems: "center",
          opacity: token ? 1 : 0.4,
          marginBottom: 16,
        }}
      >
        <Text style={{ color: colors.primary, fontWeight: "bold", fontSize: 14 }}>
          📋 Salin Token
        </Text>
      </TouchableOpacity>

      <Text style={{ color: colors.textMuted, fontSize: 12, lineHeight: 18 }}>
        Uji kirim: buka https://expo.dev/notifications, tempel token, lalu isi
        data JSON:{"\n"}
        {'{"screen": "/quiz", "orderId": "ORD-771"}'}
      </Text>
    </ScrollView>
  );
}
