import { assetUrl } from '../utils/assets.js';
import { escapeHtml } from '../utils/device.js';
import { readStorage, writeStorage } from '../utils/storage.js';

/**
 * Phase 2 — 3D-style Trophy Shelf with clickable spinning trophies, story modal,
 * and a glowing empty "2027" trophy that engraves her goal into localStorage + PDF.
 */
function buildTrophySvg(color = '#e6c889', isGlowingEmpty = false) {
  const stroke = isGlowingEmpty ? '#8ED3D0' : color;
  const fillGradId = `tg_${Math.random().toString(36).slice(2, 7)}`;
  return `<svg class="trophy-svg ${isGlowingEmpty ? 'trophy-svg--empty' : ''}" viewBox="0 0 120 150" width="96" height="120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="${fillGradId}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fff8e3" stop-opacity="${isGlowingEmpty ? '0.45' : '0.92'}" />
        <stop offset="50%" stop-color="${stroke}" stop-opacity="${isGlowingEmpty ? '0.32' : '0.98'}" />
        <stop offset="100%" stop-color="#7c5b22" stop-opacity="${isGlowingEmpty ? '0.45' : '0.95'}" />
      </linearGradient>
    </defs>
    <path d="M24 26 H96 V58 C96 82 78 96 60 96 C42 96 24 82 24 58 Z" fill="url(#${fillGradId})" stroke="${stroke}" stroke-width="3" />
    <path d="M24 34 C8 34 6 58 24 68" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round" />
    <path d="M96 34 C112 34 114 58 96 68" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round" />
    <rect x="52" y="96" width="16" height="22" rx="3" fill="${stroke}" opacity="${isGlowingEmpty ? '0.55' : '0.95'}" />
    <path d="M36 118 H84 L92 134 H28 Z" fill="#2b2233" stroke="${stroke}" stroke-width="2.2" />
    <rect x="38" y="122" width="44" height="8" rx="2" fill="${stroke}" opacity="0.88" />
    ${isGlowingEmpty ? `<path d="M60 44 L64 55 L76 56 L66 64 L69 75 L60 69 L51 75 L54 64 L44 56 L56 55 Z" fill="#fff7df" opacity="0.9"/>` : ''}
  </svg>`;
}

