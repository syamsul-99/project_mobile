# My App — Belajar Bahasa Inggris

Aplikasi mobile (Expo SDK 58 / React Native 0.88) untuk latihan bahasa Inggris: login akun, kuis per pelajaran, kamus terjemahan, scan & terjemah teks dari foto, chatbot tutor AI bersuara, dan notifikasi pengingat belajar. Progres kuis disimpan per akun menggunakan Supabase Auth + AsyncStorage.

> Peta struktur kode lengkap untuk dibaca orang lain / AI ada di [`PLAN.md`](./PLAN.md).

## Fitur

- Login & daftar akun (Supabase Auth)
- Route guard: halaman lain hanya bisa diakses setelah login
- Daftar pelajaran + progres per akun
- Kuis pilihan ganda dengan skor 0–100
- Kamus terjemahan EN ↔ ID
- Scan & translate: foto dari kamera/galeri → OCR + terjemah (Supabase Edge Function)
- Chatbot Tutor AI + balasan suara (OpenRouter + Fish Audio via Edge Function)
- Notifikasi lokal: instan, terjadwal 5 detik, alarm harian 12:00, batalkan/hapus semua
- Push token: daftar, tampilkan, salin (`expo-notifications`, perangkat fisik)
- Tap notifikasi → routing otomatis ke layar terkait (`data.screen`)
- Halaman dummy Modul 5: location, document picker, camera, accelerometer
- Tema terang/gelap

## Struktur yang ditambahkan

| File | Keterangan |
| --- | --- |
| `src/app/auth.tsx` | Layar login & daftar (email, username, password) |
| `src/app/index.tsx` | Home: grid menu fitur, info user, logout |
| `src/app/quiz/index.tsx` | Daftar pelajaran + progres akun |
| `src/app/quiz/lesson/[id].tsx` | Soal kuis dan penyimpanan skor |
| `src/app/translate/index.tsx` | Layar kamus terjemahan |
| `src/app/camera/index.tsx` | Scan teks: kamera/galeri → OCR + terjemah |
| `src/app/chatbot/index.tsx` | Chatbot tutor AI + pemutar audio |
| `src/app/notifications/index.tsx` | Notifikasi lokal: instan, tertunda, harian, batalkan/hapus |
| `src/app/notifications/push.tsx` | Daftar, tampilkan, & salin Expo push token + petunjuk uji |
| `src/services/notificationService.ts` | Handler, channel Android, jadwal, push token |
| `app.json` | Konfigurasi Expo, package `com.umm.myapp`, `googleServicesFile`, EAS `projectId` |
| `eas.json` | Konfigurasi profil EAS Build (`development` APK, `preview`, `production`) |
| `google-services.json` | Konfigurasi Firebase client Android (`com.umm.myapp`) |
| `src/app/dummy.tsx` | Halaman belajar dasar React Native + menu dummy |
| `src/app/dummy/*.tsx` | Demo location, document picker, camera, sensor |
| `supabase/schema.sql` | Tabel `chat_history`, `user_progress`, RLS, bucket `chat-audio` |
| `supabase/functions/bright-function/index.ts` | Edge Function chat AI + TTS |
| `supabase/functions/ocr-translate/index.ts` | Edge Function OCR + terjemah gambar |
| `PLAN.md` | Peta struktur kode dan alur fitur |
| `src/components/Header.tsx` | Header sapaan + streak |
| `src/components/LessonCard.tsx` | Kartu pelajaran |
| `src/components/ProgressBar.tsx` | Bar progres total |
| `src/components/Loading.tsx` | Indikator loading |
| `src/context/AuthContext.tsx` | Provider sesi Supabase |
| `src/context/ThemeContext.tsx` | Provider tema + `useStyles` |
| `src/constants/theme.ts` | Palet warna light/dark |
| `src/constants/styles.ts` | Style global (`createStyles`) |
| `src/data/lessons.ts` | Data 4 pelajaran |
| `src/data/questions.ts` | 40 soal (10 per pelajaran) |
| `src/lib/supabase.ts` | Supabase client |
| `src/services/storage.ts` | Adapter SecureStore/localStorage + kunci progres |
| `src/services/dictionaryService.ts` | Request ke API terjemahan |
| `src/types/index.ts` | Tipe `Lesson`, `Question`, dll. |
| `src/utils/delay.ts` | Helper delay |
| `.env` | URL + anon key Supabase |

File scaffold bawaan template (`animated-icon`, `app-tabs`, `themed-text`, `explore.tsx`, dll.) dihapus karena tidak dipakai.

## Dependency yang ditambahkan

```bash
npx expo install @expo/vector-icons @react-native-async-storage/async-storage @supabase/supabase-js expo-secure-store
npx expo install expo-camera expo-document-picker expo-file-system expo-clipboard expo-audio expo-location expo-sensors expo-notifications expo-dev-client
```

