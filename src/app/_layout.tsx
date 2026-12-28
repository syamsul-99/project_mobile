// src/app/_layout.tsx
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import { ActivityIndicator, Platform, TouchableOpacity, View } from "react-native";
import { AuthProvider, useAuth } from "../context/AuthContext";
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
  const { session, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  // Ref untuk listener notifikasi
  const notificationListener = useRef<ReturnType<
    typeof Notifications.addNotificationReceivedListener
  > | null>(null);
  const responseListener = useRef<ReturnType<
    typeof Notifications.addNotificationResponseReceivedListener
  > | null>(null);

  const routeToMissionScreen = (data: Record<string, unknown> | undefined) => {
    if (!data) {
      router.replace("/");
      return;
    }

    if (data.screen === "/") {
      router.replace("/");
      return;
    }
    if (data.screen === "/quiz" || data.screen === "quiz") {
      router.push("/quiz");
      return;
    }
    if (data.screen === "/vocabulary" || data.screen === "vocabulary") {
      router.push("/vocabulary");
      return;
    }
    if (data.screen === "/translate" || data.screen === "translate") {
      router.push("/translate");
      return;
    }
    if (data.screen === "/camera" || data.screen === "camera") {
      router.push("/camera");
      return;
    }
    if (data.screen === "/pictures" || data.screen === "pictures") {
      router.push("/pictures");
      return;
    }
    if (data.screen === "/chatbot" || data.screen === "chatbot") {
      router.push("/chatbot");
      return;
    }
    if (data.screen === "/notifications" || data.screen === "notifications") {
      router.push("/notifications");
      return;
    }
    if (
      data.screen === "/push" ||
      data.screen === "/notifications/push" ||
      data.screen === "push"
    ) {
      router.push("/notifications/push");
      return;
    }

    if (data.type === "study_reminder") {
      router.push("/quiz");
    } else if (data.type === "chatbot_reminder") {
      router.push("/chatbot");
    } else if (data.type === "scheduled_reminder") {
      router.push("/notifications");
    } else if (data.orderId) {
      router.push("/chatbot");
    } else {
      router.replace("/");
    }
  };

  // 1. Route Guard (Auth)
  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "auth";

    if (!session && !inAuthGroup) {
      router.replace("/auth");
    } else if (session && inAuthGroup) {
      router.replace("/");
    }
  }, [session, isLoading, segments]);

  // 2. Listener Notifikasi & Routing
  useEffect(() => {
    if (Platform.OS === "web") return;

    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (!response) return;
        const data = response.notification.request.content.data as
          | Record<string, unknown>
          | undefined;
        routeToMissionScreen(data);
      })
      .catch((error) => {
        console.error("Gagal membaca respons notifikasi awal:", error);
      });

    // Listener saat notifikasi diterima ketika app foreground
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        console.log("Notifikasi diterima:", notification);
      });

    // Listener saat user mengetuk notifikasi
    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data as Record<
          string,
          unknown
        >;
        routeToMissionScreen(data);
      });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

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
          options={{ title: "Pilih Bahasa Quiz" }}
        />
        <Stack.Screen
          name="quiz/en"
          options={{ title: "Quiz Bahasa Inggris" }}
        />
        <Stack.Screen
          name="quiz/ja"
          options={{ title: "Quiz Bahasa Jepang" }}
        />
        <Stack.Screen
          name="quiz/lesson/[id]"
          options={{ title: "Detail Pelajaran" }}
        />
        <Stack.Screen
          name="translate/index"
          options={{ title: "Kamus Bahasa Inggris" }}
        />
        <Stack.Screen
          name="chatbot/index"
          options={{ title: "Tutor AI (Chatbot)" }}
        />
        <Stack.Screen name="camera/index" options={{ title: "Scan Teks" }} />
        <Stack.Screen
          name="notifications/index"
          options={{ title: "Pengingat Harian" }}
        />
        <Stack.Screen
          name="notifications/push"
          options={{ title: "Push Token" }}
        />
        <Stack.Screen
          name="vocabulary/index"
          options={{ title: "Vocabulary" }}
        />
        <Stack.Screen
          name="pictures/index"
          options={{ title: "Belajar Gambar" }}
        />
        <Stack.Screen
          name="profile/index"
          options={{ title: "Profil Saya" }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ThemedStack />
      </AuthProvider>
    </ThemeProvider>
  );
}
