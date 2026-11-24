import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../context/ThemeContext";
import { supabase } from "../lib/supabase";

type Mode = "login" | "signup";

const inputStyle = (colors: any) => ({
  backgroundColor: colors.surface,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: 12,
  padding: 16,
  color: colors.text,
});

export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [pesan, setPesan] = useState<{
    tipe: "sukses" | "error";
    teks: string;
  } | null>(null);

  const router = useRouter();
  const { colors } = useTheme();

  const gantiMode = (next: Mode) => {
    setMode(next);
    setPesan(null);
    setPassword("");
  };

  const handleSignIn = async () => {
    if (!email || !password) {
      setPesan({
        tipe: "error",
        teks: "Email dan Password tidak boleh kosong!",
      });
      return;
    }

    setLoading(true);
    setPesan(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setPesan({ tipe: "error", teks: error.message });
      setLoading(false);
    } else {
      setPesan({ tipe: "sukses", teks: "Login berhasil! Mengalihkan..." });
      router.replace("/");
    }
  };

  const handleSignUp = async () => {
    if (!email || !password || !username) {
      setPesan({
        tipe: "error",
        teks: "Email, Password, dan Username tidak boleh kosong!",
      });
      return;
    }
    if (password.length < 6) {
      setPesan({ tipe: "error", teks: "Password minimal 6 karakter!" });
      return;
    }

    setLoading(true);
    setPesan(null);

    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { username: username.trim() } },
    });

    if (error) {
      setPesan({ tipe: "error", teks: error.message });
    } else {
      // Auto-confirm aktif: signUp langsung membuat sesi.
      // Logout lagi supaya user login manual seperti diminta.
      await supabase.auth.signOut();
      setMode("login");
      setPassword("");
      setUsername("");
      setPesan({
        tipe: "sukses",
        teks: "Akun berhasil dibuat. Silakan login.",
      });
    }
    setLoading(false);
  };

  const submit = mode === "login" ? handleSignIn : handleSignUp;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          padding: 24,
        }}
      >
        <View style={{ alignItems: "center", marginBottom: 30 }}>
          <Text style={{ fontSize: 32, marginBottom: 10 }}>📚</Text>
          <Text
            style={{
              fontSize: 26,
              fontWeight: "bold",
              color: colors.text,
              marginBottom: 8,
            }}
          >
            {mode === "login" ? "Selamat Datang" : "Buat Akun Baru"}
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: colors.textMuted,
              textAlign: "center",
            }}
          >
            {mode === "login"
              ? "Silakan masuk untuk mulai belajar."
              : "Isi data di bawah untuk mendaftar."}
          </Text>
        </View>

        {/* TAMPILAN PESAN STATUS (ERROR / SUKSES) */}
        {pesan && (
          <View
            style={{
              backgroundColor:
                pesan.tipe === "error" ? colors.wrongBg : colors.correctBg,
              padding: 12,
              borderRadius: 8,
              marginBottom: 16,
              borderWidth: 1,
              borderColor:
                pesan.tipe === "error" ? colors.wrong : colors.primary,
            }}
          >
            <Text
              style={{
                color: pesan.tipe === "error" ? colors.wrong : colors.primary,
                textAlign: "center",
                fontWeight: "600",
              }}
            >
              {pesan.teks}
            </Text>
          </View>
        )}

        <View style={{ marginBottom: 20 }}>
          <Text
            style={{
              color: colors.textSecondary,
              marginBottom: 8,
              fontWeight: "600",
            }}
          >
            Email
          </Text>
          <TextInput
            placeholder="Masukkan email kamu"
            placeholderTextColor={colors.textMuted}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            style={inputStyle(colors)}
          />
        </View>

        {mode === "signup" && (
          <View style={{ marginBottom: 20 }}>
            <Text
              style={{
                color: colors.textSecondary,
                marginBottom: 8,
                fontWeight: "600",
              }}
            >
              Username
            </Text>
            <TextInput
              placeholder="Masukkan username kamu"
              placeholderTextColor={colors.textMuted}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
              style={inputStyle(colors)}
            />
          </View>
        )}

        <View style={{ marginBottom: 30 }}>
          <Text
            style={{
              color: colors.textSecondary,
              marginBottom: 8,
              fontWeight: "600",
            }}
          >
            Password
          </Text>
          <TextInput
            placeholder="Masukkan password kamu (min. 6 karakter)"
            placeholderTextColor={colors.textMuted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={inputStyle(colors)}
          />
        </View>

        <TouchableOpacity
          onPress={submit}
          disabled={loading}
          style={{
            backgroundColor: colors.primary,
            padding: 16,
            borderRadius: 12,
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          {loading ? (
            <ActivityIndicator color={colors.primaryText} />
          ) : (
            <Text
              style={{
                color: colors.primaryText,
                fontWeight: "bold",
                fontSize: 16,
              }}
            >
              {mode === "login" ? "Sign In" : "Sign Up"}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => gantiMode(mode === "login" ? "signup" : "login")}
          disabled={loading}
          style={{ padding: 12, alignItems: "center" }}
        >
          <Text style={{ color: colors.primary, fontWeight: "600" }}>
            {mode === "login"
              ? "Belum punya akun? Sign Up"
              : "Sudah punya akun? Sign In"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
