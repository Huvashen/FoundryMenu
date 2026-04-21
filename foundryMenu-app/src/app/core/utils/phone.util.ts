export function normalizePhoneNumber(input: string): string {
  const digits = input.replace(/\D/g, '');

  if (digits.startsWith('27')) {
    return digits;
  }

  if (digits.startsWith('0')) {
    return `27${digits.slice(1)}`;
  }

  return digits;
}

export function isValidSouthAfricanPhone(input: string): boolean {
  const normalized = normalizePhoneNumber(input);
  return /^27\d{9}$/.test(normalized);
}

export function formatSouthAfricanPhone(input: string): string {
  const normalized = normalizePhoneNumber(input);

  if (!/^27\d{9}$/.test(normalized)) {
    return input;
  }

  return `+${normalized}`;
}
