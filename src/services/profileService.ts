import { Directory, File, Paths } from "expo-file-system";
import { Platform } from "react-native";
import { ExpoSecureStoreAdapter } from "./storage";

export type LocalProfileData = {
  fullName?: string;
  birthDate?: string; // ISO date: YYYY-MM-DD
  avatarUri?: string | null;
};

const profileKey = (userId: string) => `profile_data_${userId}`;

export async function getLocalProfile(
  userId: string,
): Promise<LocalProfileData> {
  try {
    const raw = await ExpoSecureStoreAdapter.getItem(profileKey(userId));
    if (!raw) return {};
    return JSON.parse(raw) as LocalProfileData;
  } catch (error) {
    console.error("Gagal membaca profil lokal:", error);
    return {};
  }
}

export async function saveLocalProfile(
  userId: string,
  data: LocalProfileData,
): Promise<void> {
  try {
    await ExpoSecureStoreAdapter.setItem(
      profileKey(userId),
      JSON.stringify(data),
    );
  } catch (error) {
    console.error("Gagal menyimpan profil lokal:", error);
    throw error;
  }
}

function getSafeExtension(fileName?: string, mimeType?: string): string {
  if (fileName && fileName.includes(".")) {
    const ext = fileName.split(".").pop()?.toLowerCase();
    if (ext && /^[a-z0-9]{1,5}$/.test(ext)) {
      return `.${ext}`;
    }
  }
  if (mimeType) {
    if (mimeType.includes("png")) return ".png";
    if (mimeType.includes("webp")) return ".webp";
    if (mimeType.includes("gif")) return ".gif";
  }
  return ".jpg";
}

/**
 * Menyimpan foto profil yang dipilih user secara persisten:
 * - Native (Android/iOS): disalin ke direktori dokumen aplikasi (`Paths.document/avatars/`).
 * - Web: disimpan sebagai data URL / URI yang dikembalikan document picker.
 */
export async function persistAvatarFile(
  userId: string,
  sourceUri: string,
  options?: {
    fileName?: string;
    mimeType?: string;
    previousUri?: string | null;
    webBase64?: string;
  },
): Promise<string> {
  if (Platform.OS === "web") {
    if (options?.webBase64) {
      if (options.webBase64.startsWith("data:")) {
        return options.webBase64;
      }
      const mime = options.mimeType || "image/jpeg";
      return `data:${mime};base64,${options.webBase64}`;
    }
    return sourceUri;
  }

  const avatarDir = new Directory(Paths.document, "avatars");
  if (!avatarDir.exists) {
    avatarDir.create({ intermediates: true, idempotent: true });
  }

  const ext = getSafeExtension(options?.fileName, options?.mimeType);
  const safeUserId = userId.replace(/[^a-zA-Z0-9_-]/g, "");
  const targetFile = new File(avatarDir, `avatar_${safeUserId}_${Date.now()}${ext}`);

  const sourceFile = new File(sourceUri);
  await sourceFile.copy(targetFile);

  if (options?.previousUri && options.previousUri !== targetFile.uri) {
    await removeAvatarFile(options.previousUri);
  }

  return targetFile.uri;
}

export async function removeAvatarFile(avatarUri?: string | null): Promise<void> {
  if (!avatarUri || Platform.OS === "web") return;
  if (!avatarUri.startsWith("file://")) return;

  try {
    const file = new File(avatarUri);
    if (file.exists) {
      file.delete();
    }
  } catch (error) {
    console.warn("Gagal menghapus file avatar lama:", error);
  }
}

export function formatTanggalIndonesia(dateInput?: string | null): string {
  if (!dateInput) return "Belum diatur";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateInput.trim());
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(dateInput);

  if (Number.isNaN(date.getTime())) return "Belum diatur";

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function isValidBirthDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const now = new Date();
  if (year < 1900 || year > now.getFullYear()) return false;
  if (month < 1 || month > 12) return false;
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    date <= now
  );
}
