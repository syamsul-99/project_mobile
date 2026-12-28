import type { AudioSource } from "expo-audio";
import type { ImageSourcePropType } from "react-native";

export interface PictureCard {
  id: string;
  category: string;
  image: ImageSourcePropType;
  english: string;
  englishReading: string;
  japanese: string;
  japaneseReading: string;
  indonesian: string;
  englishAudio?: AudioSource | null;
  japaneseAudio?: AudioSource | null;
}

export const PICTURE_CARDS: PictureCard[] = [
  {
    id: "book",
    category: "Benda",
    image: require("../../assets/images/objects/book.png"),
    english: "Book",
    englishReading: "/bʊk/",
    japanese: "本",
    japaneseReading: "Hon",
    indonesian: "Buku",
    englishAudio: require("../inggris sound/Book.mp3"),
    japaneseAudio: require("../bahasa jepang sound/本.mp3"),
  },
  {
    id: "water",
    category: "Benda",
    image: require("../../assets/images/objects/water.png"),
    english: "Water",
    englishReading: "/ˈwɔːtər/",
    japanese: "水",
    japaneseReading: "Mizu",
    indonesian: "Air",
    englishAudio: require("../inggris sound/Water.mp3"),
    japaneseAudio: require("../bahasa jepang sound/水.mp3"),
  },
  {
    id: "food",
    category: "Makanan",
    image: require("../../assets/images/objects/food.png"),
    english: "Food",
    englishReading: "/fuːd/",
    japanese: "ご飯",
    japaneseReading: "Gohan",
    indonesian: "Nasi / Makanan",
    englishAudio: require("../inggris sound/Food.mp3"),
    japaneseAudio: require("../bahasa jepang sound/ご飯.mp3"),
  },
  {
    id: "school",
    category: "Tempat",
    image: require("../../assets/images/objects/school.png"),
    english: "School",
    englishReading: "/skuːl/",
    japanese: "学校",
    japaneseReading: "Gakkou",
    indonesian: "Sekolah",
    englishAudio: require("../inggris sound/School.mp3"),
    japaneseAudio: require("../bahasa jepang sound/学校.mp3"),
  },
  {
    id: "house",
    category: "Tempat",
    image: require("../../assets/images/objects/house.png"),
    english: "House",
    englishReading: "/haʊs/",
    japanese: "家",
    japaneseReading: "Ie",
    indonesian: "Rumah",
    englishAudio: require("../inggris sound/House.mp3"),
  },
  {
    id: "apple",
    category: "Buah",
    image: require("../../assets/images/objects/apple.png"),
    english: "Apple",
    englishReading: "/ˈæpəl/",
    japanese: "りんご",
    japaneseReading: "Ringo",
    indonesian: "Apel",
  },
  {
    id: "bag",
    category: "Benda",
    image: require("../../assets/images/objects/bag.png"),
    english: "Bag",
    englishReading: "/bæɡ/",
    japanese: "かばん",
    japaneseReading: "Kaban",
    indonesian: "Tas",
  },
  {
    id: "umbrella",
    category: "Benda",
    image: require("../../assets/images/objects/umbrella.png"),
    english: "Umbrella",
    englishReading: "/ʌmˈbrelə/",
    japanese: "かさ",
    japaneseReading: "Kasa",
    indonesian: "Payung",
  },
];
