const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatMeters(value: number, fractionDigits = 1): string {
  return `${toPersianDigits(value.toFixed(fractionDigits).replace('.', '٫'))} متر`;
}

export function formatArea(width: number, length: number): string {
  const area = width * length;
  return `${toPersianDigits(area.toFixed(1).replace('.', '٫'))} مترمربع`;
}

export function formatVolume(width: number, length: number, height: number): string {
  const vol = width * length * height;
  return `${toPersianDigits(vol.toFixed(1).replace('.', '٫'))} مترمکعب`;
}

export function formatDegrees(degrees: number): string {
  const normalized = ((Math.round(degrees) % 360) + 360) % 360;
  return `${toPersianDigits(normalized)}°`;
}

export function formatNumberFa(value: number): string {
  return toPersianDigits(value);
}

export function formatDateFa(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
