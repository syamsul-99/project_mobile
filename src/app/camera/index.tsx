import { CameraView, useCameraPermissions } from "expo-camera";
import * as Clipboard from "expo-clipboard";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import { useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { supabase } from "../../lib/supabase";

export default function CameraScreen() {
  const { colors } = useTheme();

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resultText, setResultText] = useState<string | null>(null);
  const [targetLang, setTargetLang] = useState("Indonesia");

  // 1. Ambil Foto dari Kamera (Dikompres)
  const takePicture = async () => {
    if (cameraRef.current) {
      const data = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.3,
      });
      if (data) {
        setImageUri(data.uri);
        setIsCameraActive(false);
        processImage(data.base64!, "image/jpeg");
      }
    }
  };

  // 2. Ambil File dari Galeri
  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: "image/*" });
      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        setImageUri(uri);

        if (Platform.OS === "web") {
          const response = await fetch(uri);
          const blob = await response.blob();
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64String = (reader.result as string).split(",")[1];
            processImage(
              base64String,
              result.assets[0].mimeType || "image/jpeg",
            );
          };
          reader.readAsDataURL(blob);
        } else {
          const base64 = await FileSystem.readAsStringAsync(uri, {
            encoding: FileSystem.EncodingType.Base64,
          });
          processImage(base64, result.assets[0].mimeType || "image/jpeg");
        }
      }
    } catch (err) {
      Alert.alert("Error", "Gagal mengambil dokumen: " + err);
    }
  };

  // 3. Kirim ke Supabase Edge Function
  const processImage = async (base64: string, mimeType: string) => {
    setLoading(true);
    setResultText(null);
    try {
      const { data, error } = await supabase.functions.invoke("ocr-translate", {
        body: {
          imageBase64: `data:${mimeType};base64,${base64}`,
          targetLang,
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setResultText(data.translatedText);
    } catch (err: any) {
      // Menampilkan pesan error asli dari Edge Function
      let errorMessage = err.message;
      if (err.context && typeof err.context.json === "function") {
        try {
          const errorBody = await err.context.json();
          errorMessage = errorBody.error || errorMessage;
        } catch (e) {}
      }
      Alert.alert("Gagal Menerjemahkan", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // 4. Copy ke Clipboard
  const copyToClipboard = async () => {
    if (resultText) {
      await Clipboard.setStringAsync(resultText);
      Alert.alert("Sukses", "Teks berhasil disalin!");
    }
  };

  // --- TAMPILAN KAMERA ---
  if (isCameraActive) {
    if (!permission?.granted) {
      return (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: colors.background,
          }}
        >
          <Text style={{ color: colors.text, marginBottom: 20 }}>
            Butuh izin kamera
          </Text>
          <TouchableOpacity
            onPress={requestPermission}
            style={{
              backgroundColor: colors.primary,
              padding: 15,
              borderRadius: 10,
            }}
          >
            <Text style={{ color: "white" }}>Beri Izin</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setIsCameraActive(false)}
            style={{ marginTop: 20 }}
          >
            <Text style={{ color: colors.textMuted }}>Batal</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return (
      <View style={{ flex: 1 }}>
        <CameraView style={{ flex: 1 }} ref={cameraRef} />
        <View
          style={{
            position: "absolute",
            bottom: 50,
            width: "100%",
            alignItems: "center",
          }}
        >
          <TouchableOpacity
            onPress={takePicture}
            style={{
              backgroundColor: colors.primary,
              padding: 20,
              borderRadius: 50,
              width: 80,
              height: 80,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text style={{ color: "white", fontWeight: "bold" }}>Ambil</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setIsCameraActive(false)}
            style={{ marginTop: 20 }}
          >
            <Text style={{ color: "white", fontSize: 16 }}>Batal</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // --- TAMPILAN UTAMA ---
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={{ padding: 20, paddingBottom: 50 }}
      >
        <Text
          style={{
            fontSize: 24,
            fontWeight: "bold",
            color: colors.text,
            marginBottom: 8,
          }}
        >
          Scan & Translate
        </Text>
        <Text style={{ color: colors.textMuted, marginBottom: 20 }}>
          Foto teks bahasa Inggris, lalu terjemahkan.
        </Text>

        {/* Pilihan Bahasa */}
        <View style={{ flexDirection: "row", marginBottom: 20, gap: 10 }}>
          <TouchableOpacity
            onPress={() => setTargetLang("Indonesia")}
            style={{
              flex: 1,
              padding: 12,
              backgroundColor:
                targetLang === "Indonesia" ? colors.primary : colors.surface,
              borderRadius: 8,
              alignItems: "center",
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Text
              style={{
                color: targetLang === "Indonesia" ? "white" : colors.text,
                fontWeight: "bold",
              }}
            >
              Ke Indonesia
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setTargetLang("Inggris")}
            style={{
              flex: 1,
              padding: 12,
              backgroundColor:
                targetLang === "Inggris" ? colors.primary : colors.surface,
              borderRadius: 8,
              alignItems: "center",
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Text
              style={{
                color: targetLang === "Inggris" ? "white" : colors.text,
                fontWeight: "bold",
              }}
            >
              Ke Inggris
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tombol Aksi */}
        <TouchableOpacity
          onPress={() => setIsCameraActive(true)}
          style={{
            backgroundColor: colors.primary,
            padding: 16,
            borderRadius: 10,
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <Text style={{ color: "white", fontWeight: "bold", fontSize: 16 }}>
            📷 Buka Kamera
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={pickDocument}
          style={{
            backgroundColor: colors.surface,
            padding: 16,
            borderRadius: 10,
            alignItems: "center",
            marginBottom: 24,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text
            style={{ color: colors.text, fontWeight: "bold", fontSize: 16 }}
          >
            🖼️ Pilih Foto dari Galeri
          </Text>
        </TouchableOpacity>

        {/* Tampilan Gambar */}
        {imageUri && (
          <Image
            source={{ uri: imageUri }}
            style={{
              width: "100%",
              height: 200,
              borderRadius: 12,
              marginBottom: 20,
            }}
            resizeMode="contain"
          />
        )}

        {/* Tampilan Loading */}
        {loading && (
          <View style={{ alignItems: "center", marginVertical: 20 }}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={{ color: colors.textMuted, marginTop: 10 }}>
              AI sedang membaca gambar...
            </Text>
          </View>
        )}

        {/* Tampilan Hasil Terjemahan */}
        {resultText && (
          <View
            style={{
              backgroundColor: colors.surface,
              padding: 20,
              borderRadius: 12,
              borderLeftWidth: 4,
              borderLeftColor: colors.primary,
              marginBottom: 30,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "bold",
                color: colors.text,
                marginBottom: 10,
              }}
            >
              Hasil Terjemahan:
            </Text>
            <Text
              style={{
                fontSize: 18,
                color: colors.text,
                lineHeight: 28,
                marginBottom: 15,
              }}
            >
              {resultText}
            </Text>

            <TouchableOpacity
              onPress={copyToClipboard}
              style={{
                backgroundColor: colors.primary,
                padding: 12,
                borderRadius: 8,
                alignItems: "center",
              }}
            >
              <Text
                style={{ color: "white", fontWeight: "bold", fontSize: 14 }}
              >
                📋 Salin Teks
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}