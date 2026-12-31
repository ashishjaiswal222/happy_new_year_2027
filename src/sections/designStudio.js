import { escapeHtml } from '../utils/device.js';
import { readStorage, writeStorage } from '../utils/storage.js';

/**
 * Feature 5 — Design Studio.
 * Original vector fashion mannequin with 4 couture silhouettes, colours, trims & crowns,
 * spotlight runway walk animation, PNG download, and Wish Book PDF integration.
 */
function buildOutfitSvg({ outfit, color, accent, accessory }) {
  let dressMarkup = '';
  if (outfit === 'saree') {
    dressMarkup = `
      <!-- Draped Royal Saree -->
      <path d="M126 118 L174 118 L166 154 L134 154 Z" fill="${color}" stroke="${accent}" stroke-width="2" />
      <path d="M132 154 L168 154 L190 302 L110 302 Z" fill="${color}" stroke="${accent}" stroke-width="2" />
      <path d="M126 118 Q158 175 186 248 L166 258 Q144 190 120 132 Z" fill="${accent}" opacity="0.38" />
      <path d="M124 118 Q160 172 192 252" fill="none" stroke="${accent}" stroke-width="3.5" />
      <line x1="112" y1="294" x2="188" y2="294" stroke="${accent}" stroke-width="4" />
    `;
  } else if (outfit === 'gown') {
    dressMarkup = `
      <!-- Flowing Runway Gown -->
      <path d="M128 118 L172 118 L162 162 L138 162 Z" fill="${color}" stroke="${accent}" stroke-width="2" />
      <path d="M138 162 L162 162 L212 312 Q150 326 88 312 Z" fill="${color}" stroke="${accent}" stroke-width="2.2" />
      <path d="M144 168 L130 310 M156 168 L170 310 M150 164 L150 315" stroke="${accent}" stroke-width="1.2" opacity="0.55" />
      <path d="M136 162 H164" stroke="${accent}" stroke-width="4" />
    `;
  } else if (outfit === 'blazer') {
    dressMarkup = `
      <!-- Editorial Runway Co-ord -->
      <path d="M114 118 L186 118 L176 196 L124 196 Z" fill="${color}" stroke="${accent}" stroke-width="2.2" />
      <path d="M134 118 L150 156 L166 118" fill="none" stroke="${accent}" stroke-width="2.5" />
      <path d="M128 196 L149 196 L144 306 L118 306 Z" fill="${color}" stroke="${accent}" stroke-width="1.8" />
      <path d="M151 196 L172 196 L182 306 L156 306 Z" fill="${color}" stroke="${accent}" stroke-width="1.8" />
      <circle cx="150" cy="172" r="3" fill="${accent}" />
      <circle cx="150" cy="184" r="3" fill="${accent}" />
    `;
  } else {
    dressMarkup = `
      <!-- Festive Indo-Western Cape Set -->
      <path d="M122 118 L178 118 L206 236 L172 222 L150 148 L128 222 L94 236 Z" fill="${accent}" opacity="0.34" stroke="${accent}" stroke-width="1.8" />
      <path d="M130 120 L170 120 L164 166 L136 166 Z" fill="${color}" stroke="${accent}" stroke-width="2" />
      <path d="M136 166 L164 166 L192 306 Q150 318 108 306 Z" fill="${color}" stroke="${accent}" stroke-width="2" />
    `;
  }

  let crownMarkup = '';
  if (accessory === 'tiara') {
    crownMarkup = `<path d="M134 74 L140 60 L146 69 L150 54 L154 69 L160 60 L166 74 Z" fill="${accent}" stroke="#fff8e3" stroke-width="1.2" />`;
  } else if (accessory === 'halo') {
    crownMarkup = `
      <ellipse cx="150" cy="64" rx="26" ry="8" fill="none" stroke="${accent}" stroke-width="2" />
      <path d="M150 45 L153 55 L163 58 L153 61 L150 71 L147 61 L137 58 L147 55 Z" fill="${accent}" />
    `;
  } else if (accessory === 'pearl') {
    crownMarkup = `
      <path d="M130 78 Q150 64 170 78" fill="none" stroke="#fffaf2" stroke-width="3" stroke-dasharray="4 4" stroke-linecap="round" />
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 360" width="300" height="360" role="img" aria-label="Custom couture runway look">
    <defs>
      <radialGradient id="dsGlow" cx="50%" cy="38%" r="55%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.24" />
        <stop offset="100%" stop-color="#0b1020" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect width="300" height="360" rx="20" fill="#0d1324" />
    <rect width="300" height="360" rx="20" fill="url(#dsGlow)" />
    <polygon points="90,0 210,0 280,360 20,360" fill="${accent}" opacity="0.06" />
    <!-- Minimalist editorial mannequin silhouette (no realistic face) -->
    <line x1="150" y1="312" x2="150" y2="338" stroke="${accent}" stroke-width="3" opacity="0.7" />
    <ellipse cx="150" cy="340" rx="48" ry="8" fill="${accent}" opacity="0.26" />
    <ellipse cx="150" cy="88" rx="18" ry="22" fill="#e6dcd0" stroke="${accent}" stroke-width="1.5" />
    <rect x="143" y="108" width="14" height="14" rx="4" fill="#d9cdc0" />
    ${dressMarkup}
    ${crownMarkup}
  </svg>`;
}

export function createDesignStudioSection() {
  let root = null;
  let state = {
    outfit: 'saree',
    color: '#8ED3D0',
    accent: '#e6c889',
    accessory: 'tiara',
  };
  let savedPdfLook = null;
  let onDesignChangeCb = null;

  function renderSvgToPngDataUrl(svgString) {
    return new Promise((resolve, reject) => {
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 600;
        canvas.height = 720;
        const c = canvas.getContext('2d');
        c.drawImage(img, 0, 0, 600, 720);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  function mount(container, ctx) {
    const { config, audio, toast, onDesignLookChange } = ctx;
    const c = config.designStudio;
    const storageKey = config.storageKeys?.designLook || 'ny2027_design_look_v1';
    onDesignChangeCb = onDesignLookChange;

    const existing = readStorage(storageKey, null);
    if (existing && existing.image) {
      savedPdfLook = existing;
      onDesignChangeCb?.(savedPdfLook);
    }

    root = document.createElement('section');
    root.id = 'screen-design-studio';
    root.className = 'screen screen--design-studio';
    root.hidden = true;

    root.innerHTML = `
      <div class="screen-inner">
        <div class="section-header">
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h2 class="section-title">${escapeHtml(c.heading)}</h2>
          <p class="section-sub">${escapeHtml(c.subtext)}</p>
        </div>

        <div class="ds-layout">
          <div class="ds-stage" id="ds-stage">
            <div class="ds-mannequin" id="ds-mannequin"></div>
            <div class="ds-runway-floor" aria-hidden="true"></div>
            <p class="ds-look-caption" id="ds-look-caption"></p>
          </div>

          <div class="ds-controls">
            <div>
              <span class="field-label">${escapeHtml(c.labels.outfit)}</span>
              <div class="ds-chip-row" data-group="outfit">
                ${c.outfits
                  .map(
                    (o, i) =>
                      `<button type="button" class="cat-chip ${i === 0 ? 'is-selected' : ''}" data-outfit="${escapeHtml(o.id)}">${escapeHtml(o.name)}</button>`
                  )
                  .join('')}
              </div>
            </div>

            <div>
              <span class="field-label">${escapeHtml(c.labels.color)}</span>
              <div class="ds-swatch-row" data-group="color">
                ${c.colors
                  .map(
                    (sw, i) =>
                      `<button type="button" class="rangoli-swatch ${i === 0 ? 'is-selected' : ''}" style="--sw:${escapeHtml(sw.hex)}" data-color="${escapeHtml(sw.hex)}" title="${escapeHtml(sw.name)}" aria-label="${escapeHtml(sw.name)}"></button>`
                  )
                  .join('')}
              </div>
            </div>

            <div>
              <span class="field-label">${escapeHtml(c.labels.accent)}</span>
              <div class="ds-swatch-row" data-group="accent">
                ${c.accents
                  .map(
                    (sw, i) =>
                      `<button type="button" class="rangoli-swatch ${i === 0 ? 'is-selected' : ''}" style="--sw:${escapeHtml(sw.hex)}" data-accent="${escapeHtml(sw.hex)}" title="${escapeHtml(sw.name)}" aria-label="${escapeHtml(sw.name)}"></button>`
                  )
                  .join('')}
              </div>
            </div>

            <div>
              <span class="field-label">${escapeHtml(c.labels.accessory)}</span>
              <div class="ds-chip-row" data-group="accessory">
                ${c.accessories
                  .map(
                    (a, i) =>
                      `<button type="button" class="cat-chip ${i === 0 ? 'is-selected' : ''}" data-accessory="${escapeHtml(a.id)}">${escapeHtml(a.name)}</button>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="ds-actions">
              <button type="button" class="btn btn-primary" id="ds-walk-btn">${escapeHtml(c.labels.walk)}</button>
              <button type="button" class="btn btn-ghost" id="ds-save-btn">${escapeHtml(c.labels.saveImage)}</button>
              <button type="button" class="btn btn-ghost" id="ds-pdf-btn">${escapeHtml(c.labels.addToPdf)}</button>
            </div>
            <p class="rangoli-pdf-badge" id="ds-pdf-badge" ${savedPdfLook ? '' : 'hidden'}>${escapeHtml(c.savedBadge)}</p>
          </div>
        </div>
      </div>
    `;

    container.appendChild(root);

    const mannequinEl = root.querySelector('#ds-mannequin');
    const stageEl = root.querySelector('#ds-stage');
    const captionEl = root.querySelector('#ds-look-caption');
    const badgeEl = root.querySelector('#ds-pdf-badge');

    function currentCaption() {
      const outfitName = c.outfits.find((o) => o.id === state.outfit)?.name || '';
      const colorName = c.colors.find((x) => x.hex === state.color)?.name || '';
      const accName = c.accessories.find((a) => a.id === state.accessory)?.name || '';
      return `${outfitName} · ${colorName} · ${accName}`;
    }

    function refreshPreview() {
      mannequinEl.innerHTML = buildOutfitSvg(state);
      captionEl.textContent = currentCaption();
    }

    root.querySelectorAll('[data-outfit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.sfx.softClick();
        state.outfit = btn.dataset.outfit;
        root.querySelectorAll('[data-outfit]').forEach((b) => b.classList.toggle('is-selected', b === btn));
        refreshPreview();
      });
    });

    root.querySelectorAll('[data-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.sfx.softClick();
        state.color = btn.dataset.color;
        root.querySelectorAll('[data-color]').forEach((b) => b.classList.toggle('is-selected', b === btn));
        refreshPreview();
      });
    });

    root.querySelectorAll('[data-accent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.sfx.softClick();
        state.accent = btn.dataset.accent;
        root.querySelectorAll('[data-accent]').forEach((b) => b.classList.toggle('is-selected', b === btn));
        refreshPreview();
      });
    });

    root.querySelectorAll('[data-accessory]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.sfx.softClick();
        state.accessory = btn.dataset.accessory;
        root.querySelectorAll('[data-accessory]').forEach((b) => b.classList.toggle('is-selected', b === btn));
        refreshPreview();
      });
    });

    root.querySelector('#ds-walk-btn').addEventListener('click', () => {
      audio.sfx.crownDrop();
      stageEl.classList.remove('is-walking');
      void stageEl.offsetWidth;
      stageEl.classList.add('is-walking');
    });

    root.querySelector('#ds-save-btn').addEventListener('click', async () => {
      audio.sfx.softClick();
      const png = await renderSvgToPngDataUrl(buildOutfitSvg(state));
      const a = document.createElement('a');
      a.href = png;
      a.download = 'my-2027-design-look.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast(c.savedToast);
    });

    root.querySelector('#ds-pdf-btn').addEventListener('click', async () => {
      audio.sfx.trophyGleam();
      const image = await renderSvgToPngDataUrl(buildOutfitSvg(state));
      savedPdfLook = { image, caption: currentCaption() };
      writeStorage(storageKey, savedPdfLook);
      if (badgeEl) badgeEl.hidden = false;
      onDesignChangeCb?.(savedPdfLook);
      toast(c.addedToast);
    });

    refreshPreview();
  }

  function show() {
    if (root) root.hidden = false;
  }

  function hide() {
    if (root) root.hidden = true;
  }

  function destroy() {
    root?.remove();
    root = null;
  }

  return { id: 'designStudio', mount, show, hide, destroy };
}
