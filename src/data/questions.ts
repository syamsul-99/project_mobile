import { Question } from "../types";

// Pelajaran 1: Sapaan Dasar (10 Soal)
const lesson1Questions: Question[] = [
  {
    id: 1,
    lessonId: 1,
    question: "Apa arti dari 'Hello'?",
    options: ["Selamat tinggal", "Halo", "Terima kasih", "Maaf"],
    correctAnswer: "Halo",
  },
  {
    id: 2,
    lessonId: 1,
    question: "Apa arti dari 'Good morning'?",
    options: ["Selamat malam", "Selamat pagi", "Selamat siang", "Selamat sore"],
    correctAnswer: "Selamat pagi",
  },
  {
    id: 3,
    lessonId: 1,
    question: "Apa arti dari 'Thank you'?",
    options: ["Maaf", "Tolong", "Terima kasih", "Permisi"],
    correctAnswer: "Terima kasih",
  },
  {
    id: 4,
    lessonId: 1,
    question: "Apa arti dari 'Goodbye'?",
    options: ["Halo", "Selamat tinggal", "Selamat pagi", "Terima kasih"],
    correctAnswer: "Selamat tinggal",
  },
  {
    id: 5,
    lessonId: 1,
    question: "Apa arti dari 'Please'?",
    options: ["Maaf", "Tolong", "Terima kasih", "Permisi"],
    correctAnswer: "Tolong",
  },
  {
    id: 6,
    lessonId: 1,
    question: "Apa arti dari 'Sorry'?",
    options: ["Maaf", "Tolong", "Terima kasih", "Halo"],
    correctAnswer: "Maaf",
  },
  {
    id: 7,
    lessonId: 1,
    question: "Apa arti dari 'Yes'?",
    options: ["Tidak", "Ya", "Mungkin", "Tidak tahu"],
    correctAnswer: "Ya",
  },
  {
    id: 8,
    lessonId: 1,
    question: "Apa arti dari 'No'?",
    options: ["Ya", "Tidak", "Mungkin", "Tidak tahu"],
    correctAnswer: "Tidak",
  },
  {
    id: 9,
    lessonId: 1,
    question: "Apa arti dari 'Excuse me'?",
    options: ["Maaf", "Permisi", "Terima kasih", "Tolong"],
    correctAnswer: "Permisi",
  },
  {
    id: 10,
    lessonId: 1,
    question: 'Apa arti dari "You\'re welcome"?',
    options: ["Terima kasih", "Sama-sama", "Maaf", "Permisi"],
    correctAnswer: "Sama-sama",
  },
];

// Pelajaran 2: Angka & Warna (10 Soal)
const lesson2Questions: Question[] = [
  {
    id: 11,
    lessonId: 2,
    question: "Apa arti dari 'One'?",
    options: ["Satu", "Dua", "Tiga", "Empat"],
    correctAnswer: "Satu",
  },
  {
    id: 12,
    lessonId: 2,
    question: "Apa arti dari 'Two'?",
    options: ["Satu", "Dua", "Tiga", "Empat"],
    correctAnswer: "Dua",
  },
  {
    id: 13,
    lessonId: 2,
    question: "Apa arti dari 'Three'?",
    options: ["Satu", "Dua", "Tiga", "Empat"],
    correctAnswer: "Tiga",
  },
  {
    id: 14,
    lessonId: 2,
    question: "Apa arti dari 'Four'?",
    options: ["Lima", "Enam", "Tujuh", "Empat"],
    correctAnswer: "Empat",
  },
  {
    id: 15,
    lessonId: 2,
    question: "Apa arti dari 'Five'?",
    options: ["Lima", "Enam", "Tujuh", "Delapan"],
    correctAnswer: "Lima",
  },
  {
    id: 16,
    lessonId: 2,
    question: "Apa arti dari 'Red'?",
    options: ["Biru", "Merah", "Hijau", "Kuning"],
    correctAnswer: "Merah",
  },
  {
    id: 17,
    lessonId: 2,
    question: "Apa arti dari 'Blue'?",
    options: ["Biru", "Merah", "Hijau", "Kuning"],
    correctAnswer: "Biru",
  },
  {
    id: 18,
    lessonId: 2,
    question: "Apa arti dari 'Green'?",
    options: ["Biru", "Merah", "Hijau", "Kuning"],
    correctAnswer: "Hijau",
  },
  {
    id: 19,
    lessonId: 2,
    question: "Apa arti dari 'Yellow'?",
    options: ["Biru", "Merah", "Hijau", "Kuning"],
    correctAnswer: "Kuning",
  },
  {
    id: 20,
    lessonId: 2,
    question: "Apa arti dari 'Black'?",
    options: ["Putih", "Hitam", "Abu-abu", "Coklat"],
    correctAnswer: "Hitam",
  },
];

