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
  const notificationListener = useRef<Notifications.EventSubscription | null>(
    null,
  );
  const responseListener = useRef<Notifications.EventSubscription | null>(null);
  const handledColdStart = useRef(false);

  const routeFromNotificationData = (data?: Record<string, unknown>) => {
    if (typeof data?.screen === "string" && data.screen.startsWith("/")) {
      router.push(data.screen as any);
    } else if (data?.type === "study_reminder") {
      router.push("/quiz");
    } else if (data?.type === "scheduled_reminder") {
      router.push("/notifications" as any);
    } else if (data?.orderId) {
      router.push("/chatbot");
    } else {
      router.push("/");
    }
  };

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "auth";

    if (!session && !inAuthGroup) {
      router.replace("/auth");
    } else if (session && inAuthGroup) {
      router.replace("/");
    }
  }, [session, isLoading, segments]);

  useEffect(() => {
    if (Platform.OS === "web") return;

    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        console.log("Notifikasi diterima:", notification.request.content);
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        routeFromNotificationData(response.notification.request.content.data);
      });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  useEffect(() => {
    if (
      isLoading ||
      !session ||
      Platform.OS === "web" ||
      handledColdStart.current
    ) {
      return;
    }

    handledColdStart.current = true;
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) {
        routeFromNotificationData(response.notification.request.content.data);
      }
    });
  }, [isLoading, session]);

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
        {/* TAMBAHAN RUTE CHATBOT */}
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