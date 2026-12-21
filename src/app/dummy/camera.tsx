// ============================================================================
// DUMMY — Modul 5: Camera (expo-camera)
// Buka lewat /dummy/camera. Tidak dipakai di demo.
//
// Menunjukkan 3 hal yang diminta modul:
//   1. useCameraPermissions() untuk izin
//   2. <CameraView style={{ flex: 1 }} /> — flex wajib, kalau tidak layar kosong
//   3. ganti kamera depan/belakang lewat prop `facing`
// ============================================================================

import { CameraView, useCameraPermissions, type CameraType } from "expo-camera";
import { Stack } from "expo-router";
import { useRef, useState } from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";

export default function DummyCameraScreen() {
  const { colors } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);

  const [facing, setFacing] = useState<CameraType>("back");
  const [foto, setFoto] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const kotak = {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  };

  const ambilFoto = async () => {
    try {
      const hasil = await cameraRef.current?.takePictureAsync({ quality: 0.5 });
      if (hasil) setFoto(hasil.uri);
    } catch (e) {
      setError(String(e));
    }
  };

  // `!permission` = status masih loading, belum diketahui.
  if (!permission) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: colors.text }}>Memuat status izin...</Text>
      </View>
    );
  }

  // Izin belum diberikan -> tampilkan tombol, jangan render kamera.
  if (!permission.granted) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 20,
        }}
      >
        <Stack.Screen options={{ title: "Dummy · Camera" }} />
        <Text style={{ color: colors.text, marginBottom: 16 }}>
          Izin kamera belum diberikan.
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          style={{
            backgroundColor: colors.primary,
            padding: 14,
            paddingHorizontal: 24,
            borderRadius: 10,
          }}
        >
          <Text style={{ color: colors.primaryText, fontWeight: "bold" }}>
            Beri Izin
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: "Dummy · Camera" }} />

      {/* flex: 1 WAJIB. Tanpa ini CameraView ter-render tapi tidak punya ruang,
          hasilnya layar kosong — persis kasus debugging di modul. */}
      <CameraView style={{ flex: 1 }} ref={cameraRef} facing={facing} />

      <ScrollView
        style={{ maxHeight: 260, backgroundColor: colors.background }}
        contentContainerStyle={{ padding: 16 }}
      >
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 12 }}>
          <TouchableOpacity
            onPress={ambilFoto}
            style={{
              flex: 1,
              backgroundColor: colors.primary,
              padding: 12,
              borderRadius: 10,
              alignItems: "center",
            }}
          >
            <Text style={{ color: colors.primaryText, fontWeight: "bold" }}>
              📸 Ambil Foto
            </Text>
          </TouchableOpacity>

          {/* facing menentukan kamera mana yang aktif. Ganti state = ganti kamera. */}
          <TouchableOpacity
            onPress={() => setFacing(facing === "back" ? "front" : "back")}
            style={{
              flex: 1,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 12,
              borderRadius: 10,
              alignItems: "center",
            }}
          >
            <Text style={{ color: colors.text, fontWeight: "bold" }}>
              🔄 {facing === "back" ? "Depan" : "Belakang"}
            </Text>
          </TouchableOpacity>
        </View>

        {error && (
          <Text style={{ color: colors.wrong, fontSize: 12 }}>{error}</Text>
        )}

        {foto && (
          <View style={kotak}>
            <Text style={{ fontSize: 14, fontWeight: "bold", color: colors.text }}>
              Hasil foto
            </Text>
            <Image
              source={{ uri: foto }}
              style={{ width: "100%", height: 140, borderRadius: 10, marginTop: 8 }}
              resizeMode="cover"
            />
            <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 6 }}>
              {foto}
            </Text>
          </View>
        )}

        <Text style={{ color: colors.textMuted, fontSize: 12, lineHeight: 18 }}>
          Yang ditanya asisten: useCameraPermissions() mengembalikan array
          [permission, requestPermission]. permission null = masih loading,
          permission.granted = izin ada. facing adalah prop CameraView, jadi
          ganti kamera cukup dengan mengubah state, tidak perlu render ulang
          komponen manual.
        </Text>
      </ScrollView>
    </View>
  );
}
