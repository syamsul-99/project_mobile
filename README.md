# Aplikasi Belajar Bahasa (Inggris & Jepang) 📱

Aplikasi mobile pembelajaran bahasa berbasis **React Native (Expo SDK 57)** dan **Expo Router** yang membantu pengguna belajar **Bahasa Inggris**, **Bahasa Jepang**, dan **Bahasa Indonesia** melalui berbagai fitur interaktif seperti quiz, kamus/terjemahan AI, scan teks dengan kamera, tutor AI (chatbot), kosakata dengan audio, breakdown lirik lagu, serta pengingat belajar harian.

## ✨ Fitur Utama

1. **Autentikasi & Route Guard (`/auth`)**
   - Registrasi dan login pengguna menggunakan **Supabase Auth**.
   - Penyimpanan sesi aman dengan `expo-secure-store`.
   - Proteksi rute otomatis: pengguna yang belum login diarahkan ke halaman login/register.

2. **Profil Pengguna (`/profile`)**
   - Menampilkan dan mengedit nama lengkap, tanggal lahir, serta foto profil (avatar) menggunakan `expo-document-picker`.
   - Profil lokal disimpan secara persisten di perangkat.

3. **Quiz Interaktif (`/quiz`)**
   - Pilihan dua bahasa:
     - **Quiz Bahasa Inggris (`/quiz/en`)**: Sapaan, angka, warna, keluarga & percakapan (4 pelajaran • 40 soal).
     - **Quiz Bahasa Jepang (`/quiz/ja`)**: Aisatsu, suuji, iro, kazoku & kaiwa (4 pelajaran • 40 soal).
   - Halaman detail pelajaran dan soal pilihan ganda (`/quiz/lesson/[id]`).

4. **Translate / Kamus AI (`/translate`)**
   - Terjemahan antar bahasa: **Jepang 🇯🇵**, **Inggris 🇬🇧**, dan **Indonesia 🇮🇩**.
   - Fitur tukar bahasa (swap) dan dukungan **romaji** untuk hasil terjemahan Bahasa Jepang.
   - Menggunakan API **OpenRouter**.

5. **Camera / Scan & Translate (`/camera`)**
   - Ambil foto teks menggunakan kamera (`expo-camera`) dengan kompresi gambar.
   - Ekstraksi teks (OCR) dan terjemahan otomatis melalui **Supabase Edge Function (`ocr-translate`)**.
   - Tombol salin hasil terjemahan ke clipboard (`expo-clipboard`).

6. **Tutor AI / Chatbot (`/chatbot`)**
   - Latihan percakapan bahasa secara interaktif bersama Tutor AI.
   - Riwayat percakapan tersimpan dan dimuat dari tabel `chat_history` di Supabase.
   - Mendukung pemutaran audio balasan (jika tersedia).

7. **Vocabulary dengan Audio (`/vocabulary`)**
   - Daftar kosakata **Bahasa Jepang** dan **Bahasa Inggris** lengkap dengan terjemahan Bahasa Indonesia.
   - Pemutaran audio pengucapan asli untuk setiap kata dan artinya menggunakan `expo-audio`.

8. **Music Clip Breakdown (`/music`)**
   - Belajar bahasa dari potongan lirik lagu (Bahasa Jepang & Inggris).
   - Ketuk tiap kata pada lirik untuk melihat arti, cara baca, dan catatan pembelajaran.
   - Dukungan pemutaran audio klip musik dengan `expo-audio`.

9. **Notifikasi & Pengingat Harian (`/notifications`, `/notifications/push`)**
   - Jadwal pengingat belajar harian yang dapat disesuaikan jam dan pesannya (`expo-notifications`).
   - Preset waktu cepat (`07:00`, `12:00`, `19:00`, `21:00`).
   - Halaman manajemen Push Token.
   - Deep-linking saat notifikasi diketuk langsung menuju fitur terkait (Quiz, Chatbot, Notifikasi).

10. **Tema Gelap & Terang (Dark / Light Mode)**
    - Tombol ganti tema di header aplikasi yang berlaku di seluruh layar.

## 🛠️ Teknologi yang Digunakan

