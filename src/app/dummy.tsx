// ============================================================================
// HALAMAN DUMMY — hanya untuk belajar. Tidak dipakai di demo.
// Buka lewat URL /dummy. Tidak ada menu yang mengarah ke sini, jadi alur demo
// (login -> quiz -> chatbot -> camera) tidak berubah sama sekali.
//
// File ini sengaja dibuat "berdiri sendiri": semua data dan style ada di dalam
// file, tidak menyentuh Supabase, tidak menyentuh halaman lain.
// ============================================================================

import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../context/ThemeContext";

// ---------------------------------------------------------------------------
// 1. DATA
// Ini sama seperti array biasa di JavaScript. Nanti diulang jadi beberapa kotak.
// ---------------------------------------------------------------------------
const CONTOH_PELAJARAN = [
  { id: 1, judul: "Sapaan Dasar", level: "BEGINNER" },
  { id: 2, judul: "Angka & Warna", level: "BEGINNER" },
  { id: 3, judul: "Keluarga", level: "INTERMEDIATE" },
];

export default function DummyScreen() {
  // -------------------------------------------------------------------------
  // 2. STATE
  // useState = "variabel yang kalau berubah, layar otomatis ikut berubah".
  // Di JavaScript biasa kamu harus update HTML manual. Di React tidak.
  //   nilai      -> isi datanya sekarang
  //   setNilai   -> satu-satunya cara mengubahnya
  // -------------------------------------------------------------------------
  const [jumlahTap, setJumlahTap] = useState(10);
  const [kartuTerpilih, setKartuTerpilih] = useState<number | null>(null);

  // Warna diambil dari tema aplikasi, supaya ikut terang/gelap seperti layar lain.
  const { colors, isDark } = useTheme();
  const router = useRouter();

  // -------------------------------------------------------------------------
  // 3. STYLE
  // Ini "CSS"-nya, tapi ditulis sebagai objek JavaScript.
  //   backgroundColor -> background-color
  //   borderRadius    -> border-radius
  //   padding         -> padding
  //   flexDirection   -> display:flex + flex-direction
  // Semua ukuran pakai angka (satuan otomatis piksel layar).
  // -------------------------------------------------------------------------
  const styles = StyleSheet.create({
    halaman: { flex: 1, backgroundColor: colors.background },
    isi: { padding: 20, paddingBottom: 40 },

    // Kotak besar pertama: ini yang bikin tampilan jadi "kartu".
    kotak: {
      backgroundColor: colors.surface, // warna latar kotak
      borderRadius: 16, // sudut bulat -> inilah efek "kotak"
      padding: 16, // jarak isi ke tepi kotak
      marginBottom: 16, // jarak ke kotak berikutnya
      borderWidth: 1,
      borderColor: colors.border,
    },

    judulHalaman: { fontSize: 26, fontWeight: "bold", color: colors.text },
    subJudul: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
    judulKotak: { fontSize: 16, fontWeight: "bold", color: colors.text },
    penjelasan: {
      fontSize: 13,
      lineHeight: 20,
      color: colors.textMuted,
      marginTop: 8,
    },

    // Deretan tombol ke samping.
    baris: { flexDirection: "row", alignItems: "center", marginTop: 12 },

    tombol: {
      backgroundColor: colors.primary,
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 10,
    },
    teksTombol: { color: colors.primaryText, fontWeight: "bold" },

    // Kotak item hasil perulangan data.
    item: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 14,
      marginBottom: 10,
      borderLeftWidth: 4, // garis kiri penanda
      borderLeftColor: colors.border,
    },
    itemTerpilih: { borderLeftColor: colors.primary },
    itemJudul: { fontSize: 15, fontWeight: "600", color: colors.text },
    itemLevel: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  });

  return (
    <View style={styles.halaman}>
      {/* Judul header. Bisa diatur dari dalam file, tidak perlu ubah _layout.tsx */}
      <Stack.Screen options={{ title: "Halaman Dummy" }} />

      {/* ScrollView = area yang bisa digulir, seperti <div style="overflow:auto"> */}
      <ScrollView contentContainerStyle={styles.isi}>
        <Text style={styles.judulHalaman}>Halaman Belajar 🧪</Text>
        <Text style={styles.subJudul}>
          Tema aktif: {isDark ? "gelap" : "terang"}
        </Text>

        {/* ================= KOTAK 1: apa itu View dan Text ================= */}
        <View style={styles.kotak}>
          <Text style={styles.judulKotak}>1. View = div, Text = p</Text>
          <Text style={styles.penjelasan}>
            Kotak yang sedang kamu baca ini adalah {"<View>"} dengan style
            "kotak". Di web, kode ini setara {"<div class='kotak'>"} berisi
            {" <p>"}. Bedanya, {"<Text>"} wajib dipakai untuk semua tulisan;
            tulisan telanjang di dalam {"<View>"} akan error.
          </Text>
        </View>

        {/* ================= KOTAK 2: state dan tombol ================= */}
        <View style={styles.kotak}>
          <Text style={styles.judulKotak}>2. Tombol yang bereaksi</Text>
          <Text style={styles.penjelasan}>
            Angka di bawah disimpan di useState. Setiap tombol ditekan,
            setJumlahTap dipanggil dan React menggambar ulang angkanya sendiri.
            Tidak ada document.getElementById seperti di JavaScript biasa.
          </Text>

          <Text
            style={{
              fontSize: 32,
              fontWeight: "bold",
              color: colors.primary,
              marginTop: 12,
            }}
          >
            {jumlahTap}
          </Text>

          {/* onPress = onclick. TouchableOpacity = tombol yang meredup saat ditekan. */}
          <View style={styles.baris}>
            <TouchableOpacity
              style={styles.tombol}
              onPress={() => setJumlahTap(jumlahTap + 1)}
            >
              <Text style={styles.teksTombol}>Tambah +1</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tombol, { marginLeft: 10, backgroundColor: colors.border }]}
              onPress={() => setJumlahTap(0)}
            >
              <Text style={[styles.teksTombol, { color: colors.text }]}>
                Reset
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ================= KOTAK 3: data jadi tampilan ================= */}
        <View style={styles.kotak}>
          <Text style={styles.judulKotak}>3. Data diulang jadi banyak kotak</Text>
          <Text style={styles.penjelasan}>
            Tiga kotak di bawah bukan ditulis manual. Datanya dari array
            CONTOH_PELAJARAN di atas file ini, lalu diulang dengan .map().
            Tambah satu data di array, otomatis jadi satu kotak baru. Klik
            salah satunya: yang berubah hanya state kartuTerpilih.
          </Text>
        </View>

        {CONTOH_PELAJARAN.map((pelajaran) => {
          const terpilih = kartuTerpilih === pelajaran.id;

          return (
            <TouchableOpacity
              key={pelajaran.id} // key wajib: penanda unik tiap item
              activeOpacity={0.7}
              onPress={() => setKartuTerpilih(terpilih ? null : pelajaran.id)}
              style={[styles.item, terpilih && styles.itemTerpilih]}
            >
              <Text style={styles.itemJudul}>{pelajaran.judul}</Text>
              <Text style={styles.itemLevel}>
                {pelajaran.level}
                {terpilih ? "  •  dipilih" : ""}
              </Text>
            </TouchableOpacity>
          );
        })}

        {/* ================= KOTAK 4: style gabungan ================= */}
        <View style={styles.kotak}>
          <Text style={styles.judulKotak}>4. Style bisa digabung</Text>
          <Text style={styles.penjelasan}>
            Perhatikan {"style={[styles.item, terpilih && styles.itemTerpilih]}"}.
            Array berarti "pakai style pertama, lalu timpa dengan yang kedua
            kalau kondisinya benar". Ini pengganti class tambahan di CSS,
            misalnya {"class='item item--aktif'"}.
          </Text>
        </View>

        {/* ================= KOTAK 5: di luar halaman ini ================= */}
        <View style={styles.kotak}>
          <Text style={styles.judulKotak}>5. Yang tidak ada di halaman ini</Text>
          <Text style={styles.penjelasan}>
            Halaman asli menambah dua hal: useEffect untuk mengambil data dari
            Supabase setelah layar tampil, dan router.push untuk pindah halaman.
            Contoh aslinya ada di src/app/quiz/index.tsx (useEffect) dan
            src/components/LessonCard.tsx (router.push). Sengaja tidak dipakai di
            sini supaya halaman dummy tetap aman dan tidak memanggil server.
          </Text>
        </View>
        {/* ================= MODUL 5: DEVICE ACCESS ================= */}
        <View style={styles.kotak}>
          <Text style={styles.judulKotak}>6. Praktik Modul 5</Text>
          <Text style={styles.penjelasan}>
            Halaman terpisah untuk tiap library. Semua di luar alur demo, jadi
            aman dirusak saat latihan. Kembali ke sini lewat tombol back.
          </Text>
        </View>

        {[
          { label: "📍 Location / GPS", route: "/dummy/location" },
          { label: "📄 Document Picker", route: "/dummy/document" },
          { label: "📷 Camera + ganti kamera", route: "/dummy/camera" },
          { label: "📈 Accelerometer (library tambahan)", route: "/dummy/sensor" },
        ].map((menu) => (
          <TouchableOpacity
            key={menu.route}
            onPress={() => router.push(menu.route as any)}
            style={styles.item}
          >
            <Text style={styles.itemJudul}>{menu.label}</Text>
            <Text style={styles.itemLevel}>{menu.route}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}
