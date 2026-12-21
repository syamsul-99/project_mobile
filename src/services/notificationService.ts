import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Alert, Platform } from "react-native";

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
      sound: "default",
    });
  } catch (error) {
    console.log("Channel setup dilewati:", error);
  }
}

async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "web") {
    window.alert("Notifikasi hanya didukung di perangkat Android/iOS.");
    return false;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    Alert.alert("Izin Ditolak", "Aktifkan izin notifikasi di pengaturan HP.");
    return false;
  }

  return true;
}

export async function kirimNotifikasiInstan() {
  await setupAndroidChannel();
  if (!(await ensureNotificationPermission())) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Waktunya Belajar! 📚",
      body: "Ayo buka aplikasi dan selesaikan satu pelajaran hari ini.",
      sound: true,
      data: { type: "study_reminder", screen: "/quiz" },
    },
    trigger: null,
  });
}

export async function jadwalkanNotifikasiTertunda(
  detik: number = 5,
): Promise<string | null> {
  await setupAndroidChannel();
  if (!(await ensureNotificationPermission())) return null;

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Pengingat Belajar ⏰",
      body: `Notifikasi ini dijadwalkan ${detik} detik dari sekarang.`,
      sound: true,
      data: { type: "scheduled_reminder", screen: "/notifications" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: detik,
      channelId: "study-reminder",
    },
  });
}

export async function scheduleDailyLunchReminder(): Promise<string | null> {
  await setupAndroidChannel();
  if (!(await ensureNotificationPermission())) return null;

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Waktunya Belajar! 🍱",
      body: "Saatnya latihan bahasa Inggris hari ini. Jangan sampai terlewat!",
      sound: true,
      data: { promoCode: "BELAJAR99", screen: "/quiz" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 12,
      minute: 0,
      channelId: "study-reminder",
    },
  });
}

export async function batalkanNotifikasi(id: string) {
  await Notifications.cancelScheduledNotificationAsync(id);
  Alert.alert("Dibatalkan", "Notifikasi terjadwal berhasil dibatalkan.");
}

export async function hapusSemuaNotifikasi() {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.dismissAllNotificationsAsync();
  Alert.alert("Bersih", "Semua notifikasi telah dihapus.");
}

export async function registerForPushNotificationsAsync(): Promise<
  string | null
> {
  if (
    Platform.OS === "android" &&
    Constants.executionEnvironment === "storeClient"
  ) {
    Alert.alert(
      "Butuh Development Build",
      "Expo Go Android (SDK 53+) tidak mendukung push token jarak jauh. Jalankan lewat Development Build (expo-dev-client).",
    );
    return null;
  }

  if (Platform.OS === "web" || !Device.isDevice) {
    if (Platform.OS === "web") {
      window.alert("Gunakan perangkat fisik (HP) untuk mendapatkan Push Token.");
    } else {
      Alert.alert(
        "Perangkat Fisik Diperlukan",
        "Gunakan perangkat fisik (HP) untuk mendapatkan Push Token.",
      );
    }
    return null;
  }

  await setupAndroidChannel();
  if (!(await ensureNotificationPermission())) return null;

  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId;

  try {
    const tokenData = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );
    return tokenData.data;
  } catch (e: any) {
    console.error("Gagal mendapatkan token push:", e);
    Alert.alert(
      "Gagal Mendapatkan Token",
      e?.message ||
        "Pastikan HP terhubung internet dan konfigurasi Expo/EAS sudah benar.",
    );
    return null;
  }
}
