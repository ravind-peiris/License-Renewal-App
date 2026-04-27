// src/services/notificationService.ts
// Local push notification scheduling for vehicle renewals

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Vehicle, RenewalType } from '../types';
import { buildRenewalInfo, RENEWAL_ALERT_DAYS } from '../utils/dateHelpers';
import { parseISO, subDays, format } from 'date-fns';

// Configure how notifications appear when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const CHANNEL_ID = 'vehicle-reminders';

const RENEWAL_LABELS: Record<RenewalType, string> = {
  license: 'License',
  insurance: 'Insurance',
  eco: 'Eco Test',
};

/**
 * Request notification permissions. Returns true if granted.
 * Should be called once at app startup.
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  // Android 13+ requires explicit permission
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Vehicle Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF9500',
      description: 'Reminders for vehicle license, insurance, and eco test renewals.',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === 'granted';
}

/**
 * Build a unique notification identifier for a vehicle + renewal type.
 * This ensures we can cancel/replace specific notifications.
 */
function notificationId(vehicleId: string, type: RenewalType): string {
  return `vehicle-${vehicleId}-${type}`;
}

/**
 * Schedule (or reschedule) a single renewal notification.
 * Fires 7 days before the next renewal date at 9:00 AM local time.
 * If the alert time is in the past, no notification is scheduled.
 */
async function scheduleRenewalNotification(
  vehicle: Vehicle,
  type: RenewalType,
  dateStr: string
): Promise<void> {
  const renewal = buildRenewalInfo(type, dateStr);
  const nextRenewal = parseISO(renewal.nextDate);

  // Schedule notification 7 days before renewal
  const alertDate = subDays(nextRenewal, RENEWAL_ALERT_DAYS);
  alertDate.setHours(9, 0, 0, 0); // 9:00 AM

  const now = new Date();

  // Don't schedule if alert time has already passed
  if (alertDate <= now) {
    console.log(
      `[Notifications] Skipping past alert for ${vehicle.vehicleNumber} ${type}`
    );
    return;
  }

  const id = notificationId(vehicle.id, type);

  // Cancel any existing notification for this vehicle + type first
  await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});

  const label = RENEWAL_LABELS[type];
  const expiryFormatted = format(nextRenewal, 'dd MMM yyyy');

  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: {
      title: `🚗 ${label} Renewal Due Soon`,
      body: `${vehicle.vehicleNumber} — ${label} expires on ${expiryFormatted}. Renew within ${RENEWAL_ALERT_DAYS} days.`,
      data: {
        vehicleId: vehicle.id,
        vehicleNumber: vehicle.vehicleNumber,
        renewalType: type,
        expiryDate: renewal.nextDate,
      },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: alertDate,
    },
  });

  console.log(
    `[Notifications] Scheduled ${type} reminder for ${vehicle.vehicleNumber} on ${format(alertDate, 'dd MMM yyyy HH:mm')}`
  );
}

/**
 * Schedule all three renewal notifications for a vehicle.
 * Safe to call on add or update.
 */
export async function scheduleVehicleNotifications(
  vehicle: Vehicle
): Promise<void> {
  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      console.warn('[Notifications] Permission not granted — skipping.');
      return;
    }

    await Promise.all([
      scheduleRenewalNotification(vehicle, 'license', vehicle.licenseRenewalDate),
      scheduleRenewalNotification(vehicle, 'insurance', vehicle.insuranceRenewalDate),
      scheduleRenewalNotification(vehicle, 'eco', vehicle.ecoTestDate),
    ]);
  } catch (error) {
    console.error('[Notifications] Failed to schedule notifications:', error);
  }
}

/**
 * Cancel all scheduled notifications for a vehicle (used on delete).
 */
export async function cancelVehicleNotifications(vehicleId: string): Promise<void> {
  const types: RenewalType[] = ['license', 'insurance', 'eco'];
  await Promise.all(
    types.map((type) =>
      Notifications.cancelScheduledNotificationAsync(
        notificationId(vehicleId, type)
      ).catch(() => {})
    )
  );
}

/**
 * Reschedule ALL notifications for ALL vehicles.
 * Call this when the app restarts to ensure notifications survive kills.
 */
export async function rescheduleAllNotifications(
  vehicles: Vehicle[]
): Promise<void> {
  console.log(
    `[Notifications] Rescheduling notifications for ${vehicles.length} vehicles...`
  );
  await Promise.all(vehicles.map(scheduleVehicleNotifications));
}
