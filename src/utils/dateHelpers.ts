// src/utils/dateHelpers.ts
// Date calculation helpers for renewal logic

import { addYears, differenceInDays, format, parseISO, isValid, isPast } from 'date-fns';
import { RenewalInfo, RenewalType, Vehicle, VehicleWithRenewals } from '../types';

export const RENEWAL_ALERT_DAYS = 7; // Notify this many days before expiry

/**
 * Given an original date string, compute the NEXT annual renewal date.
 * If the stored date is still in the future, that IS the next renewal.
 * If it has passed, keep adding years until it's in the future.
 */
export function getNextRenewalDate(dateStr: string): Date {
  const base = parseISO(dateStr);
  if (!isValid(base)) throw new Error(`Invalid date: ${dateStr}`);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let next = new Date(base);
  // Keep incrementing by 1 year until we find a future date
  while (next < today) {
    next = addYears(next, 1);
  }
  return next;
}

/**
 * Returns days until (positive) or days overdue (negative) for a given date.
 */
export function getDaysUntil(date: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return differenceInDays(date, today);
}

/**
 * Human-readable date format.
 */
export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'dd MMM yyyy');
  } catch {
    return dateStr;
  }
}

/**
 * Format a Date object.
 */
export function formatDateObj(date: Date): string {
  return format(date, 'dd MMM yyyy');
}

/**
 * Returns the ISO date string for a Date object (YYYY-MM-DD).
 */
export function toISODateString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

const RENEWAL_LABELS: Record<RenewalType, string> = {
  license: 'License',
  insurance: 'Insurance',
  eco: 'Eco Test',
};

/**
 * Build a RenewalInfo object for a given renewal type and date string.
 */
export function buildRenewalInfo(type: RenewalType, dateStr: string): RenewalInfo {
  const nextDate = getNextRenewalDate(dateStr);
  const daysUntil = getDaysUntil(nextDate);
  return {
    type,
    label: RENEWAL_LABELS[type],
    date: dateStr,
    nextDate: toISODateString(nextDate),
    daysUntil,
    isExpired: daysUntil < 0,
    isUrgent: daysUntil >= 0 && daysUntil <= RENEWAL_ALERT_DAYS,
  };
}

/**
 * Enrich a Vehicle with computed renewal info, sorted most urgent first.
 */
export function enrichVehicle(vehicle: Vehicle): VehicleWithRenewals {
  const renewals: RenewalInfo[] = [
    buildRenewalInfo('license', vehicle.licenseRenewalDate),
    buildRenewalInfo('insurance', vehicle.insuranceRenewalDate),
    buildRenewalInfo('eco', vehicle.ecoTestDate),
  ].sort((a, b) => a.daysUntil - b.daysUntil);

  const mostUrgentRenewal = renewals[0] ?? null;

  return { ...vehicle, renewals, mostUrgentRenewal };
}

/**
 * Sort vehicles: expired first, then by nearest upcoming renewal.
 */
export function sortVehiclesByUrgency(
  vehicles: VehicleWithRenewals[]
): VehicleWithRenewals[] {
  return [...vehicles].sort((a, b) => {
    const aDays = a.mostUrgentRenewal?.daysUntil ?? Infinity;
    const bDays = b.mostUrgentRenewal?.daysUntil ?? Infinity;
    return aDays - bDays;
  });
}

/**
 * Returns a color token for urgency.
 */
export function getUrgencyColor(daysUntil: number): string {
  if (daysUntil < 0) return '#FF3B30';      // Expired — red
  if (daysUntil <= 7) return '#FF9500';     // Urgent — orange
  if (daysUntil <= 30) return '#FFCC00';    // Soon — yellow
  return '#34C759';                          // Good — green
}

/**
 * Human-readable urgency label.
 */
export function getUrgencyLabel(daysUntil: number): string {
  if (daysUntil < 0) return `Expired ${Math.abs(daysUntil)}d ago`;
  if (daysUntil === 0) return 'Expires today!';
  if (daysUntil === 1) return 'Expires tomorrow!';
  if (daysUntil <= 7) return `${daysUntil} days left`;
  if (daysUntil <= 30) return `${daysUntil} days`;
  return `${daysUntil} days`;
}
