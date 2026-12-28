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
  ENGLISH_MUSIC_CLIPS,
  JAPANESE_MUSIC_CLIPS,
  LyricToken,
  MusicClip,
  MusicLanguage,
} from "../../data/musicClips";

export default function MusicBreakdownScreen() {
  const styles = useStyles();
  const { colors } = useTheme();

  const [language, setLanguage] = useState<MusicLanguage>("ja");
  const [selectedClipId, setSelectedClipId] = useState<string>(
    JAPANESE_MUSIC_CLIPS[0].id,
  );
  const [selectedToken, setSelectedToken] = useState<LyricToken | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [playingClipId, setPlayingClipId] = useState<string | null>(null);

  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    if (status.didJustFinish) {
      setPlayingClipId(null);
    }
  }, [status.didJustFinish]);

  const clips =
    language === "ja" ? JAPANESE_MUSIC_CLIPS : ENGLISH_MUSIC_CLIPS;
  const activeClip: MusicClip =
    clips.find((c) => c.id === selectedClipId) ?? clips[0];

  const handleSwitchLanguage = (next: MusicLanguage) => {
    setLanguage(next);
    const nextClips =
      next === "ja" ? JAPANESE_MUSIC_CLIPS : ENGLISH_MUSIC_CLIPS;
    setSelectedClipId(nextClips[0].id);
    setSelectedToken(null);
    setNotice(null);
    if (status.playing) {
      player.pause();
      setPlayingClipId(null);
    }
  };

  const handleSelectClip = (clip: MusicClip) => {
    setSelectedClipId(clip.id);
    setSelectedToken(null);
    setNotice(null);
    if (status.playing && playingClipId !== clip.id) {
      player.pause();
      setPlayingClipId(null);
    }
  };

  const handleTogglePlay = async () => {
    if (!activeClip.audio) {
      const msg = `Potongan audio untuk "${activeClip.title}" belum ditambahkan. Nanti bisa diisi di src/data/musicClips.ts.`;
      setNotice(msg);
      if (Platform.OS !== "web") {
        Alert.alert("Audio Belum Tersedia", msg);
      }
      return;
    }

    setNotice(null);
    try {
      if (playingClipId === activeClip.id && status.playing) {
        player.pause();
        return;
      }

      if (playingClipId !== activeClip.id) {
        player.replace(activeClip.audio);
        await player.seekTo(0);
        setPlayingClipId(activeClip.id);
      }
      player.play();
    } catch (error) {
      console.error("Gagal memutar klip musik:", error);
      setPlayingClipId(null);
      const errMsg = `Gagal memutar audio untuk "${activeClip.title}".`;
      setNotice(errMsg);
      if (Platform.OS !== "web") {
        Alert.alert("Error Audio", errMsg);
      }
    }
  };

  const isPlayingActive =
    playingClipId === activeClip.id && status.playing;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.headerTitle, { marginBottom: 4 }]}>
          Music Clip Breakdown
        </Text>
        <Text style={[styles.headerSubtitle, { marginBottom: 16 }]}>
          Belajar dari potongan lirik lagu. Ketuk tiap kata untuk melihat arti, cara baca, dan catatannya.
        </Text>

        {/* Language Switcher */}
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
            onPress={() => handleSwitchLanguage("ja")}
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
              🇯🇵 Musik Jepang
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleSwitchLanguage("en")}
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
              🇬🇧 Musik Inggris
            </Text>
          </TouchableOpacity>
        </View>

        {/* Horizontal Clip Selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 10, paddingBottom: 4 }}
          style={{ marginBottom: 16 }}
        >
          {clips.map((clip) => {
            const isSelected = clip.id === activeClip.id;
            return (
              <TouchableOpacity
                key={clip.id}
                onPress={() => handleSelectClip(clip)}
                style={{
                  backgroundColor: isSelected ? colors.primary : colors.surface,
                  borderRadius: 14,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  borderWidth: 1,
                  borderColor: isSelected ? colors.primary : colors.border,
                  minWidth: 190,
                }}
              >
                <Text
                  style={{
                    fontWeight: "bold",
                    fontSize: 14,
                    color: isSelected ? colors.primaryText : colors.text,
                  }}
                >
                  {clip.title}
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    marginTop: 2,
                    color: isSelected
                      ? colors.primaryText
                      : colors.textMuted,
                    opacity: isSelected ? 0.9 : 1,
                  }}
                >
                  {clip.artist} • {clip.tag}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Notice banner */}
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

        {/* Active Clip Player Card */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 18,
            padding: 18,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 16,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text
              style={{
                fontSize: 11,
                fontWeight: "700",
                color: colors.primary,
                marginBottom: 4,
              }}
            >
              {activeClip.language === "ja"
                ? "POTONGAN LAGU JEPANG"
                : "POTONGAN LAGU INGGRIS"}
            </Text>
            <Text
              style={{ fontSize: 18, fontWeight: "bold", color: colors.text }}
            >
              {activeClip.title}
            </Text>
            <Text
              style={{ fontSize: 13, color: colors.textMuted, marginTop: 2 }}
            >
              {activeClip.artist} • {activeClip.tag}
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleTogglePlay}
            style={{
              width: 54,
              height: 54,
              borderRadius: 27,
              backgroundColor: activeClip.audio
                ? colors.primary
                : colors.progressTrack,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Ionicons
              name={
                isPlayingActive
                  ? "pause"
                  : activeClip.audio
                    ? "play"
                    : "musical-notes"
              }
              size={24}
              color={activeClip.audio ? colors.primaryText : colors.textMuted}
            />
          </TouchableOpacity>
        </View>

        {/* Interactive Lyric Lines */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: "bold",
            color: colors.text,
            marginBottom: 10,
          }}
        >
          🎵 Lirik Interaktif (Ketuk Kata)
        </Text>

        {activeClip.lines.map((line) => (
          <View
            key={line.id}
            style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              padding: 16,
              borderWidth: 1,
              borderColor: colors.border,
              marginBottom: 12,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: "700",
                color: colors.textMuted,
                marginBottom: 8,
              }}
            >
              {line.timestamp}
            </Text>

            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 8,
                marginBottom: 10,
              }}
            >
              {line.tokens.map((token, idx) => {
                const isSelected =
                  selectedToken?.text === token.text &&
                  selectedToken?.reading === token.reading;
                return (
                  <TouchableOpacity
                    key={`${line.id}-${idx}`}
                    onPress={() => setSelectedToken(token)}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 10,
                      backgroundColor: isSelected
                        ? colors.primary
                        : colors.iconBg,
                      borderWidth: 1,
                      borderColor: isSelected
                        ? colors.primary
                        : colors.border,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "600",
                        color: isSelected ? colors.primaryText : colors.text,
                      }}
                    >
                      {token.text}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text
              style={{
                fontSize: 13,
                color: colors.textSecondary,
                fontStyle: "italic",
              }}
            >
              “{line.translation}”
            </Text>
          </View>
        ))}

        {/* Word Breakdown Detail Card */}
        {selectedToken && (
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 18,
              padding: 18,
              borderWidth: 2,
              borderColor: colors.primary,
              marginTop: 4,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: colors.primary,
                }}
              >
                DETAIL KATA
              </Text>
              <TouchableOpacity
                onPress={() => setSelectedToken(null)}
                hitSlop={8}
              >
                <Ionicons name="close" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <Text
              style={{
                fontSize: 22,
                fontWeight: "bold",
                color: colors.text,
              }}
            >
              {selectedToken.text}
            </Text>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: colors.primary,
                marginTop: 2,
              }}
            >
              {selectedToken.reading}
            </Text>
            <Text
              style={{
                fontSize: 15,
                color: colors.text,
                marginTop: 8,
                fontWeight: "600",
              }}
            >
              🇮🇩 {selectedToken.meaning}
            </Text>
            <Text
              style={{
                fontSize: 13,
                color: colors.textMuted,
                marginTop: 6,
                lineHeight: 19,
              }}
            >
              {selectedToken.note}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
