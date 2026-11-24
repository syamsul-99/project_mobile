// src/app/_layout.tsx
import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";
import { AuthProvider, useAuth } from "../context/AuthContext"; // IMPORT INI
import { ThemeProvider, useTheme } from "../context/ThemeContext";

function ThemeToggleButton() {
  const { isDark, colors, toggleTheme } = useTheme();
  return (
    <TouchableOpacity onPress={toggleTheme} hitSlop={10}>
      <Ionicons
        name={isDark ? "sunny" : "moon"}
        size={22}
        color={colors.text}
      />
    </TouchableOpacity>
  );
}

function ThemedStack() {
  const { isDark, colors } = useTheme();
  const { session, isLoading } = useAuth(); // AMBIL STATE AUTH
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "auth";

    if (!session && !inAuthGroup) {
      // Jika belum login dan bukan di halaman auth, tendang ke /auth
      router.replace("/auth");
    } else if (session && inAuthGroup) {
      // Jika sudah login tapi masih di halaman auth, lempar ke home
      router.replace("/");
    }
  }, [session, isLoading, segments]);

  // Tampilkan loading layar penuh saat memeriksa sesi
  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: { color: colors.text },
          contentStyle: { backgroundColor: colors.background },
          headerRight: () => <ThemeToggleButton />,
        }}
      >
        <Stack.Screen
          name="index"
          options={{ title: "Belajar Bahasa Inggris" }}
        />
        <Stack.Screen
          name="auth"
          options={{ title: "Login / Register", headerShown: false }}
        />
        <Stack.Screen
          name="quiz/index"
          options={{ title: "Daftar Pelajaran" }}
        />
        <Stack.Screen
          name="quiz/lesson/[id]"
          options={{ title: "Detail Pelajaran" }}
        />
        <Stack.Screen
          name="translate"
          options={{ title: "Kamus Bahasa Inggris" }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        {" "}
        {/* BUNGKUS DENGAN AUTH PROVIDER */}
        <ThemedStack />
      </AuthProvider>
    </ThemeProvider>
  );
}
