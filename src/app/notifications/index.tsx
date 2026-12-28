import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useStyles, useTheme } from "../../context/ThemeContext";
import {
  cancelDailyReminder,
  DailyReminderSchedule,
  formatReminderTime,
  getReminderDestinationLabel,
  loadDailyReminders,
  MAX_DAILY_REMINDERS,
  REMINDER_DESTINATIONS,
  ReminderTargetScreen,
  saveDailyReminders,
  scheduleDailyReminder,
} from "../../services/notificationService";

const PRESETS = [
  { label: "07:00", hour: 7, minute: 0 },
  { label: "12:00", hour: 12, minute: 0 },
  { label: "19:00", hour: 19, minute: 0 },
  { label: "21:00", hour: 21, minute: 0 },
];

type Feedback = {
  tipe: "sukses" | "error";
  teks: string;
};

export default function NotificationScheduleScreen() {
  const styles = useStyles();
  const { colors } = useTheme();

  const [reminders, setReminders] = useState<DailyReminderSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedHour, setSelectedHour] = useState(19);
  const [selectedMinute, setSelectedMinute] = useState(0);
  const [selectedTarget, setSelectedTarget] =
    useState<ReminderTargetScreen>("/quiz");
  const [label, setLabel] = useState("Waktunya latihan bahasa hari ini!");
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    loadDailyReminders()
      .then((data) => setReminders(data))
      .finally(() => setLoading(false));
  }, []);

  const isMaxReached = reminders.length >= MAX_DAILY_REMINDERS;

  const adjustHour = (delta: number) => {
    setSelectedHour((prev) => (prev + delta + 24) % 24);
  };

  const adjustMinute = (delta: number) => {
    setSelectedMinute((prev) => (prev + delta + 60) % 60);
  };

  const handleAddReminder = async () => {
    if (isMaxReached) {
      setFeedback({
        tipe: "error",
        teks: `Maksimal ${MAX_DAILY_REMINDERS} jadwal pengingat harian.`,
      });
      return;
    }

    const duplicate = reminders.some(
      (r) => r.hour === selectedHour && r.minute === selectedMinute,
    );
    if (duplicate) {
      setFeedback({
        tipe: "error",
        teks: `Jadwal jam ${formatReminderTime(selectedHour, selectedMinute)} sudah ada.`,
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      const newReminder: DailyReminderSchedule = {
        id: `${Date.now()}`,
        hour: selectedHour,
        minute: selectedMinute,
        label: label.trim() || "Waktunya belajar bahasa hari ini!",
        targetScreen: selectedTarget,
        enabled: true,
        notificationId: null,
      };

      const notificationId = await scheduleDailyReminder(newReminder);
      newReminder.notificationId = notificationId;

      const updated = [...reminders, newReminder].sort(
        (a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute),
      );

      setReminders(updated);
      await saveDailyReminders(updated);

      setFeedback({
        tipe: "sukses",
        teks: `Pengingat harian disetel pukul ${formatReminderTime(selectedHour, selectedMinute)} → ${getReminderDestinationLabel(selectedTarget)}.`,
      });
    } catch (error: any) {
      setFeedback({
        tipe: "error",
        teks: error?.message || "Gagal menambahkan jadwal pengingat.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleReminder = async (target: DailyReminderSchedule) => {
    setFeedback(null);
    const nextEnabled = !target.enabled;

    try {
      let nextNotificationId: string | null = null;
      if (nextEnabled) {
        nextNotificationId = await scheduleDailyReminder({
          ...target,
          enabled: true,
        });
      } else {
        await cancelDailyReminder(target.notificationId);
      }

      const updated = reminders.map((item) =>
        item.id === target.id
          ? {
              ...item,
              enabled: nextEnabled,
              notificationId: nextNotificationId,
            }
          : item,
      );

      setReminders(updated);
      await saveDailyReminders(updated);

      setFeedback({
        tipe: "sukses",
        teks: `Jadwal ${formatReminderTime(target.hour, target.minute)} ${nextEnabled ? "diaktifkan" : "dinonaktifkan"}.`,
      });
    } catch (error: any) {
      setFeedback({
        tipe: "error",
        teks: error?.message || "Gagal mengubah status jadwal.",
      });
    }
  };

  const executeDelete = async (target: DailyReminderSchedule) => {
    try {
      await cancelDailyReminder(target.notificationId);
      const updated = reminders.filter((item) => item.id !== target.id);
      setReminders(updated);
      await saveDailyReminders(updated);
      setFeedback({
        tipe: "sukses",
        teks: `Jadwal ${formatReminderTime(target.hour, target.minute)} dihapus.`,
      });
    } catch (error: any) {
      setFeedback({
        tipe: "error",
        teks: error?.message || "Gagal menghapus jadwal.",
      });
    }
  };

  const handleDeleteReminder = (target: DailyReminderSchedule) => {
    if (Platform.OS === "web") {
      if (
        window.confirm(
          `Hapus jadwal pukul ${formatReminderTime(target.hour, target.minute)}?`,
        )
      ) {
        executeDelete(target);
      }
      return;
    }

    Alert.alert(
      "Hapus Jadwal",
      `Hapus pengingat pukul ${formatReminderTime(target.hour, target.minute)}?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: () => executeDelete(target),
        },
      ],
    );
  };

  if (loading) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 6,
          }}
        >
          <Text style={[styles.headerTitle, { fontSize: 24 }]}>
            Pengingat Harian
          </Text>
          <View
            style={{
              backgroundColor: isMaxReached ? colors.wrongBg : colors.iconBg,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: isMaxReached ? colors.wrong : colors.primary,
            }}
          >
            <Text
              style={{
                fontWeight: "bold",
                fontSize: 12,
                color: isMaxReached ? colors.wrong : colors.primary,
              }}
            >
              {reminders.length} / {MAX_DAILY_REMINDERS} Jadwal
            </Text>
          </View>
        </View>
        <Text style={[styles.headerSubtitle, { marginBottom: 16 }]}>
          Atur jam belajar harianmu (maksimal {MAX_DAILY_REMINDERS} notifikasi per hari).
        </Text>

        {Platform.OS === "web" && (
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 12,
              padding: 12,
              borderWidth: 1,
              borderColor: colors.warning,
              marginBottom: 14,
            }}
          >
            <Text style={{ fontSize: 12, color: colors.warning }}>
              ℹ️ Di versi web, jadwal tetap tersimpan untuk pratinjau. Notifikasi otomatis sesuai jam berjalan di perangkat Android/iOS.
            </Text>
          </View>
        )}

        {/* Feedback Banner */}
        {feedback && (
          <View
            style={{
              backgroundColor:
                feedback.tipe === "error" ? colors.wrongBg : colors.correctBg,
              borderWidth: 1,
              borderColor:
                feedback.tipe === "error" ? colors.wrong : colors.primary,
              borderRadius: 12,
              padding: 12,
              marginBottom: 14,
            }}
          >
            <Text
              style={{
                color:
                  feedback.tipe === "error" ? colors.wrong : colors.primary,
                fontWeight: "600",
                textAlign: "center",
              }}
            >
              {feedback.teks}
            </Text>
          </View>
        )}

        {/* Card Tambah Jadwal */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 18,
            padding: 18,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 20,
            opacity: isMaxReached ? 0.65 : 1,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "bold",
              color: colors.text,
              marginBottom: 12,
            }}
          >
            ⏰ Tambah Jadwal Baru
          </Text>

          {/* Time Picker Stepper */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 14,
              gap: 16,
            }}
          >
            {/* Jam */}
            <View style={{ alignItems: "center" }}>
              <TouchableOpacity
                onPress={() => adjustHour(1)}
                disabled={isMaxReached}
                style={{
                  padding: 8,
                  borderRadius: 10,
                  backgroundColor: colors.iconBg,
                }}
              >
                <Ionicons name="chevron-up" size={22} color={colors.primary} />
              </TouchableOpacity>
              <Text
                style={{
                  fontSize: 36,
                  fontWeight: "bold",
                  color: colors.text,
                  marginVertical: 6,
                  minWidth: 56,
                  textAlign: "center",
                }}
              >
                {String(selectedHour).padStart(2, "0")}
              </Text>
              <TouchableOpacity
                onPress={() => adjustHour(-1)}
                disabled={isMaxReached}
                style={{
                  padding: 8,
                  borderRadius: 10,
                  backgroundColor: colors.iconBg,
                }}
              >
                <Ionicons
                  name="chevron-down"
                  size={22}
                  color={colors.primary}
                />
              </TouchableOpacity>
              <Text
                style={{
                  fontSize: 11,
                  color: colors.textMuted,
                  marginTop: 4,
                }}
              >
                Jam
              </Text>
            </View>

            <Text
              style={{
                fontSize: 34,
                fontWeight: "bold",
                color: colors.text,
                marginBottom: 20,
              }}
            >
              :
            </Text>

            {/* Menit */}
            <View style={{ alignItems: "center" }}>
              <TouchableOpacity
                onPress={() => adjustMinute(5)}
                disabled={isMaxReached}
                style={{
                  padding: 8,
                  borderRadius: 10,
                  backgroundColor: colors.iconBg,
                }}
              >
                <Ionicons name="chevron-up" size={22} color={colors.primary} />
              </TouchableOpacity>
              <Text
                style={{
                  fontSize: 36,
                  fontWeight: "bold",
                  color: colors.text,
                  marginVertical: 6,
                  minWidth: 56,
                  textAlign: "center",
                }}
              >
                {String(selectedMinute).padStart(2, "0")}
              </Text>
              <TouchableOpacity
                onPress={() => adjustMinute(-5)}
                disabled={isMaxReached}
                style={{
                  padding: 8,
                  borderRadius: 10,
                  backgroundColor: colors.iconBg,
                }}
              >
                <Ionicons
                  name="chevron-down"
                  size={22}
                  color={colors.primary}
                />
              </TouchableOpacity>
              <Text
                style={{
                  fontSize: 11,
                  color: colors.textMuted,
                  marginTop: 4,
                }}
              >
                Menit
              </Text>
            </View>
          </View>

          {/* Preset Cepat */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              gap: 8,
              marginBottom: 14,
            }}
          >
            {PRESETS.map((preset) => {
              const active =
                selectedHour === preset.hour &&
                selectedMinute === preset.minute;
              return (
                <TouchableOpacity
                  key={preset.label}
                  disabled={isMaxReached}
                  onPress={() => {
                    setSelectedHour(preset.hour);
                    setSelectedMinute(preset.minute);
                  }}
                  style={{
                    flex: 1,
                    paddingVertical: 8,
                    borderRadius: 10,
                    alignItems: "center",
                    backgroundColor: active ? colors.primary : colors.iconBg,
                    borderWidth: 1,
                    borderColor: active ? colors.primary : colors.border,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "700",
                      color: active ? colors.primaryText : colors.text,
                    }}
                  >
                    {preset.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Pilih Tujuan Saat Notifikasi Diketuk */}
          <Text
            style={{
              fontSize: 13,
              fontWeight: "600",
              color: colors.text,
              marginBottom: 8,
            }}
          >
            Tujuan saat notifikasi diketuk
          </Text>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 14,
            }}
          >
            {REMINDER_DESTINATIONS.map((dest) => {
              const active = selectedTarget === dest.route;
              return (
                <TouchableOpacity
                  key={dest.route}
                  disabled={isMaxReached}
                  onPress={() => setSelectedTarget(dest.route)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 10,
                    backgroundColor: active ? colors.primary : colors.iconBg,
                    borderWidth: 1,
                    borderColor: active ? colors.primary : colors.border,
                  }}
                >
                  <Ionicons
                    name={dest.icon as keyof typeof Ionicons.glyphMap}
                    size={15}
                    color={active ? colors.primaryText : colors.text}
                  />
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "600",
                      color: active ? colors.primaryText : colors.text,
                    }}
                  >
                    {dest.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Input Label */}
          <TextInput
            value={label}
            onChangeText={setLabel}
            editable={!isMaxReached}
            placeholder="Pesan pengingat (opsional)"
            placeholderTextColor={colors.textMuted}
            style={{
              backgroundColor:
                colors.background === "#e80b9b" ? "#F8F9FA" : colors.background,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 12,
              padding: 12,
              color: colors.text,
              marginBottom: 14,
            }}
          />

          <TouchableOpacity
            onPress={handleAddReminder}
            disabled={isMaxReached || submitting}
            style={{
              backgroundColor: isMaxReached ? colors.border : colors.primary,
              paddingVertical: 14,
              borderRadius: 12,
              alignItems: "center",
            }}
          >
            {submitting ? (
              <ActivityIndicator size="small" color={colors.primaryText} />
            ) : (
              <Text
                style={{
                  color: isMaxReached ? colors.textMuted : colors.primaryText,
                  fontWeight: "bold",
                  fontSize: 15,
                }}
              >
                {isMaxReached
                  ? `Batas Maksimal Tercapai (${MAX_DAILY_REMINDERS}/${MAX_DAILY_REMINDERS})`
                  : `+ Tambah Jadwal (${formatReminderTime(selectedHour, selectedMinute)})`}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Daftar Jadwal */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: "bold",
            color: colors.text,
            marginBottom: 10,
          }}
        >
          📋 Daftar Jadwal Kamu
        </Text>

        {reminders.length === 0 ? (
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              padding: 24,
              alignItems: "center",
              borderWidth: 1,
              borderColor: colors.border,
              marginBottom: 16,
            }}
          >
            <Ionicons
              name="alarm-outline"
              size={36}
              color={colors.textMuted}
              style={{ marginBottom: 8 }}
            />
            <Text style={{ color: colors.textMuted, textAlign: "center" }}>
              Belum ada jadwal pengingat harian. Tambah hingga{" "}
              {MAX_DAILY_REMINDERS} jadwal di atas.
            </Text>
          </View>
        ) : (
          reminders.map((item) => (
            <View
              key={item.id}
              style={{
                backgroundColor: colors.surface,
                borderRadius: 16,
                padding: 16,
                marginBottom: 12,
                borderWidth: 1.5,
                borderColor: item.enabled ? colors.primary : colors.border,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text
                  style={{
                    fontSize: 26,
                    fontWeight: "bold",
                    color: item.enabled ? colors.text : colors.textMuted,
                  }}
                >
                  {formatReminderTime(item.hour, item.minute)}
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    color: colors.textSecondary,
                    marginTop: 2,
                  }}
                >
                  {item.label}
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "600",
                    color: item.enabled ? colors.primary : colors.textMuted,
                    marginTop: 4,
                  }}
                >
                  {item.enabled ? "Aktif setiap hari" : "Nonaktif"} · Buka{" "}
                  {getReminderDestinationLabel(item.targetScreen)}
                </Text>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <Switch
                  value={item.enabled}
                  onValueChange={() => handleToggleReminder(item)}
                  trackColor={{
                    false: colors.border,
                    true: colors.primary,
                  }}
                />
                <TouchableOpacity
                  onPress={() => handleDeleteReminder(item)}
                  style={{
                    padding: 8,
                    borderRadius: 10,
                    backgroundColor: colors.wrongBg,
                  }}
                >
                  <Ionicons
                    name="trash-outline"
                    size={20}
                    color={colors.wrong}
                  />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
