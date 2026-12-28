import type { AudioSource } from "expo-audio";

export type MusicLanguage = "ja" | "en";

export interface LyricToken {
  text: string;
  reading: string;
  meaning: string;
  note: string;
}

export interface LyricLine {
  id: string;
  timestamp: string;
  translation: string;
  tokens: LyricToken[];
}

export interface MusicClip {
  id: string;
  language: MusicLanguage;
  title: string;
  artist: string;
  tag: string;
  /**
   * Isi dengan file potongan lagu milikmu nanti, contoh:
   * audio: require("../../assets/audio/music/contoh.mp3")
   */
  audio?: AudioSource | null;
  lines: LyricLine[];
}

export const JAPANESE_MUSIC_CLIPS: MusicClip[] = [
  {
    id: "ja-clip-1",
    language: "ja",
    title: "Yume no Sekai (Contoh Klip)",
    artist: "Potongan J-Pop",
    tag: "Emosional • Santai",
    audio: null,
    lines: [
      {
        id: "ja-1-l1",
        timestamp: "00:00",
        translation: "Di bawah langit malam, aku memikirkanmu.",
        tokens: [
          {
            text: "夜空の",
            reading: "Yozora no",
            meaning: "Langit malam",
            note: "Gabungan 夜 (yoru = malam) + 空 (sora = langit) + partikel の.",
          },
          {
            text: "下で",
            reading: "shita de",
            meaning: "di bawah",
            note: "Partikel で menunjukkan lokasi tempat suatu aksi terjadi.",
          },
          {
            text: "君を",
            reading: "kimi wo",
            meaning: "kamu",
            note: "君 (kimi) sangat sering dipakai di lirik lagu untuk kesan hangat/akrab.",
          },
          {
            text: "想ってる",
            reading: "omotteru",
            meaning: "sedang memikirkan / merindukan",
            note: "Bentuk santai dari 想っている (omotte iru); huruf い sering hilang saat bernyanyi.",
          },
        ],
      },
      {
        id: "ja-1-l2",
        timestamp: "00:06",
        translation: "Suaramu masih terus bergema di hatiku.",
        tokens: [
          {
            text: "君の",
            reading: "Kimi no",
            meaning: "Milikmu / -mu",
            note: "Partikel の menyatakan kepemilikan.",
          },
          {
            text: "声が",
            reading: "koe ga",
            meaning: "suara",
            note: "声 (koe) merujuk khusus pada suara manusia atau hewan.",
          },
          {
            text: "今も",
            reading: "ima mo",
            meaning: "sekarang pun",
            note: "Partikel も berarti 'juga / pun' untuk menekankan keberlanjutan.",
          },
          {
            text: "響く",
            reading: "hibiku",
            meaning: "bergema / terngiang",
            note: "Sering dipakai secara puitis untuk suara atau kenangan.",
          },
        ],
      },
    ],
  },
  {
    id: "ja-clip-2",
    language: "ja",
    title: "Ashita e (Contoh Klip)",
    artist: "Potongan Anime OST",
    tag: "Semangat • Kasual",
    audio: null,
    lines: [
      {
        id: "ja-2-l1",
        timestamp: "00:00",
        translation: "Jangan pernah menyerah, ayo terus melangkah!",
        tokens: [
          {
            text: "諦めないで",
            reading: "Akiramenaide",
            meaning: "Jangan menyerah",
            note: "Bentuk larangan lembut (~ないで) dari 諦める (akirameru).",
          },
          {
            text: "前に",
            reading: "mae ni",
            meaning: "ke depan",
            note: "前 berarti depan atau sebelum tergantung konteks.",
          },
          {
            text: "進もう",
            reading: "susumou",
            meaning: "ayo maju / melangkah",
            note: "Bentuk ajakan kasual (~おう) dari 進む (susumu).",
          },
        ],
      },
      {
        id: "ja-2-l2",
        timestamp: "00:05",
        translation: "Esok hari pasti akan bersinar cerah.",
        tokens: [
          {
            text: "明日は",
            reading: "Ashita wa",
            meaning: "Besok",
            note: "Di lirik lagu juga kadang dibaca 'asu' untuk kesan lebih puitis.",
          },
          {
            text: "きっと",
            reading: "kitto",
            meaning: "pasti",
            note: "Menunjukkan keyakinan penuh atau harapan kuat.",
          },
          {
            text: "晴れるよ",
            reading: "hareru yo",
            meaning: "akan cerah",
            note: "Akhiran よ memberi penegasan hangat kepada pendengar.",
          },
        ],
      },
    ],
  },
  {
    id: "ja-clip-3",
    language: "ja",
    title: "Tokyo Rain (Contoh Klip)",
    artist: "Potongan City Pop",
    tag: "Chill • Malam",
    audio: null,
    lines: [
      {
        id: "ja-3-l1",
        timestamp: "00:00",
        translation: "Lampu kota ini berkilauan dalam hujan.",
        tokens: [
          {
            text: "雨の",
            reading: "Ame no",
            meaning: "Hujan",
            note: "雨 (ame) adalah kata dasar untuk hujan.",
          },
          {
            text: "中で",
            reading: "naka de",
            meaning: "di tengah / di dalam",
            note: "Secara harfiah 'di dalam hujan'.",
          },
          {
            text: "街の灯りが",
            reading: "machi no akari ga",
            meaning: "lampu-lampu kota",
            note: "街 berarti kota/jalanan ramai; 灯り adalah cahaya lampu.",
          },
          {
            text: "揺れる",
            reading: "yureru",
            meaning: "bergoyang / berkilau",
            note: "Menggambarkan pantulan cahaya yang bergetar di aspal basah.",
          },
        ],
      },
    ],
  },
];

