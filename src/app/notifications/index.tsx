import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity } from "react-native";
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
        onPress={kirimNotifikasiInstan}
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
        onPress={async () => {
          const id = await jadwalkanNotifikasiTertunda(5);
          setLastId(id);
        }}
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
        onPress={scheduleDailyLunchReminder}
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
          onPress={() => batalkanNotifikasi(lastId)}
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
        onPress={hapusSemuaNotifikasi}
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

      {/* TOMBOL BARU: NAVIGASI KE PUSH TOKEN */}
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
