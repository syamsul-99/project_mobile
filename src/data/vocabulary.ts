import type { AudioSource } from "expo-audio";

export type VocabularyLanguage = "ja" | "en";

export interface VocabularyItem {
  id: string;
  language: VocabularyLanguage;
  word: string;
  reading: string; // Romaji untuk Jepang, cara baca singkat untuk Inggris
  indonesian: string;
  category: string;
  /**
   * Isi dengan file audio milikmu nanti, contoh:
   * audio: require("../../assets/audio/jp/konnichiwa.mp3")
   * atau URL remote: audio: "https://..."
   */
  audio?: AudioSource | null;
  translationAudio?: AudioSource | null;
}

export const JAPANESE_VOCABULARY: VocabularyItem[] = [
  { id: "ja-1", language: "ja", word: "こんにちは", reading: "Konnichiwa", indonesian: "Halo / Selamat siang", category: "Sapaan", audio: require("../bahasa jepang sound/konnichiwa.mp3"), translationAudio: require("../translate jepang ke indo/Selamat siang.mp3") },
  { id: "ja-2", language: "ja", word: "ありがとう", reading: "Arigatou", indonesian: "Terima kasih", category: "Sapaan", audio: require("../bahasa jepang sound/arigatou.mp3"), translationAudio: require("../translate jepang ke indo/Terima kasih.mp3") },
  { id: "ja-3", language: "ja", word: "すみません", reading: "Sumimasen", indonesian: "Permisi / Maaf", category: "Sapaan", audio: require("../bahasa jepang sound/sumimasen.mp3"), translationAudio: require("../translate jepang ke indo/Permisi.mp3") },
  { id: "ja-4", language: "ja", word: "おはよう", reading: "Ohayou", indonesian: "Selamat pagi", category: "Sapaan", audio: require("../bahasa jepang sound/ohayou.mp3"), translationAudio: require("../translate jepang ke indo/Selamat pagi.mp3") },
  { id: "ja-5", language: "ja", word: "こんばんは", reading: "Konbanwa", indonesian: "Selamat malam", category: "Sapaan", audio: require("../bahasa jepang sound/konbanwa.mp3"), translationAudio: require("../translate jepang ke indo/Selamat malam.mp3") },
  { id: "ja-6", language: "ja", word: "さようなら", reading: "Sayounara", indonesian: "Selamat tinggal", category: "Sapaan", audio: require("../bahasa jepang sound/sayounara.mp3"), translationAudio: require("../translate jepang ke indo/Selamat tinggal.mp3") },
  { id: "ja-7", language: "ja", word: "はい", reading: "Hai", indonesian: "Ya", category: "Dasar", audio: require("../bahasa jepang sound/hai.mp3"), translationAudio: require("../translate jepang ke indo/Ya.mp3") },
  { id: "ja-8", language: "ja", word: "いいえ", reading: "Iie", indonesian: "Tidak", category: "Dasar", audio: require("../bahasa jepang sound/iie.mp3"), translationAudio: require("../translate jepang ke indo/Tidak.mp3") },
  { id: "ja-9", language: "ja", word: "水", reading: "Mizu", indonesian: "Air", category: "Benda", audio: require("../bahasa jepang sound/mizu.mp3"), translationAudio: require("../translate jepang ke indo/Air.mp3") },
  { id: "ja-10", language: "ja", word: "ご飯", reading: "Gohan", indonesian: "Nasi / Makanan", category: "Makanan", audio: require("../bahasa jepang sound/gohan.mp3"), translationAudio: require("../translate jepang ke indo/Makanan.mp3") },
  { id: "ja-11", language: "ja", word: "本", reading: "Hon", indonesian: "Buku", category: "Benda", audio: require("../bahasa jepang sound/hon.mp3"), translationAudio: require("../translate jepang ke indo/Buku.mp3") },
  { id: "ja-12", language: "ja", word: "学校", reading: "Gakkou", indonesian: "Sekolah", category: "Tempat", audio: require("../bahasa jepang sound/gakkou.mp3"), translationAudio: require("../translate jepang ke indo/Sekolah.mp3") },
  { id: "ja-13", language: "ja", word: "友達", reading: "Tomodachi", indonesian: "Teman", category: "Orang", audio: require("../bahasa jepang sound/tomodachi.mp3"), translationAudio: require("../translate jepang ke indo/Teman.mp3") },
  { id: "ja-14", language: "ja", word: "家族", reading: "Kazoku", indonesian: "Keluarga", category: "Orang", audio: require("../bahasa jepang sound/kazoku.mp3"), translationAudio: require("../translate jepang ke indo/Keluarga.mp3") },
  { id: "ja-15", language: "ja", word: "食べる", reading: "Taberu", indonesian: "Makan", category: "Kata Kerja", audio: require("../bahasa jepang sound/taberu.mp3"), translationAudio: require("../translate jepang ke indo/Makan.mp3") },
  { id: "ja-16", language: "ja", word: "飲む", reading: "Nomu", indonesian: "Minum", category: "Kata Kerja", audio: require("../bahasa jepang sound/nomu.mp3"), translationAudio: require("../translate jepang ke indo/Minum.mp3") },
  { id: "ja-17", language: "ja", word: "行く", reading: "Iku", indonesian: "Pergi", category: "Kata Kerja", audio: require("../bahasa jepang sound/iku.mp3"), translationAudio: require("../translate jepang ke indo/Pergi.mp3") },
  { id: "ja-18", language: "ja", word: "見る", reading: "Miru", indonesian: "Melihat", category: "Kata Kerja", audio: require("../bahasa jepang sound/miru.mp3"), translationAudio: require("../translate jepang ke indo/Melihat.mp3") },
  { id: "ja-19", language: "ja", word: "好き", reading: "Suki", indonesian: "Suka", category: "Kata Sifat", audio: require("../bahasa jepang sound/suki.mp3"), translationAudio: require("../translate jepang ke indo/Suka.mp3") },
  { id: "ja-20", language: "ja", word: "美しい", reading: "Utsukushii", indonesian: "Indah / Cantik", category: "Kata Sifat", audio: require("../bahasa jepang sound/utsukushii.mp3"), translationAudio: require("../translate jepang ke indo/Cantik.mp3") },
];

