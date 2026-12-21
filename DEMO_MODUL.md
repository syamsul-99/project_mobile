# Demo Modul — Token Persisten, SecureStore Adapter, dan Loading State

Dokumen ini panduan live modification. **Tidak ada kode aplikasi yang diubah** saat dokumen ini dibuat; semua snippet di bawah adalah langkah yang dikerjakan saat demo.

## Ketentuan

1. Pengelola token persisten dengan `expo-secure-store`: simpan, ambil, hapus access token JWT, dan tampilkan token tersimpan di layar.
2. Objek `ExpoSecureStoreAdapter` sesuai storage interface Supabase, dimasukkan ke `createClient`.
3. `ActivityIndicator` pada tombol submit autentikasi + tombol dinonaktifkan selama proses.

## Status kode saat ini

| Ketentuan | Status | Lokasi |
| --- | --- | --- |
| Adapter `getItem` / `setItem` / `removeItem` | Sudah ada | `src/services/storage.ts` |
| Adapter dipasang di `createClient` | Sudah ada | `src/lib/supabase.ts` |
| Fungsi khusus simpan/ambil/hapus token | Belum ada | perlu ditambah di `src/services/storage.ts` |
| Menampilkan token di layar | Belum ada | perlu komponen/screen baru |
| `ActivityIndicator` + tombol disabled | Sudah ada | `src/app/auth.tsx` |

Jadi saat demo tinggal menambah dua hal (poin 3 dan 4), lalu mendemonstrasikan yang sudah ada.

---

## Langkah 1 — Fungsi token persisten

File: `src/services/storage.ts`

Tambahkan di bawah `ExpoSecureStoreAdapter`:

```ts
const TOKEN_KEY = "access_token";

// Simpan access token JWT
export const saveAccessToken = (token: string) =>
  ExpoSecureStoreAdapter.setItem(TOKEN_KEY, token);

// Ambil access token JWT (null kalau belum ada)
export const getAccessToken = () => ExpoSecureStoreAdapter.getItem(TOKEN_KEY);

// Hapus access token JWT
export const removeAccessToken = () =>
  ExpoSecureStoreAdapter.removeItem(TOKEN_KEY);
```

Kenapa lewat adapter, bukan langsung `SecureStore`? Supaya aman di web: `SecureStore` tidak tersedia di browser, sedangkan adapter sudah memilih `localStorage` untuk web dan `SecureStore` untuk Android/iOS.

Isi adapter yang sudah ada (bahan penjelasan):

```ts
const NativeStorageAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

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

export const ExpoSecureStoreAdapter =
  Platform.OS === "web" ? WebStorageAdapter : NativeStorageAdapter;
```

Bentuk interface yang diminta Supabase (semua fungsi mengembalikan Promise):

```ts
interface SupportedStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}
```

## Langkah 2 — Pasang adapter di `createClient`

File: `src/lib/supabase.ts` (sudah sesuai ketentuan, tinggal ditunjukkan):

```ts
import { createClient } from "@supabase/supabase-js";
import { ExpoSecureStoreAdapter } from "../services/storage";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter, // sesi & token disimpan persisten
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

Efeknya: sesi Supabase (termasuk `access_token` dan `refresh_token`) otomatis ditulis ke SecureStore setiap login, dan dibaca lagi saat app dibuka.

## Langkah 3 — Simpan / hapus token saat login & logout

File: `src/app/auth.tsx`, di `handleSignIn`:

```tsx
const { data, error } = await supabase.auth.signInWithPassword({
  email: email.trim(),
  password,
});

if (error) {
  setPesan({ tipe: "error", teks: error.message });
  setLoading(false);
} else {
  await saveAccessToken(data.session?.access_token ?? "");
  setPesan({ tipe: "sukses", teks: "Login berhasil! Mengalihkan..." });
  router.replace("/");
}
```

File: `src/app/index.tsx`, di `executeLogout` (sebelum/sesudah `signOut`):

```tsx
await removeAccessToken();
const { error } = await supabase.auth.signOut();
```

Jangan lupa import:

```tsx
import {
  removeAccessToken,
  saveAccessToken,
} from "../services/storage";
```

## Langkah 4 — Tampilkan token tersimpan di layar

Buat file baru `src/app/token.tsx`:

```tsx
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useStyles, useTheme } from "../context/ThemeContext";
import { getAccessToken, removeAccessToken } from "../services/storage";

