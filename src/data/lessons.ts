import { Lesson } from "../types";

export const lessons: Lesson[] = [
  {
    id: 1,
    title: "Sapaan Dasar",
    englishTitle: "Basic Greetings",
    description: "Hello, Good morning, Thank you",
    level: "beginner",
    totalWords: 10,
    completedWords: 0,
    icon: "chatbubbles",
  },
  {
    id: 2,
    title: "Angka & Warna",
    englishTitle: "Numbers & Colors",
    description: "One, Two, Three, Red, Blue",
    level: "beginner",
    totalWords: 10,
    completedWords: 0,
    icon: "color-palette",
  },
  {
    id: 3,
    title: "Keluarga",
    englishTitle: "Family Members",
    description: "Mother, Father, Brother, Sister",
    level: "intermediate",
    totalWords: 10,
    completedWords: 0,
    icon: "people",
  },
  {
    id: 4,
    title: "Percakapan Sehari-hari",
    englishTitle: "Daily Conversation",
    description: "At the restaurant, At the store",
    level: "advanced",
    totalWords: 10,
    completedWords: 0,
    icon: "restaurant",
  },
];
