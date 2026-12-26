let exporter: (() => string) | null = null;

/** توسط مؤلفه ExporterRegistrar داخل Canvas ثبت می‌شود */
export function registerSceneExporter(fn: (() => string) | null): void {
  exporter = fn;
}

/** خروجی PNG از صحنه فعلی؛ در صورت آماده نبودن Canvas مقدار null برمی‌گرداند */
export function exportSceneAsPNG(): string | null {
  if (!exporter) return null;
  try {
    return exporter();
  } catch {
    return null;
  }
}