export const ENGLISH_MUSIC_CLIPS: MusicClip[] = [
  {
    id: "en-clip-1",
    language: "en",
    title: "Chasing Lights (Contoh Klip)",
    artist: "Potongan Pop",
    tag: "Slang • Santai",
    audio: null,
    lines: [
      {
        id: "en-1-l1",
        timestamp: "00:00",
        translation: "Aku tidak mau menyerah malam ini.",
        tokens: [
          {
            text: "I don't wanna",
            reading: "/aɪ doʊnt ˈwɒnə/",
            meaning: "Aku tidak mau",
            note: "'Wanna' adalah singkatan kasual dari 'want to' yang sangat umum di lagu & obrolan.",
          },
          {
            text: "give up",
            reading: "/ɡɪv ʌp/",
            meaning: "menyerah",
            note: "Phrasal verb; berbeda dari arti 'give' biasa.",
          },
          {
            text: "tonight",
            reading: "/təˈnaɪt/",
            meaning: "malam ini",
            note: "Suku kata pertama diucapkan ringan seperti 'tuh-night'.",
          },
        ],
      },
      {
        id: "en-1-l2",
        timestamp: "00:05",
        translation: "Kita baru saja mulai merasakan keajaibannya.",
        tokens: [
          {
            text: "We're just",
            reading: "/wɪr dʒʌst/",
            meaning: "Kita baru saja",
            note: "Singkatan dari 'We are just'.",
          },
          {
            text: "getting started",
            reading: "/ˈɡetɪŋ ˈstɑːrtɪd/",
            meaning: "mulai / memulai",
            note: "Ekspresi natural untuk bilang sesuatu baru di awal perjalanan.",
          },
          {
            text: "tonight",
            reading: "/təˈnaɪt/",
            meaning: "malam ini",
            note: "Dipakai ulang di akhir baris untuk rima dan penekanan.",
          },
        ],
      },
    ],
  },
  {
    id: "en-clip-2",
    language: "en",
    title: "Coffee & Rain (Contoh Klip)",
    artist: "Potongan Indie Acoustic",
    tag: "Idiom • Hangat",
    audio: null,
    lines: [
      {
        id: "en-2-l1",
        timestamp: "00:00",
        translation: "Santai saja, kita punya sepanjang hari.",
        tokens: [
          {
            text: "Take it easy",
            reading: "/teɪk ɪt ˈiːzi/",
            meaning: "Santai saja / pelan-pelan",
            note: "Idiom sangat populer di bahasa Inggris sehari-hari.",
          },
          {
            text: "we got",
            reading: "/wi ɡɒt/",
            meaning: "kita punya",
            note: "Dalam lirik kasual, 'we have got' sering disingkat jadi 'we got'.",
          },
          {
            text: "all day",
            reading: "/ɔːl deɪ/",
            meaning: "sepanjang hari",
            note: "Menunjukkan tidak perlu terburu-buru.",
          },
        ],
      },
      {
        id: "en-2-l2",
        timestamp: "00:06",
        translation: "Aku selalu ada di sisimu saat hujan turun.",
        tokens: [
          {
            text: "I'll be",
            reading: "/aɪl bi/",
            meaning: "Aku akan selalu",
            note: "Singkatan dari 'I will be'.",
          },
          {
            text: "right by your side",
            reading: "/raɪt baɪ jʊər saɪd/",
            meaning: "tepat di sisimu",
            note: "'Right' di sini memperkuat makna 'tepat / langsung'.",
          },
          {
            text: "no matter what",
            reading: "/noʊ ˈmætər wʌt/",
            meaning: "apa pun yang terjadi",
            note: "Ungkapan janji/dukungan yang sangat umum di lagu pop.",
          },
        ],
      },
    ],
  },
  {
    id: "en-clip-3",
    language: "en",
    title: "Runaway Train (Contoh Klip)",
    artist: "Potongan Rock / Alternative",
    tag: "Cepat • Kasual",
    audio: null,
    lines: [
      {
        id: "en-3-l1",
        timestamp: "00:00",
        translation: "Aku harus keluar dari sini sebelum fajar.",
        tokens: [
          {
            text: "Gotta get out",
            reading: "/ˈɡɒtə ɡet aʊt/",
            meaning: "Harus keluar",
            note: "'Gotta' = 'got to / have to'. Biasa diucapkan sangat cepat.",
          },
          {
            text: "of here",
            reading: "/əv hɪər/",
            meaning: "dari sini",
            note: "Sering menyatu dengan 'out' menjadi 'outta here'.",
          },
          {
            text: "before dawn",
            reading: "/bɪˈfɔːr dɔːn/",
            meaning: "sebelum fajar",
            note: "'Dawn' adalah waktu saat matahari mulai terbit.",
          },
        ],
      },
    ],
  },
];
