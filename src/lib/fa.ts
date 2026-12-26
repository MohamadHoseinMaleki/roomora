const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/** تبدیل ارقام لاتین به فارسی */
export function toFaDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)] ?? d);
}

/** عدد فارسی با رقم اعشار کنترل‌شده؛ مثل ۰٫۵ */
export function faNumber(value: number, decimals = 1): string {
  const fixed = value.toFixed(decimals).replace(/\.?0+$/, '');
  return toFaDigits(fixed).replace('.', '٫');
}

/** نمایش متر فارسی؛ مثل «۶ متر» یا «۴٫۵ متر» */
export function faMeters(value: number): string {
  return `${faNumber(value, 2)} متر`;
}

/** تاریخ فارسی خوانا برای لیست پروژه‌ها */
export function faDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return iso;
  }
}
