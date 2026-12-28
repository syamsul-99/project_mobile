import { useEffect, useState } from "react";
import { SafeAreaView, ScrollView, Text } from "react-native";
import { Header } from "./Header";
import { LessonCard } from "./LessonCard";
import { ProgressBar } from "./ProgressBar";
import { useStyles, useTheme } from "../context/ThemeContext";
import { englishLessons, japaneseLessons } from "../data/lessons";
import { supabase } from "../lib/supabase";
import { Lesson } from "../types";

export function QuizLessonList({ language }: { language: "en" | "ja" }) {
  const styles = useStyles();
  const { colors } = useTheme();

  const initialLessons =
    language === "ja" ? japaneseLessons : englishLessons;
  const heading =
    language === "ja"
      ? "🇯🇵 Pelajaran Bahasa Jepang"
      : "🇬🇧 Pelajaran Bahasa Inggris";

  const [lessons, setLessons] = useState<Lesson[]>(initialLessons);
  const [userName, setUserName] = useState<string>("Pelajar");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const streakDays = 7;

  useEffect(() => {
    const loadProgress = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        const metadata = user.user_metadata ?? {};
        const resolvedName =
          (typeof metadata.full_name === "string" && metadata.full_name) ||
          (typeof metadata.username === "string" && metadata.username) ||
          user.email?.split("@")[0] ||
          "Pelajar";
        setUserName(resolvedName);

        const { data: progressData, error } = await supabase
          .from("user_progress")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (error) throw error;

        const updatedLessons = initialLessons.map((lesson) => {
          const savedProgress = progressData?.find(
            (p) => p.lesson_id === lesson.id,
          );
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
  }, [language]);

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
          {heading}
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
