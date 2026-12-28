import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { supabase } from "../../lib/supabase";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  audioUri?: string | null;
};

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Halo! Aku Tutor AI-mu. Mau latihan percakapan bahasa Inggris apa hari ini? 👋",
};

const createUniqueId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function ChatbotScreen() {
  const { colors } = useTheme();
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const playerRef = useRef<any>(null);
  const flatListRef = useRef<FlatList>(null);

  // 1. Muat Riwayat Chat
  useEffect(() => {
    let isMounted = true;

    const loadChatHistory = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user || !isMounted) return;

        const { data, error } = await supabase
          .from("chat_history")
          .select("id, role, content, audio_url, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true });

        if (error) {
          console.log("Gagal memuat riwayat chat:", error.message);
          return;
        }

        if (isMounted && data && data.length > 0) {
          const historyMessages: Message[] = data.map((row) => ({
            id: String(row.id),
            role: row.role === "assistant" ? "assistant" : "user",
            content: row.content,
            audioUri: row.audio_url,
          }));
          setMessages([WELCOME_MESSAGE, ...historyMessages]);
        }
      } catch (err) {
        console.log("Error saat mengambil riwayat chat:", err);
      } finally {
        if (isMounted) setIsLoadingHistory(false);
      }
    };

    loadChatHistory();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Bersihkan Audio Player
  useEffect(() => {
    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.release();
        } catch (e) {}
        playerRef.current = null;
      }
    };
  }, []);

  // 3. Auto Scroll
  useEffect(() => {
    const timer = setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 200);
    return () => clearTimeout(timer);
  }, [messages, isLoading]);

  // 4. Fungsi Putar Audio (Super Aman)
  const playAudio = (audioUri: string) => {
    if (!audioUri) return;

    // JIKA DI WEB: Gunakan Audio HTML5
    if (Platform.OS === "web") {
      try {
        // Trik CORS: Tambahkan timestamp agar dianggap request baru oleh browser
        const safeUrl = audioUri.includes("?")
          ? `${audioUri}&t=${Date.now()}`
          : `${audioUri}?t=${Date.now()}`;
        const audio = new (window as any).Audio(safeUrl);
        audio.crossOrigin = "anonymous";
        audio.play().catch((err: any) => {
          console.log("Browser blokir pemutaran:", err);
          // Fallback: buka tab baru jika browser memblokir total
          if (err.name === "NotSupportedError") window.open(audioUri, "_blank");
        });
      } catch (e) {
        console.log("Gagal memutar di web:", e);
      }
      return;
    }

    // JIKA DI HP (EXPO GO)
    try {
      if (playerRef.current) {
        try {
          playerRef.current.release();
        } catch (e) {}
        playerRef.current = null;
      }
      const { createAudioPlayer } = require("expo-audio");
      if (typeof createAudioPlayer !== "function") {
        throw new Error("expo-audio belum tersedia pada aplikasi native saat ini");
      }
      const player = createAudioPlayer({ uri: audioUri });
      playerRef.current = player;

      // Jeda 200ms agar sistem Android siap sebelum memutar
      setTimeout(() => {
        try {
          if (playerRef.current) playerRef.current.play();
        } catch (e) {
          console.log("Gagal play di HP:", e);
        }
      }, 200);
    } catch (error) {
      console.log("Error inisialisasi audio HP:", error);
    }
  };

  // 5. Fungsi Kirim Pesan
  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const trimmedText = input.trim();
    const userMsg: Message = {
      id: createUniqueId("user"),
      role: "user",
      content: trimmedText,
    };
    const conversationToSend = [
      ...messages.filter((m) => m.id !== "welcome"),
      userMsg,
    ];

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      // MEMANGGIL EDGE FUNCTION "bright-function"
      const { data, error } = await supabase.functions.invoke(
        "bright-function",
        {
          body: {
            messages: conversationToSend.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          },
        },
      );

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const aiMsg: Message = {
        id: createUniqueId("assistant"),
        role: "assistant",
        content: data.reply,
        audioUri: data.audio ?? null,
      };
      setMessages((prev) => [...prev, aiMsg]);

      if (data.audio) {
        playAudio(data.audio);
      }

      // Simpan ke Database
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          const now = Date.now();
          const { error: insertError } = await supabase
            .from("chat_history")
            .insert([
              {
                user_id: user.id,
                role: "user",
                content: userMsg.content,
                created_at: new Date(now).toISOString(),
              },
              {
                user_id: user.id,
                role: "assistant",
                content: aiMsg.content,
                audio_url: aiMsg.audioUri,
                created_at: new Date(now + 1).toISOString(),
              },
            ]);

          if (insertError) console.log("Gagal menyimpan:", insertError.message);
        }
      } catch (dbErr) {
        console.log("Gagal menyimpan ke database:", dbErr);
      }
    } catch (err: any) {
      const errorMsg: Message = {
        id: createUniqueId("error"),
        role: "assistant",
        content: `⚠️ Error: ${err?.message || "Terjadi kesalahan"}`,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <View
            style={{
              alignSelf: item.role === "user" ? "flex-end" : "flex-start",
              backgroundColor:
                item.role === "user" ? colors.primary : colors.surface,
              padding: 14,
              borderRadius: 16,
              marginBottom: 10,
              maxWidth: "85%",
              borderWidth: item.role === "assistant" ? 1 : 0,
              borderColor: colors.border,
            }}
          >
            <Text
              style={{
                color: item.role === "user" ? colors.primaryText : colors.text,
                fontSize: 15,
                lineHeight: 22,
              }}
            >
              {item.content}
            </Text>

            {item.audioUri && (
              <TouchableOpacity
                onPress={() => playAudio(item.audioUri!)}
                style={{
                  marginTop: 8,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 16 }}>🔊</Text>
                <Text
                  style={{
                    color: colors.primary,
                    fontSize: 12,
                    marginLeft: 4,
                    fontWeight: "bold",
                  }}
                >
                  Putar Suara
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />

      {(isLoadingHistory || isLoading) && (
        <View
          style={{ padding: 10, paddingLeft: 20, alignItems: "flex-start" }}
        >
          <ActivityIndicator color={colors.primary} size="small" />
          <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 4 }}>
            {isLoadingHistory
              ? "Memuat riwayat..."
              : "Tutor AI sedang mengetik & merekam..."}
          </Text>
        </View>
      )}

      <View
        style={{
          flexDirection: "row",
          padding: 16,
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        }}
      >
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ketik pesan dalam bahasa Inggris..."
          placeholderTextColor={colors.textMuted}
          editable={!isLoading}
          multiline
          style={{
            flex: 1,
            backgroundColor: colors.background,
            color: colors.text,
            borderRadius: 20,
            paddingHorizontal: 16,
            paddingVertical: 10,
            marginRight: 10,
            maxHeight: 100,
          }}
        />
        <TouchableOpacity
          onPress={sendMessage}
          disabled={isLoading || !input.trim()}
          style={{
            backgroundColor:
              input.trim() && !isLoading ? colors.primary : colors.border,
            paddingHorizontal: 20,
            borderRadius: 20,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text style={{ color: colors.primaryText, fontWeight: "bold" }}>
            Kirim
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
