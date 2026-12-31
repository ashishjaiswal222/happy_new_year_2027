/**
 * Resolve public assets safely under Vite's base './' (GitHub Pages subfolder safe).
 */
export function assetUrl(relativePath) {
  const base = import.meta.env.BASE_URL || './';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = String(relativePath || '').replace(/^\/+/, '');
  return `${cleanBase}${cleanPath}`;
}
