import { Ionicons } from "@expo/vector-icons";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useStyles, useTheme } from "../../context/ThemeContext";
import {
  ENGLISH_VOCABULARY,
  JAPANESE_VOCABULARY,
  VocabularyItem,
  VocabularyLanguage,
} from "../../data/vocabulary";

export default function VocabularyScreen() {
  const styles = useStyles();
  const { colors } = useTheme();

  const [language, setLanguage] = useState<VocabularyLanguage>("ja");
  const [activeWordId, setActiveWordId] = useState<string | null>(null);
  const [activeStage, setActiveStage] = useState<"word" | "translation" | null>(
    null,
  );
  const [notice, setNotice] = useState<string | null>(null);

  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    if (status.didJustFinish) {
      setActiveWordId(null);
      setActiveStage(null);
    }
  }, [status.didJustFinish]);

  const list = language === "ja" ? JAPANESE_VOCABULARY : ENGLISH_VOCABULARY;

  const showMissingAudioNotice = (item: VocabularyItem) => {
    const message = `Audio untuk "${item.word}" belum ditambahkan. Nanti bisa diisi di src/data/vocabulary.ts.`;
    setNotice(message);
    if (Platform.OS !== "web") {
      Alert.alert("Audio Belum Tersedia", message);
    }
  };

  const handlePressWord = async (item: VocabularyItem) => {
    if (!item.audio) {
      setActiveWordId(null);
      setActiveStage(null);
      showMissingAudioNotice(item);
      return;
    }

    setNotice(null);
    try {
      setActiveWordId(item.id);
      setActiveStage("word");
      player.replace(item.audio);
      await player.seekTo(0);
      player.play();
    } catch (error) {
      console.error("Gagal memutar audio vocabulary:", error);
      setActiveWordId(null);
      setActiveStage(null);
      const errMsg = `Gagal memutar audio untuk "${item.word}".`;
      setNotice(errMsg);
      if (Platform.OS !== "web") {
        Alert.alert("Error Audio", errMsg);
      }
    }
  };

  const handlePressTranslation = async (item: VocabularyItem) => {
    if (!item.translationAudio) return;

    setNotice(null);
    try {
      setActiveWordId(item.id);
      setActiveStage("translation");
      player.replace(item.translationAudio);
      await player.seekTo(0);
      player.play();
    } catch (error) {
      console.error("Gagal memutar audio terjemahan:", error);
      setActiveWordId(null);
      setActiveStage(null);
      const errMsg = `Gagal memutar audio terjemahan untuk "${item.indonesian}".`;
      setNotice(errMsg);
      if (Platform.OS !== "web") {
        Alert.alert("Error Audio", errMsg);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.headerTitle, { marginBottom: 4 }]}>
          Vocabulary
        </Text>
        <Text style={[styles.headerSubtitle, { marginBottom: 16 }]}>
          Ketuk kata untuk memutar suara dan melihat artinya dalam Bahasa Indonesia.
        </Text>

        {/* Tab Switcher: Jepang / Inggris */}
        <View
          style={{
            flexDirection: "row",
            backgroundColor: colors.surface,
            borderRadius: 14,
            padding: 4,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 16,
          }}
        >
          <TouchableOpacity
            onPress={() => {
              setLanguage("ja");
              setNotice(null);
              setActiveWordId(null);
              setActiveStage(null);
            }}
            style={{
              flex: 1,
              paddingVertical: 12,
              borderRadius: 10,
              alignItems: "center",
              backgroundColor:
                language === "ja" ? colors.primary : "transparent",
            }}
          >
            <Text
              style={{
                fontWeight: "bold",
                fontSize: 14,
                color: language === "ja" ? colors.primaryText : colors.text,
              }}
            >
              🇯🇵 Jepang ({JAPANESE_VOCABULARY.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setLanguage("en");
              setNotice(null);
              setActiveWordId(null);
              setActiveStage(null);
            }}
            style={{
              flex: 1,
              paddingVertical: 12,
              borderRadius: 10,
              alignItems: "center",
              backgroundColor:
                language === "en" ? colors.primary : "transparent",
            }}
          >
            <Text
              style={{
                fontWeight: "bold",
                fontSize: 14,
                color: language === "en" ? colors.primaryText : colors.text,
              }}
            >
              🇬🇧 Inggris ({ENGLISH_VOCABULARY.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Notice banner when audio is not attached yet */}
        {notice && (
          <View
            style={{
              backgroundColor: colors.wrongBg,
              borderWidth: 1,
              borderColor: colors.wrong,
              borderRadius: 12,
              padding: 12,
              marginBottom: 14,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <Text style={{ color: colors.wrong, flex: 1, fontSize: 13 }}>
              {notice}
            </Text>
            <TouchableOpacity onPress={() => setNotice(null)} hitSlop={8}>
              <Ionicons name="close" size={18} color={colors.wrong} />
            </TouchableOpacity>
          </View>
        )}

        {/* Word List */}
        {list.map((item, index) => {
          const isWordPlaying =
            activeWordId === item.id &&
            activeStage === "word" &&
            status.playing;
          const isTranslationPlaying =
            activeWordId === item.id &&
            activeStage === "translation" &&
            status.playing;
          const isAnyPlaying = isWordPlaying || isTranslationPlaying;
          const hasAudio = Boolean(item.audio);
          const hasTranslationAudio = Boolean(item.translationAudio);

          return (
            <View
              key={item.id}
              style={{
                backgroundColor: colors.surface,
                borderRadius: 16,
                marginBottom: 12,
                borderWidth: 1.5,
                borderColor: isAnyPlaying ? colors.primary : colors.border,
                overflow: "hidden",
              }}
            >
              {/* Bagian atas: Audio kata Jepang/Inggris */}
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => handlePressWord(item)}
                style={{
                  paddingHorizontal: 16,
                  paddingTop: 14,
                  paddingBottom: 12,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <View style={{ flex: 1, paddingRight: 12 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 4,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "700",
                        color: colors.textMuted,
                      }}
                    >
                      #{index + 1}
                    </Text>
                    <View
                      style={{
                        backgroundColor: colors.iconBg,
                        paddingHorizontal: 8,
                        paddingVertical: 2,
                        borderRadius: 8,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: "600",
                          color: colors.primary,
                        }}
                      >
                        {item.category}
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: "bold",
                      color: colors.text,
                    }}
                  >
                    {item.word}
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      color: colors.primary,
                      fontWeight: "600",
                      marginTop: 2,
                    }}
                  >
                    {item.reading}
                  </Text>
                </View>

                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: isWordPlaying
                      ? colors.primary
                      : hasAudio
                        ? colors.iconBg
                        : colors.progressTrack,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Ionicons
                    name={
                      isWordPlaying
                        ? "volume-high"
                        : hasAudio
                          ? "volume-medium"
                          : "volume-mute"
                    }
                    size={22}
                    color={
                      isWordPlaying
                        ? colors.primaryText
                        : hasAudio
                          ? colors.primary
                          : colors.textMuted
                    }
                  />
                </View>
              </TouchableOpacity>

              {/* Divider */}
              <View
                style={{
                  height: 1,
                  backgroundColor: colors.border,
                  marginHorizontal: 16,
                }}
              />

              {/* Bagian bawah: Audio terjemahan Bahasa Indonesia */}
              <TouchableOpacity
                activeOpacity={hasTranslationAudio ? 0.75 : 1}
                disabled={!hasTranslationAudio}
                onPress={() => handlePressTranslation(item)}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    flex: 1,
                    paddingRight: 12,
                    color: isTranslationPlaying
                      ? colors.primary
                      : colors.textSecondary,
                    fontWeight: isTranslationPlaying ? "600" : "400",
                  }}
                >
                  🇮🇩 {item.indonesian}
                </Text>

                {hasTranslationAudio ? (
                  <View
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 17,
                      backgroundColor: isTranslationPlaying
                        ? colors.primary
                        : colors.iconBg,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Ionicons
                      name={
                        isTranslationPlaying ? "volume-high" : "volume-medium"
                      }
                      size={18}
                      color={
                        isTranslationPlaying
                          ? colors.primaryText
                          : colors.primary
                      }
                    />
                  </View>
                ) : null}
              </TouchableOpacity>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
