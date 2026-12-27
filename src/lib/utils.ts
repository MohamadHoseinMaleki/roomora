/** Small shared helpers. */

export function uid(): string {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

/** Convert latin digits in a number/string to Persian digits. */
export function faDigits(input: number | string): string {
  return String(input).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}

/** Format a number with up to `decimals` decimals, Persian digits, e.g. 4.50 -> ۴٫۵, 180 -> ۱۸۰ */
export function faNum(n: number, decimals = 2): string {
  const safe = Object.is(n, -0) ? 0 : n;
  const raw = safe.toFixed(decimals);
  const fixed = raw.includes('.') ? raw.replace(/\.?0+$/, '') : raw;
  return faDigits((fixed === '-0' ? '0' : fixed).replace('.', '٫'));
}

export function faDate(ts: number): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(ts));
  } catch {
    return faDigits(new Date(ts).toLocaleString());
  }
}

/** Trigger a browser download of text content. */
export function downloadText(filename: string, text: string, mime = 'application/json') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
