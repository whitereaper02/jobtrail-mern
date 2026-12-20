import { ApiError } from './ApiError.js';

/**
 * Validates that an optional URL string uses http or https.
 */
export function isValidHttpUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validates and normalizes incoming application payload fields before persistence.
 */
export function validateApplicationPayload(payload, { isPartial = false } = {}) {
  const errors = [];

  if (!isPartial || payload.company !== undefined) {
    if (typeof payload.company !== 'string' || !payload.company.trim()) {
      errors.push({ field: 'company', message: 'Company name is required.' });
    }
  }

  if (!isPartial || payload.role !== undefined) {
    if (typeof payload.role !== 'string' || !payload.role.trim()) {
      errors.push({ field: 'role', message: 'Job role is required.' });
    }
  }

  if (payload.jobUrl && !isValidHttpUrl(payload.jobUrl.trim())) {
    errors.push({
      field: 'jobUrl',
      message: 'Job URL must start with http:// or https://.',
    });
  }

  const salaryMin =
    payload.salaryMin === '' || payload.salaryMin === null || payload.salaryMin === undefined
      ? undefined
      : Number(payload.salaryMin);
  const salaryMax =
    payload.salaryMax === '' || payload.salaryMax === null || payload.salaryMax === undefined
      ? undefined
      : Number(payload.salaryMax);

  if (salaryMin !== undefined && (Number.isNaN(salaryMin) || salaryMin < 0)) {
    errors.push({
      field: 'salaryMin',
      message: 'Minimum salary must be a non-negative number.',
    });
  }

  if (salaryMax !== undefined && (Number.isNaN(salaryMax) || salaryMax < 0)) {
    errors.push({
      field: 'salaryMax',
      message: 'Maximum salary must be a non-negative number.',
    });
  }

  if (
    salaryMin !== undefined &&
    salaryMax !== undefined &&
    !Number.isNaN(salaryMin) &&
    !Number.isNaN(salaryMax) &&
    salaryMin > salaryMax
  ) {
    errors.push({
      field: 'salaryMax',
      message: 'Maximum salary must be greater than or equal to minimum salary.',
    });
  }

  if (errors.length > 0) {
    throw new ApiError(400, 'Validation failed.', errors);
  }
}

/**
 * Escapes special regex characters for safe substring search queries.
 */
export function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
