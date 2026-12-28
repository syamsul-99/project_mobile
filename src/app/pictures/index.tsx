import { Ionicons } from "@expo/vector-icons";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useStyles, useTheme } from "../../context/ThemeContext";
import { PICTURE_CARDS, PictureCard } from "../../data/pictureCards";

type Mode = "learn" | "quiz";
type QuizLang = "en" | "ja";

function buildOptions(correct: PictureCard): PictureCard[] {
  const others = PICTURE_CARDS.filter((c) => c.id !== correct.id);
  const picked: PictureCard[] = [];
  const pool = [...others];
  while (picked.length < 3 && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    picked.push(pool.splice(idx, 1)[0]);
  }
  const combined = [correct, ...picked];
  for (let i = combined.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }
  return combined;
}

export default function PictureLearningScreen() {
  const styles = useStyles();
  const { colors } = useTheme();

  const [mode, setMode] = useState<Mode>("learn");
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(true);
  const [playingKey, setPlayingKey] = useState<string | null>(null);

  // Quiz state
  const [quizLang, setQuizLang] = useState<QuizLang>("en");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizOptions, setQuizOptions] = useState<PictureCard[]>(() =>
    buildOptions(PICTURE_CARDS[0]),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    if (status.didJustFinish) {
      setPlayingKey(null);
    }
  }, [status.didJustFinish]);

  const card = PICTURE_CARDS[index];
  const quizCard = PICTURE_CARDS[quizIndex];

  const playAudio = async (
    key: string,
    source: PictureCard["englishAudio"],
  ) => {
    if (!source) return;
    try {
      if (playingKey === key && status.playing) {
        player.pause();
        setPlayingKey(null);
        return;
      }
      player.replace(source);
      await player.seekTo(0);
      setPlayingKey(key);
      player.play();
    } catch (error) {
      console.error("Gagal memutar audio:", error);
      setPlayingKey(null);
      if (Platform.OS !== "web") {
        Alert.alert("Error Audio", "Gagal memutar pengucapan.");
      }
    }
  };

  const goTo = (nextIndex: number) => {
    const wrapped =
      (nextIndex + PICTURE_CARDS.length) % PICTURE_CARDS.length;
    setIndex(wrapped);
    if (status.playing) {
      player.pause();
      setPlayingKey(null);
    }
  };

  const startQuizRound = (nextIdx: number) => {
    setQuizIndex(nextIdx);
    setQuizOptions(buildOptions(PICTURE_CARDS[nextIdx]));
    setSelectedId(null);
    setShowHint(false);
  };

  const resetQuiz = () => {
    setScore(0);
    setAnsweredCount(0);
    startQuizRound(0);
  };

  const handleSwitchMode = (next: Mode) => {
    setMode(next);
    if (status.playing) {
      player.pause();
      setPlayingKey(null);
    }
    if (next === "quiz") {
      resetQuiz();
    }
  };

  const handleAnswer = (option: PictureCard) => {
    if (selectedId) return;
    setSelectedId(option.id);
    setAnsweredCount((c) => c + 1);
    if (option.id === quizCard.id) {
      setScore((s) => s + 1);
    }
    const audioToPlay =
      quizLang === "en" ? quizCard.englishAudio : quizCard.japaneseAudio;
    if (audioToPlay) {
      playAudio(`quiz-${quizCard.id}-${quizLang}`, audioToPlay);
    }
  };

  const isQuizFinished =
    answeredCount === PICTURE_CARDS.length && selectedId !== null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.headerTitle, { marginBottom: 4 }]}>
          Belajar Gambar
        </Text>
        <Text style={[styles.headerSubtitle, { marginBottom: 16 }]}>
          Kenali benda dari gambar dalam Bahasa Inggris dan Jepang.
        </Text>

        {/* Mode Switcher */}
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
            onPress={() => handleSwitchMode("learn")}
            style={{
              flex: 1,
              paddingVertical: 12,
              borderRadius: 10,
              alignItems: "center",
              backgroundColor:
                mode === "learn" ? colors.primary : "transparent",
            }}
          >
            <Text
              style={{
                fontWeight: "bold",
                fontSize: 14,
                color: mode === "learn" ? colors.primaryText : colors.text,
              }}
            >
              🖼️ Kartu Gambar
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleSwitchMode("quiz")}
            style={{
              flex: 1,
              paddingVertical: 12,
              borderRadius: 10,
              alignItems: "center",
              backgroundColor:
                mode === "quiz" ? colors.primary : "transparent",
            }}
          >
            <Text
              style={{
                fontWeight: "bold",
                fontSize: 14,
                color: mode === "quiz" ? colors.primaryText : colors.text,
              }}
            >
              🎯 Tebak Gambar
            </Text>
          </TouchableOpacity>
        </View>

        {mode === "learn" ? (
          <>
            {/* Horizontal Item Picker */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 10, paddingBottom: 4 }}
              style={{ marginBottom: 16 }}
            >
              {PICTURE_CARDS.map((item, idx) => {
                const active = idx === index;
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => goTo(idx)}
                    style={{
                      backgroundColor: active
                        ? colors.primary
                        : colors.surface,
                      borderRadius: 14,
                      padding: 6,
                      borderWidth: 1.5,
                      borderColor: active ? colors.primary : colors.border,
                      alignItems: "center",
                      width: 78,
                    }}
                  >
                    <Image
                      source={item.image}
                      style={{
                        width: 58,
                        height: 58,
                        borderRadius: 10,
                        backgroundColor: "#F8FAFC",
                      }}
                      resizeMode="contain"
                    />
                    <Text
                      numberOfLines={1}
                      style={{
                        fontSize: 11,
                        fontWeight: "bold",
                        marginTop: 4,
                        color: active ? colors.primaryText : colors.text,
                      }}
                    >
                      {item.english}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Main Flashcard */}
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 22,
                padding: 18,
                borderWidth: 1,
                borderColor: colors.border,
                marginBottom: 14,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <View
                  style={{
                    backgroundColor: colors.iconBg,
                    paddingHorizontal: 12,
                    paddingVertical: 4,
                    borderRadius: 12,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      color: colors.primary,
                    }}
                  >
                    {card.category}
                  </Text>
                </View>

                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "600",
                    color: colors.textMuted,
                  }}
                >
                  {index + 1} / {PICTURE_CARDS.length}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => setRevealed((r) => !r)}
                style={{
                  backgroundColor: "#F8FAFC",
                  borderRadius: 18,
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 12,
                  marginBottom: 16,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Image
                  source={card.image}
                  style={{ width: "100%", height: 220 }}
                  resizeMode="contain"
                />
                <Text
                  style={{
                    fontSize: 12,
                    color: "#64748B",
                    marginTop: 4,
                  }}
                >
                  {revealed
                    ? "Ketuk gambar untuk sembunyikan teks"
                    : "Ketuk gambar untuk tampilkan teks"}
                </Text>
              </TouchableOpacity>

              {revealed ? (
                <View style={{ gap: 10 }}>
                  {/* English Box */}
                  <View
                    style={{
                      backgroundColor: colors.iconBg,
                      borderRadius: 14,
                      padding: 14,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: "700",
                          color: colors.primary,
                        }}
                      >
                        🇬🇧 BAHASA INGGRIS
                      </Text>
                      <Text
                        style={{
                          fontSize: 24,
                          fontWeight: "bold",
                          color: colors.text,
                          marginTop: 2,
                        }}
                      >
                        {card.english}
                      </Text>
                      <Text
                        style={{
                          fontSize: 13,
                          color: colors.textMuted,
                        }}
                      >
                        {card.englishReading}
                      </Text>
                    </View>

                    {card.englishAudio && (
                      <TouchableOpacity
                        onPress={() =>
                          playAudio(`${card.id}-en`, card.englishAudio)
                        }
                        style={{
                          width: 46,
                          height: 46,
                          borderRadius: 23,
                          backgroundColor: colors.primary,
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <Ionicons
                          name={
                            playingKey === `${card.id}-en` && status.playing
                              ? "pause"
                              : "volume-high"
                          }
                          size={22}
                          color={colors.primaryText}
                        />
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* Japanese Box */}
                  <View
                    style={{
                      backgroundColor: colors.background === "#e80b9b"
                        ? "#F8FAFC"
                        : colors.background,
                      borderRadius: 14,
                      padding: 14,
                      borderWidth: 1,
                      borderColor: colors.border,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: "700",
                          color: colors.textMuted,
                        }}
                      >
                        🇯🇵 BAHASA JEPANG
                      </Text>
                      <Text
                        style={{
                          fontSize: 24,
                          fontWeight: "bold",
                          color: colors.text,
                          marginTop: 2,
                        }}
                      >
                        {card.japanese}
                      </Text>
                      <Text
                        style={{
                          fontSize: 13,
                          color: colors.primary,
                          fontWeight: "600",
                        }}
                      >
                        {card.japaneseReading}
                      </Text>
                    </View>

                    {card.japaneseAudio && (
                      <TouchableOpacity
                        onPress={() =>
                          playAudio(`${card.id}-ja`, card.japaneseAudio)
                        }
                        style={{
                          width: 46,
                          height: 46,
                          borderRadius: 23,
                          backgroundColor: colors.primary,
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <Ionicons
                          name={
                            playingKey === `${card.id}-ja` && status.playing
                              ? "pause"
                              : "volume-high"
                          }
                          size={22}
                          color={colors.primaryText}
                        />
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* Indonesian Meaning */}
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: colors.textSecondary,
                      textAlign: "center",
                      marginTop: 4,
                    }}
                  >
                    🇮🇩 Arti: {card.indonesian}
                  </Text>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={() => setRevealed(true)}
                  style={{
                    backgroundColor: colors.primary,
                    paddingVertical: 14,
                    borderRadius: 12,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      color: colors.primaryText,
                      fontWeight: "bold",
                      fontSize: 15,
                    }}
                  >
                    Tampilkan Nama Barang
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Prev / Next */}
            <View style={{ flexDirection: "row", gap: 12 }}>
              <TouchableOpacity
                onPress={() => goTo(index - 1)}
                style={{
                  flex: 1,
                  backgroundColor: colors.surface,
                  paddingVertical: 14,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: colors.border,
                  alignItems: "center",
                  flexDirection: "row",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <Ionicons name="arrow-back" size={18} color={colors.text} />
                <Text style={{ fontWeight: "bold", color: colors.text }}>
                  Sebelumnya
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => goTo(index + 1)}
                style={{
                  flex: 1,
                  backgroundColor: colors.primary,
                  paddingVertical: 14,
                  borderRadius: 14,
                  alignItems: "center",
                  flexDirection: "row",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <Text style={{ fontWeight: "bold", color: colors.primaryText }}>
                  Berikutnya
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={18}
                  color={colors.primaryText}
                />
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            {/* Quiz Language Toggle */}
            <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
              <TouchableOpacity
                onPress={() => {
                  setQuizLang("en");
                  resetQuiz();
                }}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 12,
                  alignItems: "center",
                  backgroundColor:
                    quizLang === "en" ? colors.iconBg : colors.surface,
                  borderWidth: 1.5,
                  borderColor:
                    quizLang === "en" ? colors.primary : colors.border,
                }}
              >
                <Text
                  style={{
                    fontWeight: "700",
                    color: quizLang === "en" ? colors.primary : colors.text,
                  }}
                >
                  🇬🇧 Tebak Inggris
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setQuizLang("ja");
                  resetQuiz();
                }}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 12,
                  alignItems: "center",
                  backgroundColor:
                    quizLang === "ja" ? colors.iconBg : colors.surface,
                  borderWidth: 1.5,
                  borderColor:
                    quizLang === "ja" ? colors.primary : colors.border,
                }}
              >
                <Text
                  style={{
                    fontWeight: "700",
                    color: quizLang === "ja" ? colors.primary : colors.text,
                  }}
                >
                  🇯🇵 Tebak Jepang
                </Text>
              </TouchableOpacity>
            </View>

            {/* Quiz Card */}
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 22,
                padding: 18,
                borderWidth: 1,
                borderColor: colors.border,
                marginBottom: 14,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginBottom: 12,
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "700",
                    color: colors.textMuted,
                  }}
                >
                  Soal {quizIndex + 1} / {PICTURE_CARDS.length}
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "700",
                    color: colors.primary,
                  }}
                >
                  Skor: {score} / {answeredCount}
                </Text>
              </View>

              <View
                style={{
                  backgroundColor: "#F8FAFC",
                  borderRadius: 18,
                  padding: 12,
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: colors.border,
                  marginBottom: 14,
                }}
              >
                <Image
                  source={quizCard.image}
                  style={{ width: "100%", height: 200 }}
                  resizeMode="contain"
                />
              </View>

              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: colors.text,
                  textAlign: "center",
                  marginBottom: 6,
                }}
              >
                {quizLang === "en"
                  ? "Apa bahasa Inggris dari gambar ini?"
                  : "Apa bahasa Jepang dari gambar ini?"}
              </Text>

              <TouchableOpacity
                onPress={() => setShowHint((h) => !h)}
                style={{ alignSelf: "center", marginBottom: 14 }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    color: colors.primary,
                    fontWeight: "600",
                  }}
                >
                  {showHint
                    ? `Petunjuk: ${quizCard.indonesian}`
                    : "💡 Lihat petunjuk (Indonesia)"}
                </Text>
              </TouchableOpacity>

              <View style={{ gap: 10 }}>
                {quizOptions.map((option) => {
                  const isCorrect = option.id === quizCard.id;
                  const isPicked = option.id === selectedId;
                  let bg = colors.surface;
                  let border = colors.border;
                  if (selectedId) {
                    if (isCorrect) {
                      bg = colors.correctBg;
                      border = colors.primary;
                    } else if (isPicked) {
                      bg = colors.wrongBg;
                      border = colors.wrong;
                    }
                  }
                  return (
                    <TouchableOpacity
                      key={option.id}
                      onPress={() => handleAnswer(option)}
                      disabled={!!selectedId}
                      style={{
                        backgroundColor: bg,
                        borderWidth: 1.5,
                        borderColor: border,
                        borderRadius: 14,
                        paddingVertical: 14,
                        paddingHorizontal: 16,
                        alignItems: "center",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 17,
                          fontWeight: "bold",
                          color: colors.text,
                        }}
                      >
                        {quizLang === "en"
                          ? option.english
                          : `${option.japanese} (${option.japaneseReading})`}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {selectedId && (
                <View
                  style={{
                    marginTop: 16,
                    padding: 14,
                    borderRadius: 14,
                    backgroundColor:
                      selectedId === quizCard.id
                        ? colors.correctBg
                        : colors.wrongBg,
                    borderWidth: 1,
                    borderColor:
                      selectedId === quizCard.id
                        ? colors.primary
                        : colors.wrong,
                  }}
                >
                  <Text
                    style={{
                      fontWeight: "bold",
                      fontSize: 15,
                      color:
                        selectedId === quizCard.id
                          ? colors.primary
                          : colors.wrong,
                      marginBottom: 4,
                    }}
                  >
                    {selectedId === quizCard.id ? "✅ Benar!" : "❌ Belum tepat"}
                  </Text>
                  <Text style={{ fontSize: 14, color: colors.text }}>
                    🇬🇧 {quizCard.english} • 🇯🇵 {quizCard.japanese} (
                    {quizCard.japaneseReading}) • 🇮🇩 {quizCard.indonesian}
                  </Text>
                </View>
              )}
            </View>

            {selectedId && (
              <TouchableOpacity
                onPress={() =>
                  isQuizFinished
                    ? resetQuiz()
                    : startQuizRound(quizIndex + 1)
                }
                style={{
                  backgroundColor: colors.primary,
                  paddingVertical: 15,
                  borderRadius: 14,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: colors.primaryText,
                    fontWeight: "bold",
                    fontSize: 16,
                  }}
                >
                  {isQuizFinished
                    ? `Selesai! Skor ${score}/${PICTURE_CARDS.length} — Ulangi`
                    : "Soal Berikutnya →"}
                </Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