- **Framework**: [Expo](https://expo.dev) SDK `~57.0.34` & React Native `0.86.3`
- **Routing**: [Expo Router](https://docs.expo.dev/router/introduction) `~57.0.32` (typed routes)
- **Bahasa**: TypeScript `~6.0.3` & React `19.2.3`
- **Backend & Auth**: [Supabase](https://supabase.com) (`@supabase/supabase-js`)
- **AI Translation**: [OpenRouter API](https://openrouter.ai)
- **Audio & Media**: `expo-audio`, `expo-camera`, `expo-document-picker`
- **Notifikasi**: `expo-notifications`, `expo-device`
- **Penyimpanan Aman**: `expo-secure-store`, `expo-file-system`
- **UI & Ikon**: `@expo/vector-icons` (Ionicons), `react-native-reanimated`, `react-native-gesture-handler`

## 📁 Struktur Proyek

```text
src/
├── app/
│   ├── _layout.tsx            # Konfigurasi Stack, Theme, Auth Guard & Notification Listener
│   ├── index.tsx              # Halaman utama (menu grid & info user)
│   ├── auth.tsx               # Login & Register
│   ├── camera/index.tsx       # Scan & Translate teks via kamera
│   ├── chatbot/index.tsx      # Tutor AI (Chatbot) + riwayat chat
│   ├── music/index.tsx        # Music Clip Breakdown
│   ├── notifications/
│   │   ├── index.tsx          # Pengingat belajar harian
│   │   └── push.tsx           # Push notification token
│   ├── profile/index.tsx      # Profil pengguna & avatar
│   ├── quiz/
│   │   ├── index.tsx          # Pilih bahasa quiz
│   │   ├── en.tsx             # Daftar pelajaran quiz Bahasa Inggris
│   │   ├── ja.tsx             # Daftar pelajaran quiz Bahasa Jepang
│   │   └── lesson/[id].tsx    # Halaman soal quiz
│   ├── translate/index.tsx    # Kamus & terjemahan AI (JA / EN / ID)
│   └── vocabulary/index.tsx   # Daftar kosakata dengan audio
├── components/                # Komponen UI reusable (Header, LessonCard, ProgressBar, QuizLessonList, dll.)
├── constants/                 # Konfigurasi tema & style
├── context/                   # AuthContext & ThemeContext
├── data/                      # Data statis (lessons, questions, vocabulary, musicClips)
├── lib/
│   └── supabase.ts            # Inisialisasi Supabase client
├── services/                  # Layanan dictionaryService, notificationService, profileService, storage
├── types/                     # Definisi tipe TypeScript
├── utils/                     # Fungsi utilitas
├── bahasa jepang sound/       # Aset audio kosakata Bahasa Jepang (.mp3)
├── inggris sound/             # Aset audio kosakata Bahasa Inggris (.mp3)
├── inggris ke indo/           # Aset audio terjemahan Inggris ke Indonesia (.mp3)
└── translate jepang ke indo/  # Aset audio terjemahan Jepang ke Indonesia (.mp3)
```

## 🚀 Cara Menjalankan Proyek

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Konfigurasi Environment Variables**
   Buat atau sesuaikan file `.env` di root proyek dengan variabel berikut:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   EXPO_PUBLIC_OPENROUTER_API_KEY=your_openrouter_api_key
   EXPO_PUBLIC_OPENROUTER_MODEL=openrouter/free
   ```
   > **Catatan:** Jangan pernah membagikan atau mem-push API key pribadi ke repository publik.

3. **Jalankan aplikasi**
   ```bash
   npx expo start
   ```
   Atau gunakan script yang tersedia:
   - `npm run android` — jalankan build Android (`expo run:android`)
   - `npm run ios` — jalankan build iOS (`expo run:ios`)
   - `npm run web` — jalankan versi web (`expo start --web`)
   - `npm run lint` — jalankan linter (`expo lint`)

4. **Catatan Build & Fitur Native**
   Beberapa fitur native (seperti kamera, notifikasi push Android dengan `google-services.json`, dan audio) bekerja optimal pada **Development Build** (`eas build --profile development`) dibandingkan Expo Go.

## 🤝 Kolaborasi & Branch

Repository kolaborasi: [`syamsul-99/project_mobile`](https://github.com/syamsul-99/project_mobile)

Perubahan final dikembangkan dan dikirimkan pada branch `final-update`.
