// src/utils/validation.ts
// Input validation helpers for Sri Lankan vehicle numbers and dates

/**
 * Sri Lankan vehicle number patterns:
 * - Old format: AB-1234 (province prefix + 4 digits)
 * - New format: WP ABC-1234 or WP-1234 (with province code)
 * - Trailer/special: T-1234
 * - Personal plates, embassy plates, etc.
 *
 * We support common formats:
 * 1. WP ABC-1234  (province + 3-letter series + 4 digits)
 * 2. WP-1234      (province + 4 digits)
 * 3. ABC-1234     (3 letters + 4 digits)
 * 4. AB-1234      (2 letters + 4 digits)
 * 5. 12-1234      (2 digit province + 4 digits)
 */
const SL_VEHICLE_NUMBER_PATTERNS = [
  // WP ABC-1234 or WP ABC 1234
  /^[A-Z]{2}\s[A-Z]{2,3}[-\s]\d{4}$/,
  // WP-1234 or WP 1234
  /^[A-Z]{2}[-\s]\d{4}$/,
  // ABC-1234 or ABC 1234
  /^[A-Z]{2,3}[-\s]\d{4}$/,
  // 12-1234 (digit province codes)
  /^\d{2}[-\s]\d{4}$/,
  // Single letter prefix like T-1234
  /^[A-Z][-\s]\d{4}$/,
];

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validates a Sri Lankan vehicle registration number.
 * Case-insensitive; we normalize to uppercase before matching.
 */
export function validateVehicleNumber(value: string): ValidationResult {
  if (!value || value.trim().length === 0) {
    return { isValid: false, error: 'Vehicle number is required.' };
  }

  const normalized = value.trim().toUpperCase();

  if (normalized.length < 4) {
    return {
      isValid: false,
      error: 'Vehicle number is too short.',
    };
  }

  if (normalized.length > 12) {
    return {
      isValid: false,
      error: 'Vehicle number is too long.',
    };
  }

  const isMatch = SL_VEHICLE_NUMBER_PATTERNS.some((pattern) =>
    pattern.test(normalized)
  );

  if (!isMatch) {
    return {
      isValid: false,
      error:
        'Invalid format. Try formats like: WP ABC-1234, WP-1234, or ABC-1234.',
    };
  }

  return { isValid: true };
}

/**
 * Normalizes a vehicle number to uppercase and replaces spaces with hyphens
 * in the digit section for consistency.
 */
export function normalizeVehicleNumber(value: string): string {
  return value.trim().toUpperCase();
}

/**
 * Validates that a date string is a valid date and not unreasonably far in the past.
 */
export function validateDate(
  value: string,
  label: string
): ValidationResult {
  if (!value) {
    return { isValid: false, error: `${label} is required.` };
  }

  const date = new Date(value);
  if (isNaN(date.getTime())) {
    return { isValid: false, error: `${label} is not a valid date.` };
  }

  // Warn if date is more than 5 years in the past (unlikely to be intentional)
  const fiveYearsAgo = new Date();
  fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5);
  if (date < fiveYearsAgo) {
    return {
      isValid: false,
      error: `${label} seems too far in the past. Please check the year.`,
    };
  }

  return { isValid: true };
}

export interface VehicleFormErrors {
  vehicleNumber?: string;
  licenseRenewalDate?: string;
  insuranceRenewalDate?: string;
  ecoTestDate?: string;
}

/**
 * Full form validation — returns an error map (empty = valid).
 */
export function validateVehicleForm(data: {
  vehicleNumber: string;
  licenseRenewalDate: string;
  insuranceRenewalDate: string;
  ecoTestDate: string;
}): VehicleFormErrors {
  const errors: VehicleFormErrors = {};

  const vnResult = validateVehicleNumber(data.vehicleNumber);
  if (!vnResult.isValid) errors.vehicleNumber = vnResult.error;

  const licResult = validateDate(data.licenseRenewalDate, 'License renewal date');
  if (!licResult.isValid) errors.licenseRenewalDate = licResult.error;

  const insResult = validateDate(data.insuranceRenewalDate, 'Insurance renewal date');
  if (!insResult.isValid) errors.insuranceRenewalDate = insResult.error;

  const ecoResult = validateDate(data.ecoTestDate, 'Eco test date');
  if (!ecoResult.isValid) errors.ecoTestDate = ecoResult.error;

  return errors;
}