export const ENGLISH_VOCABULARY: VocabularyItem[] = [
  { id: "en-1", language: "en", word: "Hello", reading: "/həˈloʊ/", indonesian: "Halo", category: "Sapaan", audio: require("../inggris sound/Hello.mp3"), translationAudio: require("../inggris ke indo/Halo.mp3") },
  { id: "en-2", language: "en", word: "Thank you", reading: "/ˈθæŋk juː/", indonesian: "Terima kasih", category: "Sapaan", audio: require("../inggris sound/Thank you.mp3"), translationAudio: require("../inggris ke indo/Terima kasih.mp3") },
  { id: "en-3", language: "en", word: "Sorry", reading: "/ˈsɒri/", indonesian: "Maaf", category: "Sapaan", audio: require("../inggris sound/Sorry.mp3"), translationAudio: require("../inggris ke indo/Maaf.mp3") },
  { id: "en-4", language: "en", word: "Good morning", reading: "/ɡʊd ˈmɔːrnɪŋ/", indonesian: "Selamat pagi", category: "Sapaan", audio: require("../inggris sound/Good morning.mp3"), translationAudio: require("../inggris ke indo/Selamat pagi.mp3") },
  { id: "en-5", language: "en", word: "Good night", reading: "/ɡʊd naɪt/", indonesian: "Selamat malam", category: "Sapaan", audio: require("../inggris sound/Good night.mp3"), translationAudio: require("../inggris ke indo/Selamat malam.mp3") },
  { id: "en-6", language: "en", word: "Goodbye", reading: "/ˌɡʊdˈbaɪ/", indonesian: "Selamat tinggal", category: "Sapaan", audio: require("../inggris sound/Goodbye.mp3"), translationAudio: require("../inggris ke indo/Selamat tinggal.mp3") },
  { id: "en-7", language: "en", word: "Please", reading: "/pliːz/", indonesian: "Tolong / Silakan", category: "Dasar", audio: require("../inggris sound/Please.mp3"), translationAudio: require("../inggris ke indo/Tolong.mp3") },
  { id: "en-8", language: "en", word: "Friend", reading: "/frend/", indonesian: "Teman", category: "Orang", audio: require("../inggris sound/Friend.mp3"), translationAudio: require("../inggris ke indo/Teman.mp3") },
  { id: "en-9", language: "en", word: "Family", reading: "/ˈfæməli/", indonesian: "Keluarga", category: "Orang", audio: require("../inggris sound/Family.mp3"), translationAudio: require("../inggris ke indo/Keluarga.mp3") },
  { id: "en-10", language: "en", word: "Water", reading: "/ˈwɔːtər/", indonesian: "Air", category: "Benda", audio: require("../inggris sound/Water.mp3"), translationAudio: require("../inggris ke indo/Air.mp3") },
  { id: "en-11", language: "en", word: "Food", reading: "/fuːd/", indonesian: "Makanan", category: "Makanan", audio: require("../inggris sound/Food.mp3"), translationAudio: require("../inggris ke indo/Makanan.mp3") },
  { id: "en-12", language: "en", word: "Book", reading: "/bʊk/", indonesian: "Buku", category: "Benda", audio: require("../inggris sound/Book.mp3"), translationAudio: require("../inggris ke indo/Buku.mp3") },
  { id: "en-13", language: "en", word: "School", reading: "/skuːl/", indonesian: "Sekolah", category: "Tempat", audio: require("../inggris sound/School.mp3"), translationAudio: require("../inggris ke indo/Sekolah.mp3") },
  { id: "en-14", language: "en", word: "House", reading: "/haʊs/", indonesian: "Rumah", category: "Tempat", audio: require("../inggris sound/House.mp3"), translationAudio: require("../inggris ke indo/Rumah.mp3") },
  { id: "en-15", language: "en", word: "Learn", reading: "/lɜːrn/", indonesian: "Belajar", category: "Kata Kerja", audio: require("../inggris sound/Learn.mp3"), translationAudio: require("../inggris ke indo/Belajar.mp3") },
  { id: "en-16", language: "en", word: "Speak", reading: "/spiːk/", indonesian: "Berbicara", category: "Kata Kerja", audio: require("../inggris sound/Speak.mp3"), translationAudio: require("../inggris ke indo/Berbicara.mp3") },
  { id: "en-17", language: "en", word: "Listen", reading: "/ˈlɪsən/", indonesian: "Mendengarkan", category: "Kata Kerja", audio: require("../inggris sound/Listen.mp3"), translationAudio: require("../inggris ke indo/Mendengarkan.mp3") },
  { id: "en-18", language: "en", word: "Write", reading: "/raɪt/", indonesian: "Menulis", category: "Kata Kerja", audio: require("../inggris sound/Write.mp3"), translationAudio: require("../inggris ke indo/Menulis.mp3") },
  { id: "en-19", language: "en", word: "Happy", reading: "/ˈhæpi/", indonesian: "Senang / Bahagia", category: "Kata Sifat", audio: require("../inggris sound/Happy.mp3"), translationAudio: require("../inggris ke indo/Senang.mp3") },
  { id: "en-20", language: "en", word: "Beautiful", reading: "/ˈbjuːtɪfəl/", indonesian: "Indah / Cantik", category: "Kata Sifat", audio: require("../inggris sound/Beautiful.mp3"), translationAudio: require("../inggris ke indo/Cantik.mp3") },
];
