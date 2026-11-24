import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { SafeAreaView, ScrollView, Text } from "react-native";
import { Header } from "../../components/Header";
import { LessonCard } from "../../components/LessonCard";
import { ProgressBar } from "../../components/ProgressBar";
import { useStyles, useTheme } from "../../context/ThemeContext";
import { lessons as initialLessons } from "../../data/lessons";
import { Lesson } from "../../types";

export default function QuizScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const userName = "Djody";
  const streakDays = 7;

  const [lessons, setLessons] = useState<Lesson[]>(initialLessons);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Baca skor dari AsyncStorage
  useEffect(() => {
    const loadProgress = async () => {
      try {
        const keys = await AsyncStorage.getAllKeys();
        const scoreKeys = keys.filter((key) =>
          key.startsWith("@score_lesson_"),
        );
        const scoreValues = await AsyncStorage.multiGet(scoreKeys);

        const updatedLessons = initialLessons.map((lesson) => {
          const savedScore = scoreValues.find(
            ([key]) => key === `@score_lesson_${lesson.id}`,
          );
          return {
            ...lesson,
            completedWords:
              savedScore && savedScore[1] ? parseInt(savedScore[1]) : 0,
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
