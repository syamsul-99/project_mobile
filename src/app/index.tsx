import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useStyles, useTheme } from "../context/ThemeContext";
import { supabase } from "../lib/supabase";
import { getLocalProfile } from "../services/profileService";

export default function HomeMenu() {
  const router = useRouter();
  const styles = useStyles();
  const { colors } = useTheme();

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const getUser = async () => {
        const { data } = await supabase.auth.getUser();
        if (data?.user && isActive) {
          const user = data.user;
          const local = await getLocalProfile(user.id);
          const metadata = user.user_metadata ?? {};
          const resolvedName =
            local.fullName ||
            (typeof metadata.full_name === "string" ? metadata.full_name : "") ||
            (typeof metadata.username === "string" ? metadata.username : "") ||
            user.email ||
            "Pengguna";

          if (isActive) {
            setUserEmail(user.email ?? "Pengguna");
            setUserName(resolvedName);
            setAvatarUri(local.avatarUri ?? null);
          }
        }
      };
      getUser();
      return () => {
        isActive = false;
      };
    }, []),
  );

  const handleLogout = async () => {
    const executeLogout = async () => {
      setIsLoggingOut(true);
      const { error } = await supabase.auth.signOut();
      if (error) {
        if (Platform.OS === "web") {
          window.alert(`Error: ${error.message}`);
        } else {
          Alert.alert("Error", error.message);
        }
        setIsLoggingOut(false);
      }
    };

    if (Platform.OS === "web") {
      const confirmLogout = window.confirm(
        "Apakah kamu yakin ingin keluar dari aplikasi?",
      );
      if (confirmLogout) {
        await executeLogout();
      }
    } else {
      Alert.alert(
        "Konfirmasi Logout",
        "Apakah kamu yakin ingin keluar dari aplikasi?",
        [
          { text: "Batal", style: "cancel" },
          {
            text: "Keluar",
            style: "destructive",
            onPress: executeLogout,
          },
        ],
      );
    }
  };

  // Daftar Menu dengan tambahan Notifikasi
  const menus = [
    { id: 1, title: "Quiz", icon: "game-controller", route: "/quiz" },
    { id: 2, title: "Translate", icon: "language", route: "/translate" },
    { id: 3, title: "Camera", icon: "camera", route: "/camera" },
    { id: 4, title: "Music", icon: "musical-notes", route: "/music" },
    { id: 5, title: "Chatbot", icon: "chatbubbles", route: "/chatbot" },
    { id: 6, title: "Vocabulary", icon: "book", route: "/vocabulary" },
  ];

  const handlePress = (route: string | null) => {
    if (route) {
      router.push(route as any);
    } else {
      if (Platform.OS === "web") {
        window.alert("Fitur ini akan segera hadir!");
      } else {
        alert("Fitur ini akan segera hadir!");
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header dengan Info User & Tombol Logout */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <TouchableOpacity
            onPress={() => router.push("/profile" as any)}
            style={{ marginRight: 12 }}
          >
            {avatarUri ? (
              <Image
                source={{ uri: avatarUri }}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  borderWidth: 2,
                  borderColor: colors.primary,
                }}
              />
            ) : (
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: colors.iconBg,
                  justifyContent: "center",
                  alignItems: "center",
                  borderWidth: 2,
                  borderColor: colors.primary,
                }}
              >
                <Ionicons name="person" size={24} color={colors.primary} />
              </View>
            )}
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text style={[styles.headerTitle, { marginBottom: 4 }]}>
              Mau belajar apa hari ini?
            </Text>
            <Text style={styles.headerSubtitle}>
              Login sebagai:{" "}
              <Text style={{ fontWeight: "bold", color: colors.primary }}>
                {userName || userEmail || "Memuat..."}
              </Text>
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginLeft: 10 }}>
            <TouchableOpacity
              onPress={() => router.push("/notifications" as any)}
              style={{
                backgroundColor: colors.iconBg,
                padding: 12,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors.primary,
              }}
            >
              <Ionicons
                name="notifications-outline"
                size={24}
                color={colors.primary}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleLogout}
              disabled={isLoggingOut}
              style={{
                backgroundColor: colors.wrongBg,
                padding: 12,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors.wrong,
              }}
            >
              {isLoggingOut ? (
                <ActivityIndicator size="small" color={colors.wrong} />
              ) : (
                <Ionicons name="log-out-outline" size={24} color={colors.wrong} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        <Text style={[styles.headerSubtitle, { marginBottom: 24 }]}>
          Pilih fitur di bawah ini untuk mulai belajar.
        </Text>

        {/* Grid Menu */}
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
          }}
        >
          {menus.map((menu) => (
            <TouchableOpacity
              key={menu.id}
              onPress={() => handlePress(menu.route)}
              style={{
                width: "48%",
                backgroundColor: colors.surface,
                padding: 20,
                borderRadius: 16,
                marginBottom: 16,
                alignItems: "center",
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <View
                style={{
                  backgroundColor: colors.iconBg,
                  padding: 16,
                  borderRadius: 50,
                  marginBottom: 12,
                }}
              >
                <Ionicons
                  name={menu.icon as any}
                  size={32}
                  color={colors.primary}
                />
              </View>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "bold",
                  color: colors.text,
                  textAlign: "center",
                }}
              >
                {menu.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
