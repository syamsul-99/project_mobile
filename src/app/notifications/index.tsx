import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, Text, TouchableOpacity } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import {
  batalkanNotifikasi,
  hapusSemuaNotifikasi,
  jadwalkanNotifikasiTertunda,
  kirimNotifikasiInstan,
  scheduleDailyLunchReminder,
} from "../../services/notificationService";

export default function NotificationScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [lastId, setLastId] = useState<string | null>(null);

  const handleInstant = async () => {
    try {
      await kirimNotifikasiInstan();
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Gagal mengirim notifikasi instan.");
    }
  };

  const handleScheduled = async () => {
    try {
      const id = await jadwalkanNotifikasiTertunda(5);
      if (id) setLastId(id);
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Gagal menjadwalkan notifikasi.");
    }
  };

  const handleDaily = async () => {
    try {
      const id = await scheduleDailyLunchReminder();
      if (id) {
        setLastId(id);
        Alert.alert(
          "Terjadwal",
          "Alarm harian pukul 12:00 berhasil dijadwalkan.",
        );
      }
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Gagal menjadwalkan alarm harian.");
    }
  };

  const handleCancelLast = async () => {
    if (!lastId) return;
    try {
      await batalkanNotifikasi(lastId);
      setLastId(null);
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Gagal membatalkan notifikasi.");
    }
  };

  const handleClearAll = async () => {
    try {
      await hapusSemuaNotifikasi();
      setLastId(null);
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Gagal menghapus semua notifikasi.");
    }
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
        Notifikasi Lokal
      </Text>

      <TouchableOpacity
        onPress={handleInstant}
        style={{
          backgroundColor: colors.primary,
          padding: 16,
          borderRadius: 12,
          marginBottom: 12,
        }}
      >
        <Text
          style={{ color: "#fff", fontWeight: "bold", textAlign: "center" }}
        >
          🔔 Kirim Notifikasi Instan
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleScheduled}
        style={{
          backgroundColor: colors.primary,
          padding: 16,
          borderRadius: 12,
          marginBottom: 12,
        }}
      >
        <Text
          style={{ color: "#fff", fontWeight: "bold", textAlign: "center" }}
        >
          ⏰ Jadwalkan 5 Detik
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleDaily}
        style={{
          backgroundColor: colors.primary,
          padding: 16,
          borderRadius: 12,
          marginBottom: 12,
        }}
      >
        <Text
          style={{ color: "#fff", fontWeight: "bold", textAlign: "center" }}
        >
          📅 Alarm Harian (12:00)
        </Text>
      </TouchableOpacity>

      {lastId && (
        <TouchableOpacity
          onPress={handleCancelLast}
          style={{
            backgroundColor: colors.wrong,
            padding: 16,
            borderRadius: 12,
            marginBottom: 12,
          }}
        >
          <Text
            style={{ color: "#fff", fontWeight: "bold", textAlign: "center" }}
          >
            ❌ Batalkan Notifikasi Terakhir
          </Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        onPress={handleClearAll}
        style={{
          backgroundColor: colors.border,
          padding: 16,
          borderRadius: 12,
          marginBottom: 12,
        }}
      >
        <Text
          style={{
            color: colors.text,
            fontWeight: "bold",
            textAlign: "center",
          }}
        >
          🗑️ Hapus Semua Notifikasi
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => router.push("/notifications/push")}
        style={{
          backgroundColor: colors.primary,
          padding: 16,
          borderRadius: 12,
          marginTop: 12,
        }}
      >
        <Text
          style={{ color: "#fff", fontWeight: "bold", textAlign: "center" }}
        >
          📲 Ke Halaman Push Token
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
