import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// Adapter untuk Web (menggunakan localStorage browser)
const WebStorageAdapter = {
  getItem: async (key: string) => {
    if (typeof window !== "undefined") {
      return localStorage.getItem(key);
    }
    return null;
  },
  setItem: async (key: string, value: string) => {
    if (typeof window !== "undefined") {
      localStorage.setItem(key, value);
    }
  },
  removeItem: async (key: string) => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(key);
    }
  },
};

// Adapter untuk HP (Android/iOS menggunakan SecureStore)
const NativeStorageAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

// Pilih adapter berdasarkan platform yang sedang berjalan
export const ExpoSecureStoreAdapter =
  Platform.OS === "web" ? WebStorageAdapter : NativeStorageAdapter;
