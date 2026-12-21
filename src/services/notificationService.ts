import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// ==========================================
// 1. HANDLER (Foreground) - SUDAH DIPERBAIKI
// ==========================================
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// ==========================================
// 2. ANDROID CHANNEL (Aman untuk Expo Go)
// ==========================================
export async function setupAndroidChannel() {
  if (Platform.OS !== "android") return;

  try {
    await Notifications.setNotificationChannelAsync("study-reminder", {
      name: "Pengingat Belajar",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#58CC02",
    });
  } catch (error) {
    // Di Expo Go SDK terbaru, setNotificationChannelAsync bisa gagal karena bug internal.
    // Kita abaikan saja; Expo akan memakai channel fallback "Miscellaneous".
    console.log("Channel setup dilewati (Expo Go bug):", error);
  }
}

// ==========================================
// 3. NOTIFIKASI INSTAN
// ==========================================
export async function kirimNotifikasiInstan() {
  await setupAndroidChannel();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Waktunya Belajar! 📚",
      body: "Ayo buka aplikasi dan selesaikan satu pelajaran hari ini.",
      sound: true,
      data: { type: "study_reminder" },
    },
    trigger: null,
  });
}

// ==========================================
// 4. NOTIFIKASI TERJADWAL (Tertunda)
// ==========================================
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
    },
  });
  return id;
}

// ==========================================
// 5. NOTIFIKASI HARIAN (Codelab 1)
// ==========================================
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
      repeats: true,
    },
  });
}

// ==========================================
// 6. BATALKAN NOTIFIKASI TERTENTU (Codelab 2)
// ==========================================
export async function batalkanNotifikasi(id: string) {
  await Notifications.cancelScheduledNotificationAsync(id);
}

// ==========================================
// 7. HAPUS SEMUA NOTIFIKASI
// ==========================================
export async function hapusSemuaNotifikasi() {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.dismissAllNotificationsAsync();
}

// ==========================================
// 8. DAFTARKAN PUSH TOKEN
// ==========================================
export async function registerForPushNotificationsAsync(): Promise<
  string | null
> {
  let token: string | null = null;

  if (!Device.isDevice) {
    alert("Gunakan perangkat fisik (HP) untuk mendapatkan Push Token.");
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
    alert(
      "Izin notifikasi ditolak! Aktifkan izin notifikasi di pengaturan HP.",
    );
    return null;
  }

  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId ??
    "2a16b704-6467-429e-9738-7dafbd0a101b";

  try {
    const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
    token = tokenData.data;
  } catch (e) {
    console.error("Gagal mendapatkan token push:", e);
    alert(
      "Gagal mendapatkan token push. Pastikan HP terhubung internet dan projectId benar.",
    );
  }

  return token;
}
