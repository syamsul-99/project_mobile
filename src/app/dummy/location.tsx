// ============================================================================
// DUMMY — Modul 5: Location/GPS (expo-location)
// Buka lewat /dummy/location. Tidak dipakai di demo.
//
// Alur yang ditanyakan asisten:
//   tekan tombol -> minta izin -> cek status -> ambil posisi -> simpan ke state
//   -> tampilkan latitude, longitude, accuracy
// ============================================================================

import * as Location from "expo-location";
import { Stack } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";

export default function DummyLocationScreen() {
  const { colors } = useTheme();

  // Awalnya null. Karena itu tampilan harus dijaga dengan `location && ...`,
  // kalau tidak akan error "location is possibly null".
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [status, setStatus] = useState<string>("belum diminta");
  const [loading, setLoading] = useState(false);

  const kotak = {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  };

  const getLocation = async () => {
    setLoading(true);
    try {
      // 1. Minta izin. Hasilnya PermissionResponse, kita hanya butuh `status`.
      const { status: izin } =
        await Location.requestForegroundPermissionsAsync();
      setStatus(izin); // "granted" | "denied" | "undetermined"

      // 2. Kalau tidak diizinkan, berhenti. Jangan lanjut ambil posisi.
      if (izin !== "granted") return;

      // 3. getCurrentPositionAsync juga async, jadi harus di-await.
      const posisi = await Location.getCurrentPositionAsync({});
      setLocation(posisi);
    } catch (error) {
      setStatus(String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: "Dummy · Location" }} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Text style={{ fontSize: 22, fontWeight: "bold", color: colors.text }}>
          Location / GPS
        </Text>
        <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 4 }}>
          Library: expo-location
        </Text>

        <View style={{ ...kotak, marginTop: 20 }}>
          <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
            Status izin: <Text style={{ fontWeight: "bold" }}>{status}</Text>
          </Text>

          <TouchableOpacity
            onPress={getLocation}
            disabled={loading}
            style={{
              backgroundColor: colors.primary,
              padding: 14,
              borderRadius: 10,
              alignItems: "center",
              marginTop: 12,
            }}
          >
            <Text style={{ color: colors.primaryText, fontWeight: "bold" }}>
              {loading ? "Mengambil..." : "Ambil Lokasi"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Conditional rendering: hanya tampil kalau location sudah ada isinya. */}
        {location ? (
          <View style={kotak}>
            <Text
              style={{ fontSize: 16, fontWeight: "bold", color: colors.text }}
            >
              Data perangkat
            </Text>
            {[
              ["Latitude", location.coords.latitude],
              ["Longitude", location.coords.longitude],
              ["Accuracy", `${location.coords.accuracy} m`],
              ["Altitude", `${location.coords.altitude ?? "-"} m`],
            ].map(([label, nilai]) => (
              <View
                key={String(label)}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  paddingVertical: 6,
                }}
              >
                <Text style={{ color: colors.textMuted, fontSize: 13 }}>
                  {label}
                </Text>
                <Text style={{ color: colors.text, fontSize: 13 }}>
                  {String(nilai)}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={kotak}>
            <Text style={{ color: colors.textMuted, fontSize: 13 }}>
              Belum ada data. Informasi lokasi sengaja tidak ditampilkan karena
              state masih null — ini yang disebut conditional rendering.
            </Text>
          </View>
        )}

        <View style={kotak}>
          <Text style={{ fontSize: 16, fontWeight: "bold", color: colors.text }}>
            Yang ditanya asisten
          </Text>
          <Text
            style={{
              fontSize: 13,
              lineHeight: 20,
              color: colors.textMuted,
              marginTop: 8,
            }}
          >
            1. Fungsi minta izin: requestForegroundPermissionsAsync().{"\n"}
            2. Fungsi ambil posisi: getCurrentPositionAsync().{"\n"}
            3. Keduanya async, jadi wajib di-await.{"\n"}
            4. Hasil posisi disimpan sebagai LocationObject di state.{"\n"}
            5. Data koordinat ada di properti coords, bukan di root objek.{"\n"}
            6. Kalau status "denied", jangan lanjut ambil posisi.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
