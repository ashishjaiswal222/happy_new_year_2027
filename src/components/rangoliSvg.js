/**
 * Original procedural SVG rangoli motifs (lightweight, crisp at any DPI, PDF-safe).
 */
export function createRangoliSvg({
  size = 220,
  primary = '#8ED3D0',
  secondary = '#e6c889',
  accent = '#f3b8c8',
  opacity = 0.28,
  petals = 12,
  className = '',
} = {}) {
  const cx = 100;
  const cy = 100;
  const outerPetals = [];
  const innerPetals = [];
  const dots = [];

  for (let i = 0; i < petals; i++) {
    const angle = (360 / petals) * i;
    outerPetals.push(
      `<path d="M ${cx} ${cy - 28} C ${cx + 12} ${cy - 48}, ${cx + 13} ${cy - 70}, ${cx} ${cy - 86} C ${cx - 13} ${cy - 70}, ${cx - 12} ${cy - 48}, ${cx} ${cy - 28} Z" fill="none" stroke="${i % 2 === 0 ? primary : secondary}" stroke-width="1.2" transform="rotate(${angle} ${cx} ${cy})" />`
    );
    innerPetals.push(
      `<path d="M ${cx} ${cy - 14} Q ${cx + 10} ${cy - 32} ${cx} ${cy - 46} Q ${cx - 10} ${cy - 32} ${cx} ${cy - 14} Z" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-width="0.9" transform="rotate(${angle + 180 / petals} ${cx} ${cy})" />`
    );
    const rad = ((angle + 180 / petals) * Math.PI) / 180;
    const dx = cx + Math.sin(rad) * 92;
    const dy = cy - Math.cos(rad) * 92;
    dots.push(`<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="2.2" fill="${secondary}" />`);
  }

  return `<svg class="rangoli-motif ${className}" width="${size}" height="${size}" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" style="opacity:${opacity}" aria-hidden="true">
    <circle cx="${cx}" cy="${cy}" r="96" stroke="${secondary}" stroke-width="0.8" stroke-dasharray="3 5" />
    <circle cx="${cx}" cy="${cy}" r="74" stroke="${primary}" stroke-width="0.7" opacity="0.7" />
    <circle cx="${cx}" cy="${cy}" r="48" stroke="${accent}" stroke-width="0.8" opacity="0.8" />
    ${outerPetals.join('')}
    ${innerPetals.join('')}
    ${dots.join('')}
    <circle cx="${cx}" cy="${cy}" r="11" fill="none" stroke="${secondary}" stroke-width="1.3" />
    <circle cx="${cx}" cy="${cy}" r="4" fill="${primary}" />
  </svg>`;
}

export function createRangoliDividerSvg({
  primary = '#8ED3D0',
  secondary = '#e6c889',
  accent = '#f3b8c8',
  width = 240,
} = {}) {
  return `<svg class="rangoli-divider" width="${width}" height="28" viewBox="0 0 240 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <line x1="6" y1="14" x2="90" y2="14" stroke="${secondary}" stroke-width="1" opacity="0.65" />
    <line x1="150" y1="14" x2="234" y2="14" stroke="${secondary}" stroke-width="1" opacity="0.65" />
    <circle cx="96" cy="14" r="2.2" fill="${primary}" />
    <circle cx="144" cy="14" r="2.2" fill="${primary}" />
    <path d="M120 3 L130 14 L120 25 L110 14 Z" stroke="${secondary}" stroke-width="1.2" fill="${accent}" fill-opacity="0.22" />
    <path d="M104 14 Q112 7 120 14 Q112 21 104 14 Z" stroke="${primary}" stroke-width="0.9" fill="none" />
    <path d="M136 14 Q128 7 120 14 Q128 21 136 14 Z" stroke="${primary}" stroke-width="0.9" fill="none" />
    <circle cx="120" cy="14" r="2.5" fill="${secondary}" />
  </svg>`;
}
