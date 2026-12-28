import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useStyles, useTheme } from "../../context/ThemeContext";
import { supabase } from "../../lib/supabase";
import {
  formatTanggalIndonesia,
  getLocalProfile,
  isValidBirthDate,
  persistAvatarFile,
  removeAvatarFile,
  saveLocalProfile,
} from "../../services/profileService";

type Feedback = {
  tipe: "sukses" | "error";
  teks: string;
};

export default function ProfileScreen() {
  const styles = useStyles();
  const { colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickingPhoto, setPickingPhoto] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const [userId, setUserId] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [joinedAt, setJoinedAt] = useState<string>("");
  const [fullName, setFullName] = useState<string>("");
  const [birthDate, setBirthDate] = useState<string>("");
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  const [draftName, setDraftName] = useState<string>("");
  const [draftBirthDate, setDraftBirthDate] = useState<string>("");

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data?.user) {
        setFeedback({
          tipe: "error",
          teks: "Gagal memuat data akun. Silakan coba lagi.",
        });
        return;
      }

      const user = data.user;
      const local = await getLocalProfile(user.id);
      const metadata = user.user_metadata ?? {};

      const resolvedName =
        local.fullName ||
        (typeof metadata.full_name === "string" ? metadata.full_name : "") ||
        (typeof metadata.username === "string" ? metadata.username : "") ||
        user.email?.split("@")[0] ||
        "Pengguna";

      const resolvedBirthDate =
        local.birthDate ||
        (typeof metadata.birth_date === "string" ? metadata.birth_date : "") ||
        "";

      setUserId(user.id);
      setEmail(user.email ?? "-");
      setJoinedAt(user.created_at ?? "");
      setFullName(resolvedName);
      setBirthDate(resolvedBirthDate);
      setAvatarUri(local.avatarUri ?? null);
      setDraftName(resolvedName);
      setDraftBirthDate(resolvedBirthDate);
    } catch (err) {
      console.error("Gagal memuat profil:", err);
      setFeedback({
        tipe: "error",
        teks: "Terjadi kesalahan saat memuat profil.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handlePickPhoto = async () => {
    if (!userId) return;
    setFeedback(null);
    setPickingPhoto(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "image/*",
        copyToCacheDirectory: true,
        multiple: false,
        base64: Platform.OS === "web",
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const asset = result.assets[0];
      if (asset.mimeType && !asset.mimeType.startsWith("image/")) {
        setFeedback({
          tipe: "error",
          teks: "Pilih file gambar yang valid (JPG, PNG, WEBP, dll).",
        });
        return;
      }

      const savedUri = await persistAvatarFile(userId, asset.uri, {
        fileName: asset.name,
        mimeType: asset.mimeType,
        previousUri: avatarUri,
        webBase64: asset.base64,
      });

      setAvatarUri(savedUri);
      await saveLocalProfile(userId, {
        fullName,
        birthDate,
        avatarUri: savedUri,
      });

      setFeedback({
        tipe: "sukses",
        teks: "Foto profil berhasil diperbarui.",
      });
    } catch (err) {
      console.error("Gagal mengganti foto profil:", err);
      setFeedback({
        tipe: "error",
        teks: "Gagal mengganti foto profil. Pastikan file dapat diakses.",
      });
    } finally {
      setPickingPhoto(false);
    }
  };

  const executeRemovePhoto = async () => {
    if (!userId) return;
    try {
      await removeAvatarFile(avatarUri);
      setAvatarUri(null);
      await saveLocalProfile(userId, {
        fullName,
        birthDate,
        avatarUri: null,
      });
      setFeedback({
        tipe: "sukses",
        teks: "Foto profil berhasil dihapus.",
      });
    } catch (err) {
      console.error("Gagal menghapus foto profil:", err);
      setFeedback({
        tipe: "error",
        teks: "Gagal menghapus foto profil.",
      });
    }
  };

  const handleRemovePhoto = () => {
    if (Platform.OS === "web") {
      if (window.confirm("Hapus foto profil saat ini?")) {
        executeRemovePhoto();
      }
      return;
    }

    Alert.alert("Hapus Foto Profil", "Apakah kamu yakin ingin menghapus foto profil saat ini?", [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: executeRemovePhoto },
    ]);
  };

  const handleStartEdit = () => {
    setDraftName(fullName);
    setDraftBirthDate(birthDate);
    setFeedback(null);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setDraftName(fullName);
    setDraftBirthDate(birthDate);
    setFeedback(null);
    setIsEditing(false);
  };

  const handleSaveProfile = async () => {
    if (!userId) return;
    const trimmedName = draftName.trim();
    const trimmedBirth = draftBirthDate.trim();

    if (!trimmedName) {
      setFeedback({
        tipe: "error",
        teks: "Nama tidak boleh kosong.",
      });
      return;
    }

    if (trimmedBirth && !isValidBirthDate(trimmedBirth)) {
      setFeedback({
        tipe: "error",
        teks: "Format tanggal lahir harus YYYY-MM-DD (contoh: 2002-08-15).",
      });
      return;
    }

    setSaving(true);
    setFeedback(null);

    try {
      await saveLocalProfile(userId, {
        fullName: trimmedName,
        birthDate: trimmedBirth,
        avatarUri,
      });

      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: trimmedName,
          username: trimmedName,
          birth_date: trimmedBirth || null,
        },
      });

      setFullName(trimmedName);
      setBirthDate(trimmedBirth);
      setIsEditing(false);

      if (error) {
        setFeedback({
          tipe: "sukses",
          teks: "Profil disimpan di perangkat. Sinkronisasi server gagal sementara.",
        });
      } else {
        setFeedback({
          tipe: "sukses",
          teks: "Profil berhasil diperbarui.",
        });
      }
    } catch (err) {
      console.error("Gagal menyimpan profil:", err);
      setFeedback({
        tipe: "error",
        teks: "Gagal menyimpan perubahan profil.",
      });
    } finally {
      setSaving(false);
    }
  };

  const initials = (fullName || email || "U")
    .trim()
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase())
    .slice(0, 2)
    .join("");

  if (loading) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Feedback Banner */}
          {feedback && (
            <View
              style={{
                backgroundColor:
                  feedback.tipe === "error" ? colors.wrongBg : colors.correctBg,
                borderWidth: 1,
                borderColor:
                  feedback.tipe === "error" ? colors.wrong : colors.primary,
                borderRadius: 12,
                padding: 12,
                marginBottom: 16,
              }}
            >
              <Text
                style={{
                  color:
                    feedback.tipe === "error" ? colors.wrong : colors.primary,
                  fontWeight: "600",
                  textAlign: "center",
                }}
              >
                {feedback.teks}
              </Text>
            </View>
          )}

          {/* Header Avatar Card */}
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 20,
              padding: 24,
              alignItems: "center",
              marginBottom: 20,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <TouchableOpacity
              onPress={handlePickPhoto}
              disabled={pickingPhoto}
              activeOpacity={0.8}
              style={{ position: "relative", marginBottom: 16 }}
            >
              {avatarUri ? (
                <Image
                  source={{ uri: avatarUri }}
                  style={{
                    width: 116,
                    height: 116,
                    borderRadius: 58,
                    borderWidth: 3,
                    borderColor: colors.primary,
                  }}
                />
              ) : (
                <View
                  style={{
                    width: 116,
                    height: 116,
                    borderRadius: 58,
                    backgroundColor: colors.iconBg,
                    justifyContent: "center",
                    alignItems: "center",
                    borderWidth: 3,
                    borderColor: colors.primary,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 36,
                      fontWeight: "bold",
                      color: colors.primary,
                    }}
                  >
                    {initials || "U"}
                  </Text>
                </View>
              )}

              <View
                style={{
                  position: "absolute",
                  bottom: 2,
                  right: 2,
                  backgroundColor: colors.primary,
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  justifyContent: "center",
                  alignItems: "center",
                  borderWidth: 2,
                  borderColor: colors.surface,
                }}
              >
                {pickingPhoto ? (
                  <ActivityIndicator size="small" color={colors.primaryText} />
                ) : (
                  <Ionicons
                    name="camera"
                    size={18}
                    color={colors.primaryText}
                  />
                )}
              </View>
            </TouchableOpacity>

            <Text
              style={{
                fontSize: 22,
                fontWeight: "bold",
                color: colors.text,
                textAlign: "center",
              }}
            >
              {fullName}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: colors.textMuted,
                marginTop: 4,
                textAlign: "center",
              }}
            >
              {email}
            </Text>

            <View
              style={{
                flexDirection: "row",
                marginTop: 16,
                gap: 10,
              }}
            >
              <TouchableOpacity
                onPress={handlePickPhoto}
                disabled={pickingPhoto}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: colors.primary,
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  borderRadius: 12,
                  gap: 6,
                }}
              >
                <Ionicons
                  name="image-outline"
                  size={18}
                  color={colors.primaryText}
                />
                <Text
                  style={{
                    color: colors.primaryText,
                    fontWeight: "600",
                    fontSize: 14,
                  }}
                >
                  {avatarUri ? "Ganti Foto" : "Pilih Foto"}
                </Text>
              </TouchableOpacity>

              {avatarUri && (
                <TouchableOpacity
                  onPress={handleRemovePhoto}
                  disabled={pickingPhoto}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: colors.wrongBg,
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: colors.wrong,
                    gap: 6,
                  }}
                >
                  <Ionicons
                    name="trash-outline"
                    size={18}
                    color={colors.wrong}
                  />
                  <Text
                    style={{
                      color: colors.wrong,
                      fontWeight: "600",
                      fontSize: 14,
                    }}
                  >
                    Hapus
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Info / Edit Card */}
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 20,
              padding: 20,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: colors.text,
                }}
              >
                Informasi Akun
              </Text>

              {!isEditing && (
                <TouchableOpacity
                  onPress={handleStartEdit}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 10,
                    backgroundColor: colors.iconBg,
                  }}
                >
                  <Ionicons
                    name="create-outline"
                    size={16}
                    color={colors.primary}
                  />
                  <Text
                    style={{
                      color: colors.primary,
                      fontWeight: "600",
                      fontSize: 13,
                    }}
                  >
                    Edit
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Field: Nama */}
            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 12,
                  color: colors.textMuted,
                  fontWeight: "600",
                  marginBottom: 6,
                }}
              >
                NAMA LENGKAP
              </Text>
              {isEditing ? (
                <TextInput
                  value={draftName}
                  onChangeText={setDraftName}
                  placeholder="Masukkan nama lengkap"
                  placeholderTextColor={colors.textMuted}
                  style={{
                    backgroundColor: colors.background === "#e80b9b" ? "#F8F9FA" : colors.background,
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 12,
                    padding: 12,
                    fontSize: 15,
                    color: colors.text,
                  }}
                />
              ) : (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <Ionicons name="person-outline" size={20} color={colors.primary} />
                  <Text style={{ fontSize: 16, color: colors.text, fontWeight: "500" }}>
                    {fullName}
                  </Text>
                </View>
              )}
            </View>

            <View
              style={{
                height: 1,
                backgroundColor: colors.border,
                marginBottom: 16,
              }}
            />

            {/* Field: Email */}
            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 12,
                  color: colors.textMuted,
                  fontWeight: "600",
                  marginBottom: 6,
                }}
              >
                EMAIL
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <Ionicons name="mail-outline" size={20} color={colors.primary} />
                <Text style={{ fontSize: 16, color: colors.text, fontWeight: "500", flex: 1 }}>
                  {email}
                </Text>
              </View>
            </View>

            <View
              style={{
                height: 1,
                backgroundColor: colors.border,
                marginBottom: 16,
              }}
            />

            {/* Field: Tanggal Bergabung */}
            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 12,
                  color: colors.textMuted,
                  fontWeight: "600",
                  marginBottom: 6,
                }}
              >
                TANGGAL BERGABUNG
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <Ionicons name="calendar-outline" size={20} color={colors.primary} />
                <Text style={{ fontSize: 16, color: colors.text, fontWeight: "500" }}>
                  {formatTanggalIndonesia(joinedAt)}
                </Text>
              </View>
            </View>

            <View
              style={{
                height: 1,
                backgroundColor: colors.border,
                marginBottom: 16,
              }}
            />

            {/* Field: Tanggal Lahir */}
            <View>
              <Text
                style={{
                  fontSize: 12,
                  color: colors.textMuted,
                  fontWeight: "600",
                  marginBottom: 6,
                }}
              >
                TANGGAL LAHIR
              </Text>
              {isEditing ? (
                <View>
                  <TextInput
                    value={draftBirthDate}
                    onChangeText={setDraftBirthDate}
                    placeholder="YYYY-MM-DD (contoh: 2002-08-15)"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="numbers-and-punctuation"
                    autoCapitalize="none"
                    style={{
                      backgroundColor: colors.background === "#e80b9b" ? "#F8F9FA" : colors.background,
                      borderWidth: 1,
                      borderColor: colors.border,
                      borderRadius: 12,
                      padding: 12,
                      fontSize: 15,
                      color: colors.text,
                    }}
                  />
                  <Text
                    style={{
                      fontSize: 12,
                      color: colors.textMuted,
                      marginTop: 6,
                    }}
                  >
                    Format: Tahun-Bulan-Tanggal (misal 2002-08-15).
                  </Text>
                </View>
              ) : (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <Ionicons name="gift-outline" size={20} color={colors.primary} />
                  <Text style={{ fontSize: 16, color: colors.text, fontWeight: "500" }}>
                    {formatTanggalIndonesia(birthDate)}
                  </Text>
                </View>
              )}
            </View>

            {/* Tombol Simpan / Batal */}
            {isEditing && (
              <View
                style={{
                  flexDirection: "row",
                  gap: 10,
                  marginTop: 22,
                }}
              >
                <TouchableOpacity
                  onPress={handleCancelEdit}
                  disabled={saving}
                  style={{
                    flex: 1,
                    paddingVertical: 14,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: colors.border,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      color: colors.textSecondary,
                      fontWeight: "600",
                      fontSize: 15,
                    }}
                  >
                    Batal
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleSaveProfile}
                  disabled={saving}
                  style={{
                    flex: 1,
                    paddingVertical: 14,
                    borderRadius: 12,
                    backgroundColor: colors.primary,
                    alignItems: "center",
                  }}
                >
                  {saving ? (
                    <ActivityIndicator size="small" color={colors.primaryText} />
                  ) : (
                    <Text
                      style={{
                        color: colors.primaryText,
                        fontWeight: "bold",
                        fontSize: 15,
                      }}
                    >
                      Simpan
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
