// ============================================================================
// DUMMY — Library device access TAMBAHAN (expo-sensors)
// Buka lewat /dummy/sensor. Tidak dipakai di demo.
//
// Modul 5 mewajibkan minimal satu library device access selain location,
// camera, dan document-picker. Accelerometer dipilih karena tidak butuh
// permission dan jalan di Expo Go.
// ============================================================================

import { Accelerometer } from "expo-sensors";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";

export default function DummySensorScreen() {
  const { colors } = useTheme();
  const [data, setData] = useState({ x: 0, y: 0, z: 0 });
  const [aktif, setAktif] = useState(true);

  useEffect(() => {
    if (!aktif) return;

    Accelerometer.setUpdateInterval(300); // ms, makin kecil makin sering
    const sub = Accelerometer.addListener(setData);

    // Wajib: hentikan listener saat layar ditinggal atau toggle dimatikan.
    // Tanpa ini listener menumpuk dan baterai terkuras.
    return () => sub.remove();
  }, [aktif]);

  const kotak = {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  };

  const baris = [
    { label: "x", nilai: data.x, warna: colors.primary },
    { label: "y", nilai: data.y, warna: colors.badgeIntermediateText ?? colors.primary },
    { label: "z", nilai: data.z, warna: colors.wrong },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: "Dummy · Sensor" }} />
      <View style={{ padding: 20 }}>
        <Text style={{ fontSize: 22, fontWeight: "bold", color: colors.text }}>
          Accelerometer
        </Text>
        <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 4 }}>
          Library: expo-sensors — tanpa permission
        </Text>

        <View style={{ ...kotak, marginTop: 20 }}>
          <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
            Listener: {aktif ? "aktif" : "berhenti"}
          </Text>

          {baris.map((b) => (
            <View key={b.label} style={{ marginTop: 12 }}>
              <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                {b.label} = {b.nilai.toFixed(3)}
              </Text>
              {/* Bar sederhana: nilai -1..1 dipetakan jadi lebar 0..100% */}
              <View
                style={{
                  height: 8,
                  backgroundColor: colors.progressTrack,
                  borderRadius: 4,
                  marginTop: 4,
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    height: "100%",
                    width: `${Math.min(Math.abs(b.nilai), 1) * 100}%`,
                    backgroundColor: b.warna,
                  }}
                />
              </View>
            </View>
          ))}
        </View>

        <Text style={{ color: colors.textMuted, fontSize: 13, lineHeight: 20 }}>
          Goyangkan HP: angka x/y/z berubah. Saat HP diam mendatar, salah satu
          sumbu bernilai sekitar 1 (atau -1) karena gravitasi. Toggle listener
          di bawah untuk menunjukkan bahwa subscription harus di-remove saat
          tidak dipakai.
        </Text>

        <Text
          onPress={() => setAktif(!aktif)}
          style={{
            color: colors.primary,
            fontWeight: "bold",
            marginTop: 16,
            fontSize: 14,
          }}
        >
          {aktif ? "⏸ Hentikan listener" : "▶ Jalankan listener"}
        </Text>
      </View>
    </View>
  );
}