`expo-secure-store`, `expo-camera`, `expo-audio`, dan native module lain butuh dev build / APK baru — tidak cukup reload Expo Go.

Catatan notifikasi & Firebase (FCM v1):
- Plugin `expo-notifications` dan `googleServicesFile: "./google-services.json"` sudah terdaftar di `app.json` (`android.package`: `com.umm.myapp`, `extra.eas.projectId`: `48a67266-186b-495d-ac10-2fbf9e1f8c84`).
- Notifikasi lokal jalan di Android/iOS (di web listener dilewati).
- Push token (remote push) tidak didukung di Expo Go SDK 53+; butuh perangkat fisik + Development Build (`expo-dev-client`) serta **FCM V1 Service Account Key** yang diunggah ke **EAS Credentials** untuk `com.umm.myapp` (file Admin SDK JSON tidak disertakan di repo).
- Routing notifikasi diatur di `src/app/_layout.tsx` (`routeFromNotificationData`):
  `data.screen` → layar tujuan, lalu fallback `type === "study_reminder"` → `/quiz`,
  `type === "scheduled_reminder"` → `/notifications`, `orderId` → `/chatbot`, default `/`.

## Konfigurasi Supabase

`.env` di root project:

```env
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon-or-publishable-key>
```

Ambil dari dashboard Supabase: **Project Settings → API Keys**. Di project ini `mailer_autoconfirm` aktif, sehingga akun baru langsung bisa login tanpa verifikasi email.

### Tabel, Storage, dan Edge Functions

1. Jalankan `supabase/schema.sql` di **Supabase Dashboard → SQL Editor** (idempotent, aman diulang).
   File ini membuat tabel `chat_history` dan `user_progress` beserta RLS, grant untuk role
   `authenticated`, dan bucket publik `chat-audio`.
2. Set secret Edge Function:

```bash
npx supabase secrets set OPENROUTER_API_KEY=... FISH_AUDIO_API_KEY=... FISH_AUDIO_MODEL_ID=...
```

3. Deploy fungsi:

```bash
npx supabase functions deploy bright-function
npx supabase functions deploy ocr-translate
```

| Fungsi | Input | Output | Dipakai oleh |
| --- | --- | --- | --- |
| `ocr-translate` | `{ imageBase64, targetLang }` | `{ translatedText }` | `src/app/camera/index.tsx` |
| `bright-function` | `{ messages }` | `{ reply, audio }` | `src/app/chatbot/index.tsx` |

## Kode yang ditambahkan / diubah

### 1. Tipe data (`src/types/index.ts`)

Ditambahkan karena `lessons.ts`, `questions.ts`, dan komponen memakainya:

```ts
export interface Lesson {
  id: number;
  title: string;
  englishTitle: string;
  description: string;
  level: "beginner" | "intermediate" | "advanced";
  totalWords: number;
  completedWords: number;
  icon: string;
}

export interface Question {
  id: number;
  lessonId: number;
  question: string;
  options: string[];
  correctAnswer: string;
}
```

### 2. Supabase client (`src/lib/supabase.ts`)

Sebelumnya URL dan key di-hardcode. Sekarang dibaca dari `.env`:

```ts
import { createClient } from "@supabase/supabase-js";
import { ExpoSecureStoreAdapter } from "../services/storage";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

### 3. Storage lintas platform + kunci progres (`src/services/storage.ts`)

```ts
const WebStorageAdapter = {
  getItem: async (key: string) =>
    typeof window !== "undefined" ? localStorage.getItem(key) : null,
  setItem: async (key: string, value: string) => {
    if (typeof window !== "undefined") localStorage.setItem(key, value);
  },
  removeItem: async (key: string) => {
    if (typeof window !== "undefined") localStorage.removeItem(key);
  },
};

const NativeStorageAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

export const ExpoSecureStoreAdapter =
  Platform.OS === "web" ? WebStorageAdapter : NativeStorageAdapter;

// Kunci progres per akun, supaya akun berbeda tidak saling menimpa
export const progressKey = (userId: string, lessonId: number | string) =>
  `@score_${userId}_lesson_${lessonId}`;