export default function TokenScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const [token, setToken] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  const load = useCallback(() => {
    getAccessToken().then(setToken);
  }, []);

  useFocusEffect(load);

  const hapus = async () => {
    await removeAccessToken();
    setToken(null);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={{ color: colors.text, fontWeight: "bold", marginBottom: 12 }}>
        Token JWT tersimpan
      </Text>

      <View
        style={{
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: 12,
          padding: 12,
          marginBottom: 12,
        }}
      >
        <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
          {token
            ? visible
              ? token
              : `${token.slice(0, 24)}...${token.slice(-8)}`
            : "Belum ada token tersimpan"}
        </Text>
      </View>

      {token && (
        <>
          <TouchableOpacity
            onPress={() => setVisible((v) => !v)}
            style={{ padding: 12, borderRadius: 12, backgroundColor: colors.primary }}
          >
            <Text style={{ color: colors.primaryText, textAlign: "center", fontWeight: "bold" }}>
              {visible ? "Sembunyikan" : "Tampilkan penuh"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={hapus} style={{ padding: 12 }}>
            <Text style={{ color: colors.wrong, textAlign: "center" }}>
              Hapus token
            </Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}
```

Daftarkan route-nya di `src/app/_layout.tsx` di dalam `<Stack>`:

```tsx
<Stack.Screen name="token" options={{ title: "Token JWT" }} />
```

Tambahkan tombol akses di `src/app/index.tsx`, misalnya di daftar `menus`:

```tsx
{ id: 7, title: "Token", icon: "key", route: "/token" },
```

## Langkah 5 — Loading state pada tombol autentikasi

File: `src/app/auth.tsx` (sudah diterapkan, tunjukkan saat demo):

```tsx
<TouchableOpacity onPress={submit} disabled={loading} style={{ /* ... */ }}>
  {loading ? (
    <ActivityIndicator color={colors.primaryText} />
  ) : (
    <Text>{mode === "login" ? "Sign In" : "Sign Up"}</Text>
  )}
</TouchableOpacity>
```

Logikanya:

```tsx
setLoading(true);                       // tombol disabled + spinner muncul
const { error } = await supabase.auth...;
if (error) setPesan(...);
if (!error) router.replace("/");        // sukses: layar pindah
setLoading(false);                      // hanya jalan kalau gagal
```

Tombol disabled mencegah double submit, dan `ActivityIndicator` memberi umpan balik bahwa request sedang berjalan.

---

## Urutan demo

1. Buka `src/services/storage.ts` → jelaskan adapter (native vs web) dan interface Supabase.
2. Buka `src/lib/supabase.ts` → tunjukkan `storage: ExpoSecureStoreAdapter` di `createClient`.
3. Tambahkan tiga fungsi token (`saveAccessToken`, `getAccessToken`, `removeAccessToken`).
4. Tambahkan `saveAccessToken` setelah login sukses, `removeAccessToken` saat logout.
5. Buat layar `token.tsx`, daftarkan route, buka dari beranda → token tampil (ter-mask), tombol tampilkan penuh dan hapus.
6. Login → tekan tombol sambil memperhatikan spinner dan tombol yang tidak bisa ditekan dua kali.
7. Logout → buka layar token → tampil "Belum ada token tersimpan".

## Verifikasi

- Login → tutup app → buka lagi: langsung masuk beranda (sesi persisten dari SecureStore).
- Layar token menampilkan JWT dengan tiga bagian dipisah titik (`header.payload.signature`).
- Hapus token → buka layar lagi → kosong.
- Matikan jaringan saat login → pesan error muncul, `loading` kembali `false`, tombol bisa ditekan lagi.

## Catatan penting

- SecureStore menyimpan per key; ukuran nilai besar bisa bermasalah di sebagian perangkat Android. JWT biasanya aman, tapi hindari menyimpan seluruh objek sesi secara manual — biarkan Supabase yang mengelola.
- Jangan menampilkan token penuh di screenshot publik; token itu kredensial (bisa dipakai mengakses akun sampai expired).
- `EXPO_PUBLIC_*` hanya dibaca saat bundling. Setelah mengubah `.env`, jalankan `npx expo start -c`.
- Untuk APK, `expo-secure-store` adalah native module → perlu build baru, tidak cukup reload Expo Go.
