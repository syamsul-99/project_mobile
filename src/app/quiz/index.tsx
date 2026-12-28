import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useStyles, useTheme } from "../../context/ThemeContext";

export default function QuizLanguageSelectorScreen() {
  const router = useRouter();
  const styles = useStyles();
  const { colors } = useTheme();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.headerTitle, { marginBottom: 6 }]}>
          Pilih Bahasa Quiz
        </Text>
        <Text style={[styles.headerSubtitle, { marginBottom: 24 }]}>
          Pilih bahasa yang ingin kamu latih sekarang.
        </Text>

        {/* Card: Quiz Bahasa Inggris */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.push("/quiz/en" as any)}
          style={{
            backgroundColor: colors.surface,
            borderRadius: 20,
            padding: 22,
            marginBottom: 16,
            borderWidth: 1.5,
            borderColor: colors.border,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <View
            style={{
              width: 62,
              height: 62,
              borderRadius: 31,
              backgroundColor: colors.iconBg,
              justifyContent: "center",
              alignItems: "center",
              marginRight: 16,
            }}
          >
            <Text style={{ fontSize: 30 }}>🇬🇧</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "bold",
                color: colors.text,
              }}
            >
              Quiz Bahasa Inggris
            </Text>
            <Text
              style={{
                fontSize: 13,
                color: colors.textMuted,
                marginTop: 4,
              }}
            >
              Sapaan, angka, warna, keluarga & percakapan (4 pelajaran • 40 soal)
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={24} color={colors.primary} />
        </TouchableOpacity>

        {/* Card: Quiz Bahasa Jepang */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.push("/quiz/ja" as any)}
          style={{
            backgroundColor: colors.surface,
            borderRadius: 20,
            padding: 22,
            marginBottom: 16,
            borderWidth: 1.5,
            borderColor: colors.border,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <View
            style={{
              width: 62,
              height: 62,
              borderRadius: 31,
              backgroundColor: colors.iconBg,
              justifyContent: "center",
              alignItems: "center",
              marginRight: 16,
            }}
          >
            <Text style={{ fontSize: 30 }}>🇯🇵</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "bold",
                color: colors.text,
              }}
            >
              Quiz Bahasa Jepang
            </Text>
            <Text
              style={{
                fontSize: 13,
                color: colors.textMuted,
                marginTop: 4,
              }}
            >
              Aisatsu, suuji, iro, kazoku & kaiwa (4 pelajaran • 40 soal)
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={24} color={colors.primary} />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
