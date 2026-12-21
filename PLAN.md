# PLAN — Peta Struktur Kode

Dokumen ini menjelaskan struktur project supaya orang lain (atau AI) bisa langsung paham
tanpa membaca semua file. Baca bagian **Ringkasan**, **Peta Direktori**, lalu **Alur Fitur**
sesuai bagian yang mau diubah.

## Ringkasan

- Aplikasi belajar bahasa Inggris berbasis **Expo SDK 58 (React Native 0.88, React 19.3) + expo-router + TypeScript (strict)**.
- Backend: **Supabase** (Auth, Postgres + RLS, Storage, Edge Functions/Deno).
- Entry point: `package.json` → `expo-router/entry`.
- Root route ada di **`src/app/`** (expo-router memprioritaskan `src/app` dibanding `app` di root).
- Path alias `@/*` → `src/*` ada di `tsconfig.json`, tapi kode yang ada memakai import relatif (`../context/...`).
- Bahasa UI dan komentar: Indonesia.

## Peta Direktori

```
my-app/
├─ src/
│  ├─ app/                     # ROUTE (expo-router, file-based)
│  │  ├─ _layout.tsx           # Root layout: ThemeProvider + AuthProvider + Stack + route guard
│  │  ├─ auth.tsx              # /auth          Login / daftar (1 layar, 2 mode)
│  │  ├─ index.tsx             # /              Home: grid menu fitur + info user + logout
│  │  ├─ quiz/
│  │  │  ├─ index.tsx          # /quiz          Daftar pelajaran + progres per akun
│  │  │  └─ lesson/[id].tsx    # /quiz/lesson/:id  Soal kuis, hitung skor, simpan progres
│  │  ├─ translate/index.tsx   # /translate     Kamus EN <-> ID
│  │  ├─ camera/index.tsx      # /camera        Foto/galeri -> OCR + terjemah (Edge Function)
│  │  ├─ chatbot/index.tsx     # /chatbot       Chat tutor AI + audio (Edge Function)
│  │  ├─ notifications/
│  │  │  ├─ index.tsx          # /notifications       Notifikasi lokal (instan, tertunda, harian)
│  │  │  └─ push.tsx           # /notifications/push  Ambil & salin push token
│  │  └─ dummy.tsx + dummy/    # /dummy, /dummy/{location,document,camera,sensor}
│  │                           #               Halaman belajar modul 5, di luar alur demo
│  ├─ components/              # Header, LessonCard, ProgressBar, Loading
│  ├─ constants/
│  │  ├─ theme.ts              # ThemeColors, lightColors, darkColors
│  │  └─ styles.ts             # createStyles(colors) -> StyleSheet global
│  ├─ context/
│  │  ├─ AuthContext.tsx       # session Supabase + isLoading, hook useAuth()
│  │  └─ ThemeContext.tsx      # isDark, colors, toggleTheme, hook useTheme(), useStyles()
│  ├─ data/
│  │  ├─ lessons.ts            # 4 pelajaran (Lesson[])
│  │  └─ questions.ts          # 40 soal (10 per pelajaran)
│  ├─ lib/supabase.ts          # createClient Supabase (pakai ExpoSecureStoreAdapter)
│  ├─ services/
│  │  ├─ storage.ts            # Adapter SecureStore/localStorage + progressKey()
│  │  ├─ dictionaryService.ts  # translateAsync() via API publik
│  │  └─ notificationService.ts # Handler, channel Android, jadwal, push token
│  ├─ types/index.ts           # interface Lesson, Question
│  └─ utils/delay.ts           # helper delay
├─ supabase/
│  ├─ schema.sql               # Tabel chat_history, user_progress, RLS, bucket chat-audio
│  ├─ functions/
│  │  ├─ bright-function/      # Deno: OpenRouter (teks) + Fish Audio (TTS) -> { reply, audio }
│  │  └─ ocr-translate/        # Deno: OpenRouter vision -> { translatedText }
│  └─ .temp/                   # diabaikan git
├─ assets/                     # ikon, splash, gambar template
├─ app.json                    # konfigurasi Expo, package com.umm.myapp, googleServicesFile, EAS projectId, plugins
├─ eas.json                    # profil EAS Build (development APK, preview, production)
├─ google-services.json        # konfigurasi Firebase client Android (com.umm.myapp)
├─ package.json                # dependency (termasuk expo-dev-client, expo-notifications) + script
├─ tsconfig.json               # strict, paths @/* -> src/*
├─ DEMO_MODUL.md               # panduan demo modul (token persisten, SecureStore, loading)
├─ README.md                   # cara pakai + penjelasan kode per fitur
└─ .env                        # EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY
```

## Alur Utama

### 1. Startup & Auth

`src/app/_layout.tsx` membungkus app dengan `ThemeProvider` → `AuthProvider` → `ThemedStack`.

- `AuthProvider` (`src/context/AuthContext.tsx`) memanggil `supabase.auth.getSession()`
  lalu mendengarkan `onAuthStateChange` untuk update `session`.
