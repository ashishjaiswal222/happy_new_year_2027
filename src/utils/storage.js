/**
 * Safe localStorage wrapper with in-memory fallback for restricted/private modes.
 */
const memoryFallback = new Map();

export function readStorage(key, fallbackValue) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallbackValue;
    return JSON.parse(raw);
  } catch {
    return memoryFallback.has(key) ? memoryFallback.get(key) : fallbackValue;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    memoryFallback.set(key, value);
    return false;
  }
}
