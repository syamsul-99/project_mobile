export interface Lesson {
  id: number;
  title: string;
  englishTitle: string;
  description: string;
  level: "beginner" | "intermediate" | "advanced";
  totalWords: number;
  completedWords: number;
  icon: string;
  language?: "en" | "ja";
}

export interface Question {
  id: number;
  lessonId: number;
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface TranslationResponse {
  responseData: {
    translatedText: string;
  };
  responseStatus: number;
}
export interface Users {
  responseData: {
    Nama: string;
  };
  password: string;
}