export function createTrophyShelfSection() {
  let root = null;
  let engravedWish = '';
  let onTrophyWishChangeCb = null;

  function openStoryModal(trophy, closeLabel) {
    const existing = document.getElementById('trophy-modal');
    existing?.remove();

    const photoHtml = trophy.photo
      ? `<div class="trophy-modal-photo"><img src="${escapeHtml(assetUrl(trophy.photo))}" alt="${escapeHtml(trophy.title)}" /></div>`
      : `<div class="trophy-modal-visual">${buildTrophySvg(trophy.color, false)}</div>`;

    const modal = document.createElement('div');
    modal.id = 'trophy-modal';
    modal.className = 'lightbox is-open';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="lightbox-card trophy-modal-card" role="document">
        <button type="button" class="lightbox-close" aria-label="${escapeHtml(closeLabel)}">×</button>
        ${photoHtml}
        <p class="trophy-modal-year">${escapeHtml(trophy.year || '')}</p>
        <h3 class="trophy-modal-title">${escapeHtml(trophy.title)}</h3>
        <p class="trophy-modal-sub">${escapeHtml(trophy.subtitle || '')}</p>
        <p class="trophy-modal-story">${escapeHtml(trophy.story || '')}</p>
      </div>
    `;
    document.body.appendChild(modal);

    const close = () => modal.remove();
    modal.querySelector('.lightbox-close').addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
  }

  function mount(container, ctx) {
    const { config, audio, toast, onTrophyWishChange } = ctx;
    const c = config.trophyShelf;
    const storageKey = config.storageKeys?.trophyWish || 'ny2027_trophy_2027_v1';
    onTrophyWishChangeCb = onTrophyWishChange;

    engravedWish = readStorage(storageKey, '') || '';
    if (typeof engravedWish !== 'string') engravedWish = '';

    root = document.createElement('section');
    root.id = 'screen-trophy-shelf';
    root.className = 'screen screen--trophy-shelf';
    root.hidden = true;

    const trophiesHtml = c.trophies
      .map(
        (t) => `
        <button type="button" class="trophy-pedestal" data-trophy-id="${escapeHtml(t.id)}" style="--trophy-accent:${escapeHtml(t.color)}">
          <div class="trophy-spin-wrap">${
            t.photo
              ? `<div class="trophy-thumb-wrap"><img src="${escapeHtml(assetUrl(t.photo))}" alt="${escapeHtml(t.title)}" loading="lazy" /></div>`
              : buildTrophySvg(t.color, false)
          }</div>
          <span class="trophy-plaque">
            <span class="trophy-plaque-year">${escapeHtml(t.year)}</span>
            <strong class="trophy-plaque-title">${escapeHtml(t.title)}</strong>
          </span>
        </button>`
      )
      .join('');

    root.innerHTML = `
      <div class="screen-inner">
        <div class="section-header">
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h2 class="section-title">${escapeHtml(c.heading)}</h2>
          <p class="section-sub">${escapeHtml(c.subtext)}</p>
        </div>

        <div class="shelf-stage">
          <div class="trophy-row">${trophiesHtml}
            <div class="trophy-pedestal trophy-pedestal--future" id="trophy-2027-card">
              <div class="trophy-spin-wrap" id="trophy-2027-spin">${buildTrophySvg('#8ED3D0', true)}</div>
              <span class="trophy-plaque trophy-plaque--future">
                <span class="trophy-plaque-year">${escapeHtml(c.emptyTrophyTitle)}</span>
                <strong class="trophy-plaque-title" id="trophy-2027-plaque">${escapeHtml(engravedWish || c.emptyTrophyLabel)}</strong>
              </span>
            </div>
          </div>
          <div class="shelf-plank" aria-hidden="true"></div>
        </div>

        <form class="engrave-card" id="engrave-form" novalidate>
          <label class="field-label" for="engrave-input">${escapeHtml(c.emptyTrophyPrompt)}</label>
          <div class="engrave-row">
            <input
              id="engrave-input"
              type="text"
              class="engrave-input"
              maxlength="120"
              value="${escapeHtml(engravedWish)}"
              placeholder="${escapeHtml(c.engravePlaceholder)}"
            />
            <button type="submit" class="btn btn-primary" id="engrave-btn">
              ${escapeHtml(engravedWish ? c.engraveUpdateButton : c.engraveButton)} ✨
            </button>
          </div>
          <p class="engrave-note">${escapeHtml(c.engravedPdfNote)}</p>
          <p class="wish-error" id="engrave-error" role="alert"></p>
        </form>
      </div>
    `;

    container.appendChild(root);

    // Clicking existing trophies spins them & opens story card
    root.querySelectorAll('[data-trophy-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const trophy = c.trophies.find((item) => item.id === btn.dataset.trophyId);
        if (!trophy) return;
        audio.sfx.trophyGleam();
        const spinner = btn.querySelector('.trophy-spin-wrap');
        spinner?.classList.remove('is-spinning');
        void spinner?.offsetWidth;
        spinner?.classList.add('is-spinning');
        setTimeout(() => openStoryModal(trophy, c.closeModalLabel), 320);
      });
    });

    // Engraving the glowing 2027 trophy
    root.querySelector('#engrave-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = root.querySelector('#engrave-input');
      const errorEl = root.querySelector('#engrave-error');
      const plaque = root.querySelector('#trophy-2027-plaque');
      const spin = root.querySelector('#trophy-2027-spin');
      const btn = root.querySelector('#engrave-btn');
      const value = input.value.trim();

      if (!value) {
        errorEl.textContent = c.engraveValidation;
        input.focus();
        return;
      }

      errorEl.textContent = '';
      engravedWish = value;
      writeStorage(storageKey, engravedWish);
      plaque.textContent = engravedWish;
      btn.textContent = `${c.engraveUpdateButton} ✨`;

      spin.classList.remove('is-spinning');
      void spin.offsetWidth;
      spin.classList.add('is-spinning');

      audio.sfx.trophyGleam();
      toast(c.engraveToast);
      onTrophyWishChangeCb?.(engravedWish);
    });

    onTrophyWishChangeCb?.(engravedWish);
  }

  function getTrophyWish() {
    return engravedWish;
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

  return { id: 'trophyShelf', mount, show, hide, getTrophyWish, destroy };
}
