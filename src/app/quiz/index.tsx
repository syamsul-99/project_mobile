import { useEffect, useState } from "react";
import { SafeAreaView, ScrollView, Text } from "react-native";
import { Header } from "../../components/Header";
import { LessonCard } from "../../components/LessonCard";
import { ProgressBar } from "../../components/ProgressBar";
import { useAuth } from "../../context/AuthContext";
import { useStyles, useTheme } from "../../context/ThemeContext";
import { lessons as initialLessons } from "../../data/lessons";
import { supabase } from "../../lib/supabase"; // IMPORT SUPABASE
import { Lesson } from "../../types";

export default function QuizScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const { userName } = useAuth();
  const streakDays = 7;

  const [lessons, setLessons] = useState<Lesson[]>(initialLessons);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Ambil data skor dari Supabase berdasarkan user yang login
  useEffect(() => {
    const loadProgress = async () => {
      try {
        // 1. Dapatkan ID user yang sedang login
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        // 2. Ambil semua data progress milik user ini dari Supabase
        const { data: progressData, error } = await supabase
          .from("user_progress")
          .select("*")
          .eq("user_id", user.id);

        if (error) throw error;

        // 3. Gabungkan dengan data lesson lokal
        const updatedLessons = initialLessons.map((lesson) => {
          // Cari apakah user punya skor di pelajaran ini
          const savedProgress = progressData?.find(
            (p) => p.lesson_id === lesson.id,
          );

          // Jika ada, ubah completedWords jadi skor yang tersimpan
          return {
            ...lesson,
            completedWords: savedProgress ? savedProgress.score : 0,
          };
        });

        setLessons(updatedLessons);
      } catch (error) {
        console.log("Gagal memuat progres:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadProgress();
  }, []);

  const totalWords = lessons.reduce((sum, l) => sum + l.totalWords, 0);
  const completedWords = lessons.reduce((sum, l) => sum + l.completedWords, 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Header userName={userName} streakDays={streakDays} />
        <ProgressBar completed={completedWords} total={totalWords} />

        <Text
          style={{
            fontSize: 18,
            fontWeight: "bold",
            marginBottom: 12,
            color: colors.text,
          }}
        >
          📚 Pilih Pelajaran
        </Text>

        {isLoading ? (
          <Text
            style={{
              textAlign: "center",
              color: colors.textMuted,
              marginTop: 20,
            }}
          >
            Memuat pelajaran...
          </Text>
        ) : (
          lessons.map((lesson) => (
            <LessonCard key={lesson.id} lesson={lesson} />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}