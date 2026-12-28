import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useStyles, useTheme } from "../../context/ThemeContext";
import {
  translateAsync,
  TranslateLang,
} from "../../services/dictionaryService";

const LANGUAGES: {
  code: TranslateLang;
  label: string;
  flag: string;
  placeholder: string;
}[] = [
  {
    code: "ja",
    label: "Jepang",
    flag: "🇯🇵",
    placeholder: "日本語で入力してください...",
  },
  {
    code: "en",
    label: "Inggris",
    flag: "🇬🇧",
    placeholder: "Type in English...",
  },
  {
    code: "id",
    label: "Indonesia",
    flag: "🇮🇩",
    placeholder: "Ketik dalam Bahasa Indonesia...",
  },
];

export default function TranslateScreen() {
  const styles = useStyles();
  const { colors } = useTheme();

  const [inputText, setInputText] = useState<string>("");
  const [resultText, setResultText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [sourceLang, setSourceLang] = useState<TranslateLang>("en");
  const [targetLang, setTargetLang] = useState<TranslateLang>("id");

  const activeSource =
    LANGUAGES.find((l) => l.code === sourceLang) ?? LANGUAGES[1];
  const activeTarget =
    LANGUAGES.find((l) => l.code === targetLang) ?? LANGUAGES[2];

  const handleSelectSource = (code: TranslateLang) => {
    if (code === targetLang) {
      setTargetLang(sourceLang);
    }
    setSourceLang(code);
    setResultText(null);
    setErrorMsg(null);
  };

  const handleSelectTarget = (code: TranslateLang) => {
    if (code === sourceLang) {
      setSourceLang(targetLang);
    }
    setTargetLang(code);
    setResultText(null);
    setErrorMsg(null);
  };

  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInputText(resultText ? resultText.split("\n")[0] : "");
    setResultText(null);
    setErrorMsg(null);
  };

  const handleTranslate = async () => {
    if (!inputText.trim()) {
      const msg = "Silakan ketik teks terlebih dahulu.";
      if (Platform.OS === "web") {
        setErrorMsg(msg);
      } else {
        Alert.alert("Peringatan", msg);
      }
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setResultText(null);

    try {
      const translated = await translateAsync(
        inputText,
        sourceLang,
        targetLang,
      );
      setResultText(translated);
    } catch (error: any) {
      setErrorMsg(error?.message || "Gagal menerjemahkan teks.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header Ringkas */}
        <Text style={[styles.headerTitle, { marginBottom: 4 }]}>
          Translate
        </Text>
        <Text style={[styles.headerSubtitle, { marginBottom: 16 }]}>
          Jepang • Inggris • Indonesia (OpenRouter AI)
        </Text>

        {/* Pemilih Bahasa Asal & Tujuan */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 14,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: colors.textMuted,
              marginBottom: 8,
            }}
          >
            DARI BAHASA
          </Text>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
            {LANGUAGES.map((lang) => {
              const selected = sourceLang === lang.code;
              return (
                <TouchableOpacity
                  key={`src-${lang.code}`}
                  onPress={() => handleSelectSource(lang.code)}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 10,
                    alignItems: "center",
                    backgroundColor: selected
                      ? colors.primary
                      : colors.iconBg,
                    borderWidth: 1,
                    borderColor: selected ? colors.primary : colors.border,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "bold",
                      color: selected ? colors.primaryText : colors.text,
                    }}
                  >
                    {lang.flag} {lang.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Baris Arah & Swap */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 12,
              gap: 12,
            }}
          >
            <Text
              style={{ fontSize: 14, fontWeight: "bold", color: colors.text }}
            >
              {activeSource.flag} {activeSource.label}
            </Text>

            <TouchableOpacity
              onPress={swapLanguages}
              style={{
                backgroundColor: colors.iconBg,
                padding: 8,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Ionicons
                name="swap-horizontal"
                size={20}
                color={colors.primary}
              />
            </TouchableOpacity>

            <Text
              style={{ fontSize: 14, fontWeight: "bold", color: colors.text }}
            >
              {activeTarget.flag} {activeTarget.label}
            </Text>
          </View>

          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: colors.textMuted,
              marginBottom: 8,
            }}
          >
            KE BAHASA
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {LANGUAGES.map((lang) => {
              const selected = targetLang === lang.code;
              return (
                <TouchableOpacity
                  key={`tgt-${lang.code}`}
                  onPress={() => handleSelectTarget(lang.code)}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 10,
                    alignItems: "center",
                    backgroundColor: selected
                      ? colors.primary
                      : colors.iconBg,
                    borderWidth: 1,
                    borderColor: selected ? colors.primary : colors.border,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "bold",
                      color: selected ? colors.primaryText : colors.text,
                    }}
                  >
                    {lang.flag} {lang.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Input Teks */}
        <View style={{ marginBottom: 16 }}>
          <TextInput
            style={{
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 12,
              padding: 16,
              minHeight: 120,
              color: colors.text,
              fontSize: 16,
              textAlignVertical: "top",
            }}
            placeholder={activeSource.placeholder}
            placeholderTextColor={colors.textMuted}
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
        </View>

        {/* Tombol Terjemahkan */}
        <TouchableOpacity
          style={{
            backgroundColor: colors.primary,
            padding: 16,
            borderRadius: 12,
            alignItems: "center",
            marginBottom: 24,
          }}
          onPress={handleTranslate}
          disabled={isLoading}
        >
          <Text
            style={{
              color: colors.primaryText,
              fontWeight: "bold",
              fontSize: 16,
            }}
          >
            {isLoading ? "Menerjemahkan..." : "Terjemahkan"}
          </Text>
        </TouchableOpacity>

        {/* Status Loading */}
        {isLoading && (
          <View style={{ alignItems: "center", marginBottom: 20 }}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        )}

        {/* Pesan Error */}
        {errorMsg && (
          <View
            style={{
              backgroundColor: colors.wrongBg,
              padding: 16,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.wrong,
            }}
          >
            <Text style={{ color: colors.wrong, textAlign: "center" }}>
              ❌ {errorMsg}
            </Text>
          </View>
        )}

        {/* Hasil Terjemahan */}
        {resultText && !isLoading && (
          <View
            style={{
              backgroundColor: colors.surface,
              padding: 20,
              borderRadius: 16,
              borderLeftWidth: 4,
              borderLeftColor: colors.primary,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: "bold",
                color: colors.textMuted,
                marginBottom: 8,
              }}
            >
              Hasil ({activeTarget.flag} {activeTarget.label}):
            </Text>
            <Text style={{ fontSize: 20, color: colors.text, lineHeight: 28 }}>
              {resultText}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
