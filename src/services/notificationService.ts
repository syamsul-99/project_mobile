import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Alert, Platform } from "react-native";
import { ExpoSecureStoreAdapter } from "./storage";

export const MAX_DAILY_REMINDERS = 3;
const REMINDERS_STORAGE_KEY = "daily_study_reminders_v1";

export type DailyReminderSchedule = {
  id: string;
  hour: number;
  minute: number;
  label: string;
  enabled: boolean;
  notificationId?: string | null;
};

export function formatReminderTime(hour: number, minute: number): string {
  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  return `${hh}:${mm}`;
}

export async function loadDailyReminders(): Promise<DailyReminderSchedule[]> {
  try {
    const raw = await ExpoSecureStoreAdapter.getItem(REMINDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_DAILY_REMINDERS) : [];
  } catch (error) {
    console.error("Gagal memuat jadwal pengingat:", error);
    return [];
  }
}

export async function saveDailyReminders(
  reminders: DailyReminderSchedule[],
): Promise<void> {
  try {
    await ExpoSecureStoreAdapter.setItem(
      REMINDERS_STORAGE_KEY,
      JSON.stringify(reminders.slice(0, MAX_DAILY_REMINDERS)),
    );
  } catch (error) {
    console.error("Gagal menyimpan jadwal pengingat:", error);
    throw error;
  }
}

export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "web") return true;

  await setupAndroidChannel();
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === "granted";
}

export async function scheduleDailyReminder(
  reminder: DailyReminderSchedule,
): Promise<string | null> {
  if (Platform.OS === "web") {
    return `web-${reminder.id}`;
  }

  const granted = await ensureNotificationPermission();
  if (!granted) {
    throw new Error(
      "Izin notifikasi ditolak. Aktifkan izin notifikasi di pengaturan perangkat.",
    );
  }

  await setupAndroidChannel();

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Waktunya Belajar! 📚",
      body: reminder.label || "Ayo luangkan waktu sebentar untuk belajar hari ini.",
      sound: true,
      data: { type: "study_reminder", screen: "/" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: reminder.hour,
      minute: reminder.minute,
      ...(Platform.OS === "android" ? { channelId: "study-reminder" } : {}),
    },
  });

  return notificationId;
}

export async function cancelDailyReminder(
  notificationId?: string | null,
): Promise<void> {
  if (!notificationId || Platform.OS === "web") return;
  if (notificationId.startsWith("web-")) return;

  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.warn("Gagal membatalkan notifikasi jadwal:", error);
  }
}

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function setupAndroidChannel() {
  if (Platform.OS !== "android") return;

  try {
    await Notifications.setNotificationChannelAsync("study-reminder", {
      name: "Pengingat Belajar",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#58CC02",
    });
  } catch (error) {
    console.log("Channel setup dilewati (Expo Go bug):", error);
  }
}

export async function kirimNotifikasiInstan() {
  await setupAndroidChannel();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Waktunya Belajar! 📚",
      body: "Ayo buka aplikasi dan selesaikan satu pelajaran hari ini.",
      sound: true,
      data: { type: "study_reminder" },
    },
    trigger: Platform.OS === "android" ? { channelId: "study-reminder" } : null,
  });
}

export async function jadwalkanNotifikasiTertunda(
  detik: number = 5,
): Promise<string> {
  await setupAndroidChannel();
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Pengingat Belajar ⏰",
      body: `Notifikasi ini dijadwalkan ${detik} detik dari sekarang.`,
      sound: true,
      data: { type: "scheduled_reminder" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: detik,
      ...(Platform.OS === "android" ? { channelId: "study-reminder" } : {}),
    },
  });
  return id;
}

export async function scheduleDailyLunchReminder() {
  await setupAndroidChannel();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Waktunya Belajar! 🍱",
      body: "Saatnya latihan bahasa Inggris hari ini. Jangan sampai terlewat!",
      sound: true,
      data: { promoCode: "BELAJAR99" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 12,
      minute: 0,
      ...(Platform.OS === "android" ? { channelId: "study-reminder" } : {}),
    },
  });
}

export async function batalkanNotifikasi(id: string) {
  await Notifications.cancelScheduledNotificationAsync(id);
}

export async function hapusSemuaNotifikasi() {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.dismissAllNotificationsAsync();
}

export async function registerForPushNotificationsAsync(): Promise<
  string | null
> {
  let token: string | null = null;

  if (!Device.isDevice) {
    Alert.alert(
      "Perangkat tidak didukung",
      "Gunakan perangkat fisik (HP) untuk mendapatkan Push Token.",
    );
    return null;
  }

  await setupAndroidChannel();

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    Alert.alert(
      "Izin notifikasi ditolak",
      "Izin notifikasi ditolak! Aktifkan izin notifikasi di pengaturan HP.",
    );
    return null;
  }

  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId ??
    "2a16b704-6467-429e-9738-7dafbd0a101b";

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId,
      });
      token = tokenData.data;
      break;
    } catch (error) {
      console.error(
        `Gagal mendapatkan token push (percobaan ${attempt}/3):`,
        error,
      );

      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
      }
    }
  }

  if (!token) {
    Alert.alert(
      "Push token gagal",
      "Google Play Services belum dapat terhubung ke FCM. Coba nonaktifkan VPN, pastikan internet aktif, lalu perbarui Google Play Services dan coba lagi.",
    );
  }

  return token;
}