// Pelajaran 3: Keluarga (10 Soal)
const lesson3Questions: Question[] = [
  {
    id: 21,
    lessonId: 3,
    question: "Apa arti dari 'Mother'?",
    options: ["Ayah", "Ibu", "Kakak", "Adik"],
    correctAnswer: "Ibu",
  },
  {
    id: 22,
    lessonId: 3,
    question: "Apa arti dari 'Father'?",
    options: ["Ayah", "Ibu", "Kakak", "Adik"],
    correctAnswer: "Ayah",
  },
  {
    id: 23,
    lessonId: 3,
    question: "Apa arti dari 'Brother'?",
    options: ["Kakak/Adik Perempuan", "Kakak/Adik Laki-laki", "Paman", "Bibi"],
    correctAnswer: "Kakak/Adik Laki-laki",
  },
  {
    id: 24,
    lessonId: 3,
    question: "Apa arti dari 'Sister'?",
    options: ["Kakak/Adik Perempuan", "Kakak/Adik Laki-laki", "Paman", "Bibi"],
    correctAnswer: "Kakak/Adik Perempuan",
  },
  {
    id: 25,
    lessonId: 3,
    question: "Apa arti dari 'Grandfather'?",
    options: ["Nenek", "Kakek", "Ayah", "Paman"],
    correctAnswer: "Kakek",
  },
  {
    id: 26,
    lessonId: 3,
    question: "Apa arti dari 'Grandmother'?",
    options: ["Nenek", "Kakek", "Ibu", "Bibi"],
    correctAnswer: "Nenek",
  },
  {
    id: 27,
    lessonId: 3,
    question: "Apa arti dari 'Uncle'?",
    options: ["Paman", "Bibi", "Sepupu", "Keponakan"],
    correctAnswer: "Paman",
  },
  {
    id: 28,
    lessonId: 3,
    question: "Apa arti dari 'Aunt'?",
    options: ["Paman", "Bibi", "Sepupu", "Keponakan"],
    correctAnswer: "Bibi",
  },
  {
    id: 29,
    lessonId: 3,
    question: "Apa arti dari 'Son'?",
    options: ["Anak Laki-laki", "Anak Perempuan", "Cucu", "Orang Tua"],
    correctAnswer: "Anak Laki-laki",
  },
  {
    id: 30,
    lessonId: 3,
    question: "Apa arti dari 'Daughter'?",
    options: ["Anak Laki-laki", "Anak Perempuan", "Cucu", "Orang Tua"],
    correctAnswer: "Anak Perempuan",
  },
];

// Pelajaran 4: Percakapan Sehari-hari (10 Soal)
const lesson4Questions: Question[] = [
  {
    id: 31,
    lessonId: 4,
    question: "Apa arti dari 'Where are you from?'",
    options: [
      "Siapa namamu?",
      "Dari mana asalmu?",
      "Mau ke mana?",
      "Sedang apa?",
    ],
    correctAnswer: "Dari mana asalmu?",
  },
  {
    id: 32,
    lessonId: 4,
    question: "Apa arti dari 'How are you?'",
    options: [
      "Siapa kamu?",
      "Apa kabar?",
      "Berapa umurmu?",
      "Di mana rumahmu?",
    ],
    correctAnswer: "Apa kabar?",
  },
  {
    id: 33,
    lessonId: 4,
    question: "Apa arti dari 'I am fine'?",
    options: ["Saya lapar", "Saya baik-baik saja", "Saya sibuk", "Saya lelah"],
    correctAnswer: "Saya baik-baik saja",
  },
  {
    id: 34,
    lessonId: 4,
    question: "Apa arti dari 'See you later'?",
    options: [
      "Sampai jumpa nanti",
      "Selamat pagi",
      "Apa kabar",
      "Terima kasih",
    ],
    correctAnswer: "Sampai jumpa nanti",
  },
  {
    id: 35,
    lessonId: 4,
    question: "Apa arti dari 'Can you help me?'",
    options: [
      "Bolehkah kamu membantuku?",
      "Apakah kamu baik?",
      "Mau ke mana?",
      "Kamu siapa?",
    ],
    correctAnswer: "Bolehkah kamu membantuku?",
  },
  {
    id: 36,
    lessonId: 4,
    question: "Apa arti dari 'How much is this?'",
    options: [
      "Apakah ini?",
      "Berapa harganya?",
      "Di mana ini?",
      "Milik siapa ini?",
    ],
    correctAnswer: "Berapa harganya?",
  },
  {
    id: 37,
    lessonId: 4,
    question: "Apa arti dari 'I am hungry'?",
    options: ["Saya haus", "Saya lapar", "Saya kenyang", "Saya sakit"],
    correctAnswer: "Saya lapar",
  },
  {
    id: 38,
    lessonId: 4,
    question: "Apa arti dari 'I am thirsty'?",
    options: ["Saya haus", "Saya lapar", "Saya kenyang", "Saya sakit"],
    correctAnswer: "Saya haus",
  },
  {
    id: 39,
    lessonId: 4,
    question: "Apa arti dari 'What time is it?'",
    options: [
      "Jam berapa sekarang?",
      "Hari apa sekarang?",
      "Tanggal berapa sekarang?",
      "Di mana jamnya?",
    ],
    correctAnswer: "Jam berapa sekarang?",
  },
  {
    id: 40,
    lessonId: 4,
    question: "Apa arti dari 'I don't understand'?",
    options: [
      "Saya tidak tahu",
      "Saya tidak mengerti",
      "Saya tidak mau",
      "Saya tidak bisa",
    ],
    correctAnswer: "Saya tidak mengerti",
  },
];

export const questions: Question[] = [
  ...lesson1Questions,
  ...lesson2Questions,
  ...lesson3Questions,
  ...lesson4Questions,
];
