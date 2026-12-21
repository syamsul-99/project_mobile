// src/app/_layout.tsx
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";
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
  const notificationListener = useRef<any>();
  const responseListener = useRef<any>();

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
    // Listener saat notifikasi diterima ketika app foreground
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        console.log("Notifikasi diterima:", notification);
      });

    // Listener saat user mengetuk notifikasi
    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data;

        // Routing berdasarkan tipe notifikasi
        if (data?.type === "study_reminder") {
          router.push("/quiz");
        } else if (data?.type === "scheduled_reminder") {
          router.push("/notifications");
        } else if (data?.orderId) {
          router.push("/chatbot");
        } else {
          router.push("/");
        }
      });

    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(
          notificationListener.current,
        );
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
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
        <Stack.Screen
          name="chatbot/index"
          options={{ title: "Tutor AI (Chatbot)" }}
        />
        <Stack.Screen name="camera/index" options={{ title: "Scan Teks" }} />
        <Stack.Screen
          name="notifications/index"
          options={{ title: "Notifikasi Lokal" }}
        />
        <Stack.Screen
          name="notifications/push"
          options={{ title: "Push Token" }}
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