```

### 4. Auth context (`src/context/AuthContext.tsx`)

Menyimpan sesi dan mendengarkan perubahan login/logout:

```tsx
useEffect(() => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    setSession(session);
    setIsLoading(false);
  });

  const { data: authListener } = supabase.auth.onAuthStateChange(
    (_event, session) => setSession(session),
  );

  return () => authListener.subscription.unsubscribe();
}, []);
```

### 5. Route guard (`src/app/_layout.tsx`)

Belum login → dilempar ke `/auth`; sudah login tapi masih di `/auth` → dilempar ke `/`:

```tsx
useEffect(() => {
  if (isLoading) return;
  const inAuthGroup = segments[0] === "auth";

  if (!session && !inAuthGroup) {
    router.replace("/auth");
  } else if (session && inAuthGroup) {
    router.replace("/");
  }
}, [session, isLoading, segments]);
```

### 6. Layar login & daftar (`src/app/auth.tsx`)

Satu layar dengan dua mode. Mode daftar menampilkan field **Username** tambahan:

```tsx
type Mode = "login" | "signup";
const [mode, setMode] = useState<Mode>("login");
```

Daftar akun — `username` disimpan ke `user_metadata`, lalu logout otomatis agar user login manual:

```tsx
const { error } = await supabase.auth.signUp({
  email: email.trim(),
  password,
  options: { data: { username: username.trim() } },
});

if (!error) {
  // Auto-confirm aktif: signUp langsung membuat sesi.
  // Logout lagi supaya user login manual.
  await supabase.auth.signOut();
  setMode("login");
  setPassword("");
  setUsername("");
  setPesan({ tipe: "sukses", teks: "Akun berhasil dibuat. Silakan login." });
}
```

Login:

```tsx
const { error } = await supabase.auth.signInWithPassword({
  email: email.trim(),
  password,
});

if (!error) router.replace("/");
```

### 7. Progres per akun — daftar pelajaran (`src/app/quiz/index.tsx`)

Sebelumnya key global `@score_lesson_<id>`, sehingga semua akun berbagi progres. Sekarang memakai `userId` dari sesi:

```tsx
const { session } = useAuth();
const userId = session?.user.id;

const userName =
  (session?.user.user_metadata?.username as string | undefined) ??
  session?.user.email?.split("@")[0] ??
  "Pengguna";

useEffect(() => {
  const loadProgress = async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }
    const prefix = `@score_${userId}_lesson_`;
    const keys = await AsyncStorage.getAllKeys();
    const scoreValues = await AsyncStorage.multiGet(
      keys.filter((key) => key.startsWith(prefix)),
    );

    setLessons(
      initialLessons.map((lesson) => {
        const savedScore = scoreValues.find(
          ([key]) => key === progressKey(userId, lesson.id),
        );
        return {
          ...lesson,
          completedWords: savedScore?.[1] ? parseInt(savedScore[1]) : 0,
        };
      }),
    );
    setIsLoading(false);
  };

  loadProgress();
}, [userId]);
```

### 8. Progres per akun — simpan skor (`src/app/quiz/lesson/[id].tsx`)

```tsx
const { session } = useAuth();
const userId = session?.user.id;

useEffect(() => {
  const saveProgress = async () => {
    if (isFinished && userId) {
      await AsyncStorage.setItem(
        progressKey(userId, id as string),
        correctCount.toString(),
      );
    }
  };
  saveProgress();
}, [isFinished, correctCount, id, userId]);
```

### 9. Tema (`src/context/ThemeContext.tsx`)

```tsx
const isDark = (override ?? systemScheme) === "dark";

const value = useMemo(
  () => ({
    isDark,
    colors: isDark ? darkColors : lightColors,
    toggleTheme,
  }),
  [isDark, toggleTheme],
);

export function useStyles() {
  const { colors } = useTheme();
  return useMemo(() => createStyles(colors), [colors]);
}
```

### 10. Terjemahan (`src/app/translate/index.tsx`)

```tsx
const [sourceLang, setSourceLang] = useState<"en" | "id">("en");
const [targetLang, setTargetLang] = useState<"id" | "en">("id");

const handleTranslate = async () => {
  if (!inputText.trim()) return;
  setIsLoading(true);
  try {
    setResultText(await translateAsync(inputText, sourceLang, targetLang));
  } catch (error: any) {
    setErrorMsg(error.message);
  } finally {
    setIsLoading(false);
  }
};
```

## Menjalankan

```bash
npm install
npx expo start -c
```

Untuk Development Build APK (uji Push Token & FCM):

```bash
eas build --profile development --platform android
npx expo start --dev-client -c
```

`-c` perlu dipakai setelah mengubah `.env`, karena variabel `EXPO_PUBLIC_*` dibaca saat bundling.

Untuk APK preview:

```bash
npx eas build -p android --profile preview
```

## Catatan progres

- Progres disimpan lokal di device: `@score_<user-id>_lesson_<lesson-id>`.
- Akun berbeda tidak saling menimpa; akun baru mulai dari 0.
- Data lama dengan key `@score_lesson_<id>` (sebelum perubahan) tidak dimigrasi dan diabaikan.
- Progres hanya tersimpan di HP yang dipakai; login di HP lain belum membawa progres.