- Route guard di `_layout.tsx`:
  - belum login dan bukan di `/auth` → `router.replace("/auth")`
  - sudah login tapi di `/auth` → `router.replace("/")`
- `_layout.tsx` mendaftarkan semua `<Stack.Screen>` dan tombol toggle tema di header kanan.
- Login/daftar di `auth.tsx` memakai `supabase.auth.signInWithPassword` / `signUp`.
  `username` disimpan di `user_metadata`. Setelah signUp langsung `signOut()` (mode login manual).

### 2. Tema

- `ThemeContext.tsx`: `isDark = (override ?? useColorScheme()) === "dark"`, warna dari
  `constants/theme.ts` (`lightColors` / `darkColors`).
- Semua layar memakai `const { colors } = useTheme()` dan inline style (tidak memakai `useStyles`
  di layar baru). Komponen lama memakai `useStyles()`.
- Kunci warna yang tersedia: lihat interface `ThemeColors` di `src/constants/theme.ts`
  (`background`, `surface`, `text`, `textSecondary`, `textMuted`, `border`, `primary`,
  `primaryText`, `progressTrack`, `wrong`, `wrongBg`, `correct`, `badgeIntermediateText`, `iconBg`, dll).

### 3. Kuis & Progres

- `data/lessons.ts` (daftar pelajaran) dan `data/questions.ts` (soal).
- Progres disimpan **lokal per akun** lewat AsyncStorage dengan key
  `progressKey(userId, lessonId)` = `@score_<userId>_lesson_<lessonId>` (di `services/storage.ts`).
- `quiz/index.tsx` membaca semua key berprefix `@score_<userId>_lesson_` lalu menampilkan skor.
- `quiz/lesson/[id].tsx` menyimpan `correctCount` saat kuis selesai.

### 4. Kamus Terjemahan

- `translate/index.tsx` → `services/dictionaryService.ts` (`translateAsync(text, source, target)`).
- State: `sourceLang`, `targetLang`, `inputText`, `resultText`, `isLoading`, `errorMsg`.

### 5. Scan & Translate (Kamera)

- `camera/index.tsx`:
  - `expo-camera` (`CameraView`, `useCameraPermissions`), `expo-document-picker` untuk galeri,
    `expo-clipboard` untuk salin hasil.
  - `expo-file-system/legacy` (`readAsStringAsync`, `EncodingType.Base64`) untuk baca gambar native;
    di web pakai `FileReader`.
  - Mengirim `{ imageBase64: "data:<mime>;base64,<...>", targetLang }` ke
    `supabase.functions.invoke("ocr-translate", ...)`.
  - Respons sukses: `{ translatedText }`.

### 6. Chatbot Tutor AI

- `chatbot/index.tsx`:
  - Memuat riwayat dari tabel `chat_history` (filter `user_id`, urut `created_at`).
  - Kirim `messages` ke `supabase.functions.invoke("bright-function", ...)`.
  - Respons: `{ reply, audio }` (`audio` = URL publik mp3 dari bucket `chat-audio`, bisa null).
  - Simpan pesan user + assistant ke `chat_history`.
  - Audio: `expo-audio` (`createAudioPlayer`) di native, HTML5 `Audio` di web.
  - State: `messages` (`{ id, role: "user" | "assistant", content, audioUri }`), `input`,
    `isLoading`, `isLoadingHistory`, `playerRef`, `flatListRef`.

### 7. Halaman Dummy (belajar Modul 5)

- `src/app/dummy.tsx`: penjelasan dasar React Native (View/Text, useState, map, style array)
  + link ke sub-halaman.
- `dummy/location.tsx`: `expo-location` (izin + `getCurrentPositionAsync`).
- `dummy/document.tsx`: `expo-document-picker` (cancel handling, metadata asset).
- `dummy/camera.tsx`: `CameraView` + ganti `facing` depan/belakang + `takePictureAsync`.
- `dummy/sensor.tsx`: `expo-sensors` Accelerometer, subscribe/unsubscribe di `useEffect`.
- Tidak ada menu dari alur utama yang mengarah ke sini; buka lewat URL `/dummy`.

### 8. Notifikasi (lokal & push token)

- `src/services/notificationService.ts`:
  - `Notifications.setNotificationHandler` → tampilkan banner/list/suara saat app foreground.
  - `setupAndroidChannel()` membuat channel `study-reminder` (importance HIGH).
  - `kirimNotifikasiInstan()` → `trigger: null`, data `{ type: "study_reminder", screen: "/quiz" }`.
  - `jadwalkanNotifikasiTertunda(detik)` → `TIME_INTERVAL`, data `{ type: "scheduled_reminder", screen: "/notifications" }`.
  - `scheduleDailyLunchReminder()` → `DAILY` jam 12:00, data `{ promoCode: "BELAJAR99", screen: "/quiz" }`.
  - `batalkanNotifikasi(id)`, `hapusSemuaNotifikasi()`.
  - `registerForPushNotificationsAsync()` → tolak Expo Go Android (`storeClient`) dengan alert jelas, cek device fisik, minta izin, `getExpoPushTokenAsync({ projectId })` dari `extra.eas.projectId`.
