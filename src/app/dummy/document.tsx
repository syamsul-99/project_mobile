// ============================================================================
// DUMMY — Modul 5: Document Picker (expo-document-picker)
// Buka lewat /dummy/document. Tidak dipakai di demo.
//
// Alur: tekan tombol -> getDocumentAsync() -> kalau !canceled ambil assets[0]
//       -> simpan ke state -> tampilkan name, size, mimeType, uri
// ============================================================================

import * as DocumentPicker from "expo-document-picker";
import { Stack } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";

export default function DummyDocumentScreen() {
  const { colors } = useTheme();

  // Tipe asset diambil dari library-nya langsung, tidak perlu bikin type sendiri.
  const [doc, setDoc] = useState<DocumentPicker.DocumentPickerAsset | null>(
    null,
  );
  const [dibatalkan, setDibatalkan] = useState(0);

  const kotak = {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  };

  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync();

    // result.canceled === true berarti user menekan Cancel.
    // Kalau dibatalkan, state tidak boleh berubah.
    if (result.canceled) {
      setDibatalkan(dibatalkan + 1);
      return;
    }

    // assets berupa array karena opsi `multiple` bisa true.
    // Default multiple = false, jadi aman ambil index 0.
    setDoc(result.assets[0]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: "Dummy · Document" }} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Text style={{ fontSize: 22, fontWeight: "bold", color: colors.text }}>
          Document Picker
        </Text>
        <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 4 }}>
          Library: expo-document-picker
        </Text>

        <TouchableOpacity
          onPress={pickDocument}
          style={{
            backgroundColor: colors.primary,
            padding: 14,
            borderRadius: 10,
            alignItems: "center",
            marginTop: 20,
            marginBottom: 16,
          }}
        >
          <Text style={{ color: colors.primaryText, fontWeight: "bold" }}>
            Pilih File
          </Text>
        </TouchableOpacity>

        <View style={kotak}>
          <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
            Jumlah batal: <Text style={{ fontWeight: "bold" }}>{dibatalkan}</Text>
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 6 }}>
            Coba tekan tombol lalu Cancel. Angka naik, tapi data file di bawah
            tidak berubah.
          </Text>
        </View>

        {doc ? (
          <View style={kotak}>
            <Text
              style={{ fontSize: 16, fontWeight: "bold", color: colors.text }}
            >
              Metadata file
            </Text>
            {[
              ["name", doc.name],
              ["size", doc.size ? `${Math.round(doc.size / 1024)} KB` : "-"],
              ["mimeType", doc.mimeType ?? "-"],
              ["uri", doc.uri],
            ].map(([label, nilai]) => (
              <View key={label} style={{ marginTop: 8 }}>
                <Text style={{ color: colors.textMuted, fontSize: 12 }}>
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
              Belum ada file dipilih.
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
            1. getDocumentAsync() tidak butuh permission seperti location.{"\n"}
            2. Hasilnya union type: CanceledResult (canceled: true) atau
            SuccessResult (assets: array).{"\n"}
            3. Karena itu dicek result.canceled lebih dulu.{"\n"}
            4. assets[0] = file pertama; array dipakai supaya mendukung
            multiple: true.{"\n"}
            5. name, size, mimeType, uri semuanya ada di DocumentPickerAsset.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
