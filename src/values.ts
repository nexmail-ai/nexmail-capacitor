/** The JSON of an app's properties, or null when JSON cannot hold them. */
export function toJson(properties: Record<string, unknown>): string | null {
  try {
    return JSON.stringify(properties, (_key, value: unknown) => {
      const lost =
        typeof value === 'bigint' ||
        typeof value === 'function' ||
        typeof value === 'symbol' ||
        (typeof value === 'number' && !Number.isFinite(value));
      if (lost) throw new TypeError('not JSON');
      return value;
    });
  } catch {
    return null;
  }
}

/** Plain JavaScript can pass anything, and the native side takes only text. */
export function toText(value: unknown): string | null {
  if (typeof value === 'number') return String(value);
  return typeof value === 'string' ? value : null;
}