- `src/app/notifications/index.tsx`: tombol untuk semua aksi di atas + navigasi ke `/notifications/push`.
- `src/app/notifications/push.tsx`: tampilkan box token, salin push token (`expo-clipboard`), dan petunjuk uji payload ke `https://expo.dev/notifications`.
- `src/app/_layout.tsx`:
  - Listener `addNotificationReceivedListener` (log) dan `addNotificationResponseReceivedListener` (routing).
  - `routeFromNotificationData(data)`: prioritas `data.screen` (string diawali `/`), lalu
    `type === "study_reminder"` → `/quiz`, `type === "scheduled_reminder"` → `/notifications`,
    `orderId` → `/chatbot`, selain itu `/`.
  - Cold start: `getLastNotificationResponseAsync()` sekali setelah `isLoading` selesai dan `session` ada.
  - Listener & cold start dilewati di web (`Platform.OS === "web"`).
- Menu home: `{ id: 6, title: "Notifikasi", icon: "notifications", route: "/notifications" }`.

## Backend Supabase

### Tabel (`supabase/schema.sql`, idempotent — jalankan di SQL Editor)

| Tabel | Kolom penting | RLS |
| --- | --- | --- |
| `chat_history` | `id`, `user_id`, `role` ('user'/'assistant'), `content`, `audio_url`, `created_at` | user hanya baca/insert miliknya (`auth.uid() = user_id`) |
| `user_progress` | `id`, `user_id`, `lesson_id`, `score`, `created_at` | user hanya baca/insert miliknya |

- Grant `select, insert` ke role `authenticated` untuk kedua tabel.
- Bucket Storage publik `chat-audio` (untuk hasil TTS).

### Edge Functions

- `supabase/functions/bright-function/index.ts`:
  - Input: `{ messages: [{ role, content }] }`.
  - OpenRouter (`model: "openrouter/free"`) dengan system prompt tutor tsundere → `aiReply`.
  - Fish Audio TTS (`https://api.fish.audio/v1/tts`) → upload mp3 ke `chat-audio` → `audioUrl`.
  - Output: `{ reply, audio }`.
- `supabase/functions/ocr-translate/index.ts`:
  - Input: `{ imageBase64, targetLang }`.
  - OpenRouter vision (`openrouter/free`) membaca gambar dan menerjemahkan.
  - Output: `{ translatedText }` atau `{ error }` status 400.

Secret yang dibutuhkan (set via `supabase secrets set ...`):
`OPENROUTER_API_KEY`, `FISH_AUDIO_API_KEY`, opsional `FISH_AUDIO_MODEL_ID`.
`SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` sudah tersedia otomatis di Edge Function.

Deploy:

```bash
npx supabase functions deploy bright-function
npx supabase functions deploy ocr-translate
```

## Konvensi Saat Mengubah Kode

1. Tambah layar baru = file di `src/app/...`; daftarkan `<Stack.Screen name="..." options={{ title }} />`
   di `_layout.tsx` kalau perlu judul/opsi khusus.
2. Menu home ada di array `menus` di `src/app/index.tsx`:
   `{ id, title, icon, route }` — `route: null` menampilkan alert "segera hadir".
   Icon memakai nama Ionicons.
3. Selalu ambil warna dari `useTheme().colors`, jangan hardcode warna latar/teks.
4. Import relatif dari dalam `src/app/<fitur>/` ke `src/...` = `../../...`.
5. Panggilan backend rahasia lewat Edge Function (`supabase.functions.invoke`), jangan taruh API key
   di aplikasi. Variabel `EXPO_PUBLIC_*` hanya untuk URL + anon key Supabase.
6. Tipe strict: hindari `any` baru; `npx tsc --noEmit` harus bersih sebelum commit.
7. `expo-file-system` v58: API lama (`readAsStringAsync`) harus diimpor dari
   `expo-file-system/legacy`, bukan paket utama.
8. Kode notifikasi harus aman di web: bungkus listener dengan cek `Platform.OS === "web"`.

## Perintah

```bash
npm install
npx expo start -c            # -c wajib setelah ubah .env (Expo Go)
npx expo start --dev-client -c # untuk Development Build APK (uji push token)
npx tsc --noEmit             # cek tipe
```

## Batasan / Catatan

- `expo-secure-store` dan native module lain butuh dev build/APK; Expo Go terbatas.
- Progres kuis hanya tersimpan lokal di device (belum sinkron ke `user_progress`).
- Fitur Listening dan Grammarly belum ada (`route: null`).
- Push notification (remote) tidak didukung di Expo Go SDK 53+; notifikasi lokal tetap jalan.
  Ambil push token & uji FCM v1 butuh perangkat fisik + Development Build (`expo-dev-client` + `google-services.json` + FCM V1 Service Account Key di EAS Credentials).
- Notifikasi hanya aktif di Android/iOS; di web listener dilewati.
- Halaman `vocabulary/` sudah dihapus dan tidak ada di route saat ini.
