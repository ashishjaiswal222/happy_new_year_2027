import { mountWishJarScene } from '../scenes/wishJarScene.js';
import { readStorage, writeStorage } from '../utils/storage.js';
import { escapeHtml, formatShortDate, prefersReducedMotion } from '../utils/device.js';

/**
 * Screen 5 — Wish Jar: category chips, wish text, optional emoji,
 * origami star fold + arc drop into 3D glass jar, edit/delete list, localStorage persistence.
 */
export function createWishJarSection() {
  let root = null;
  let jarScene = null;
  let wishes = [];
  let selectedCategory = '';
  let selectedEmoji = '';
  let editingId = null;
  let onWishesChangeCb = null;

  function loadWishes(storageKey) {
    const saved = readStorage(storageKey, []);
    return Array.isArray(saved) ? saved : [];
  }

  function saveWishes(storageKey) {
    writeStorage(storageKey, wishes);
    jarScene?.syncStars(wishes);
    onWishesChangeCb?.([...wishes]);
  }

  function getCategory(config, id) {
    return (
      config.wishJar.categories.find((c) => c.id === id) ||
      config.wishJar.categories[0] || { id: 'other', label: 'Wish', color: '#8ED3D0', icon: '✨' }
    );
  }

  function animateFoldedStar(fromEl, toEl, color) {
    if (!fromEl || !toEl || prefersReducedMotion()) return;
    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();

    const star = document.createElement('div');
    star.className = 'flying-star';
    star.innerHTML = `<svg viewBox="0 0 40 40" width="34" height="34" xmlns="http://www.w3.org/2000/svg">
      <polygon points="20,2 25,14 38,15 28,24 31,37 20,30 9,37 12,24 2,15 15,14" fill="${color}" stroke="#fff8e1" stroke-width="1.5" />
    </svg>`;
    const startX = fromRect.left + fromRect.width / 2 - 17;
    const startY = fromRect.top + fromRect.height / 2 - 17;
    const endX = toRect.left + toRect.width / 2 - 17;
    const endY = toRect.top + toRect.height * 0.32 - 17;
    star.style.left = `${startX}px`;
    star.style.top = `${startY}px`;
    document.body.appendChild(star);

    const dx = endX - startX;
    const dy = endY - startY;

    star.animate(
      [
        { transform: 'translate(0px, 0px) scale(1.6) rotate(0deg)', opacity: 1 },
        { transform: `translate(${dx * 0.45}px, ${dy * 0.15 - 90}px) scale(1.1) rotate(220deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.72) rotate(480deg)`, opacity: 0.9 },
      ],
      { duration: 760, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
    ).onfinish = () => star.remove();
  }

  function renderList(config, audio, toast) {
    if (!root) return;
    const listWrap = root.querySelector('#wish-list-container');
    const countEl = root.querySelector('#jar-count');
    if (countEl) {
      countEl.textContent =
        wishes.length === 0
          ? config.wishJar.emptyJarText
          : `${wishes.length} ${wishes.length === 1 ? 'star' : 'stars'} tucked inside`;
    }

    if (!listWrap) return;
    if (wishes.length === 0) {
      listWrap.innerHTML = `<p class="wish-empty">${escapeHtml(config.wishJar.list.emptyMessage)}</p>`;
      return;
    }

    listWrap.innerHTML = `
      <div class="wish-cards">
        ${wishes
          .map((w) => {
            const cat = getCategory(config, w.category);
            return `
              <article class="wish-item" style="--cat-color:${escapeHtml(cat.color)}" data-wish-id="${escapeHtml(w.id)}">
                <div class="wish-item-top">
                  <span class="wish-cat-pill">${escapeHtml(cat.icon)} ${escapeHtml(cat.label)}</span>
                  <span class="wish-item-emoji">${escapeHtml(w.emoji || '')}</span>
                </div>
                <p class="wish-item-text">${escapeHtml(w.text)}</p>
                <div class="wish-item-footer">
                  <span class="wish-item-date">${escapeHtml(formatShortDate(w.createdAt))}</span>
                  <div class="wish-item-actions">
                    <button type="button" class="btn btn-ghost wish-action-btn" data-action="edit" data-id="${escapeHtml(w.id)}">
                      ${escapeHtml(config.wishJar.list.editLabel)}
                    </button>
                    <button type="button" class="btn btn-danger-ghost wish-action-btn" data-action="delete" data-id="${escapeHtml(w.id)}">
                      ${escapeHtml(config.wishJar.list.deleteLabel)}
                    </button>
                  </div>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;

    listWrap.querySelectorAll('[data-action="edit"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wish = wishes.find((item) => item.id === btn.dataset.id);
        if (!wish) return;
        audio.sfx.softClick();
        editingId = wish.id;
        selectedCategory = wish.category;
        selectedEmoji = wish.emoji || '';
        const textarea = root.querySelector('#wish-input');
        textarea.value = wish.text;
        syncFormSelections(config);
        root.querySelector('#wish-submit-btn').textContent = config.wishJar.form.updateButton;
        root.querySelector('#wish-cancel-btn').hidden = false;
        root.querySelector('#wish-form-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
        textarea.focus();
      });
    });

    listWrap.querySelectorAll('[data-action="delete"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        if (!window.confirm(config.wishJar.list.confirmDelete)) return;
        audio.sfx.softClick();
        wishes = wishes.filter((item) => item.id !== id);
        if (editingId === id) {
          editingId = null;
          resetForm(config);
        }
        saveWishes(config.storageKey);
        renderList(config, audio, toast);
        toast(config.wishJar.list.deletedToast);
      });
    });
  }

  function syncFormSelections(config) {
    if (!root) return;
    root.querySelectorAll('.cat-chip').forEach((chip) => {
      const active = chip.dataset.cat === selectedCategory;
      chip.classList.toggle('is-selected', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    root.querySelectorAll('.emoji-btn').forEach((btn) => {
      const active = btn.dataset.emoji === selectedEmoji;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    const submitBtn = root.querySelector('#wish-submit-btn');
    if (submitBtn && !editingId) {
      submitBtn.textContent = `${config.wishJar.form.submitButton} ✨`;
    }
  }

  function resetForm(config) {
    if (!root) return;
    editingId = null;
    selectedEmoji = '';
    const textarea = root.querySelector('#wish-input');
    const errorEl = root.querySelector('#wish-error');
    const cancelBtn = root.querySelector('#wish-cancel-btn');
    if (textarea) textarea.value = '';
    if (errorEl) errorEl.textContent = '';
    if (cancelBtn) cancelBtn.hidden = true;
    syncFormSelections(config);
  }

  function mount(container, ctx) {
    const { config, audio, toast, onWishesChange } = ctx;
    const c = config.wishJar;
    onWishesChangeCb = onWishesChange;
    wishes = loadWishes(config.storageKey);
    selectedCategory = c.categories[0]?.id || 'career';

    root = document.createElement('section');
    root.id = 'screen-wish-jar';
    root.className = 'screen screen--wish-jar';
    root.hidden = true;

    root.innerHTML = `
      <div class="screen-inner">
        <div class="section-header">
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h2 class="section-title">${escapeHtml(c.heading)}</h2>
          <p class="section-sub">${escapeHtml(c.subtext)}</p>
        </div>

        <div class="wish-layout">
          <div class="jar-panel">
            <div class="jar-canvas-box" id="wish-jar-3d" aria-label="${escapeHtml(c.jarTitle)}"></div>
            <p class="jar-caption">${escapeHtml(c.jarTitle)}</p>
            <p class="jar-count" id="jar-count"></p>
          </div>

          <form class="wish-form-card" id="wish-form-card" novalidate>
            <span class="field-label" id="wish-cat-label">${escapeHtml(c.form.categoryLabel)}</span>
            <div class="category-chips" role="group" aria-labelledby="wish-cat-label">
              ${c.categories
                .map(
                  (cat) => `
                  <button
                    type="button"
                    class="cat-chip"
                    data-cat="${escapeHtml(cat.id)}"
                    style="--chip-color:${escapeHtml(cat.color)}"
                    aria-pressed="false"
                  >
                    <span aria-hidden="true">${escapeHtml(cat.icon)}</span>
                    <span>${escapeHtml(cat.label)}</span>
                  </button>`
                )
                .join('')}
            </div>

            <label class="field-label" for="wish-input">${escapeHtml(c.form.wishLabel)}</label>
            <textarea
              id="wish-input"
              class="wish-textarea"
              maxlength="${Number(c.form.maxLength) || 500}"
              placeholder="${escapeHtml(c.form.wishPlaceholder)}"
            ></textarea>

            <span class="field-label" id="wish-emoji-label">${escapeHtml(c.form.emojiLabel)}</span>
            <div class="emoji-picker" role="group" aria-labelledby="wish-emoji-label">
              ${c.quickEmojis
                .map(
                  (em) => `
                  <button type="button" class="emoji-btn" data-emoji="${escapeHtml(em)}" aria-pressed="false">
                    ${escapeHtml(em)}
                  </button>`
                )
                .join('')}
            </div>

            <div class="wish-form-actions">
              <button type="submit" class="btn btn-primary" id="wish-submit-btn">
                ${escapeHtml(c.form.submitButton)} ✨
              </button>
              <button type="button" class="btn btn-ghost" id="wish-cancel-btn" hidden>
                ${escapeHtml(c.form.cancelEditButton)}
              </button>
            </div>
            <p class="wish-error" id="wish-error" role="alert"></p>
          </form>
        </div>

        <div class="wish-list-wrap">
          <h3 class="wish-list-heading">${escapeHtml(c.list.heading)}</h3>
          <div id="wish-list-container"></div>
        </div>
      </div>
    `;

    container.appendChild(root);

    // Mount 3D Glass Jar (or SVG fallback)
    const jarBox = root.querySelector('#wish-jar-3d');
    jarScene = mountWishJarScene(jarBox, (catId) => getCategory(config, catId).color);
    jarScene.syncStars(wishes);

    // Category buttons
    root.querySelectorAll('.cat-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        audio.sfx.softClick();
        selectedCategory = chip.dataset.cat;
        syncFormSelections(config);
      });
    });

    // Optional emoji picker (tap again to clear)
    root.querySelectorAll('.emoji-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.sfx.softClick();
        selectedEmoji = selectedEmoji === btn.dataset.emoji ? '' : btn.dataset.emoji;
        syncFormSelections(config);
      });
    });

    // Cancel edit
    root.querySelector('#wish-cancel-btn').addEventListener('click', () => {
      audio.sfx.softClick();
      resetForm(config);
    });

    // Submit wish
    root.querySelector('#wish-form-card').addEventListener('submit', (e) => {
      e.preventDefault();
      const textarea = root.querySelector('#wish-input');
      const errorEl = root.querySelector('#wish-error');
      const text = textarea.value.trim();

      if (!text) {
        errorEl.textContent = c.form.validationEmpty;
        textarea.focus();
        return;
      }
      errorEl.textContent = '';

      if (editingId) {
        wishes = wishes.map((w) =>
          w.id === editingId
            ? { ...w, text, category: selectedCategory, emoji: selectedEmoji, updatedAt: new Date().toISOString() }
            : w
        );
        audio.sfx.softClick();
        toast(c.list.updatedToast);
        resetForm(config);
      } else {
        const newWish = {
          id: `wish_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          category: selectedCategory,
          text,
          emoji: selectedEmoji,
          createdAt: new Date().toISOString(),
        };
        wishes = [newWish, ...wishes];
        const cat = getCategory(config, selectedCategory);
        animateFoldedStar(textarea, jarBox, cat.color);
        audio.sfx.wishDrop();
        setTimeout(() => jarScene?.pulseDrop(), 480);
        toast(c.list.savedToast);
        resetForm(config);
      }

      saveWishes(config.storageKey);
      renderList(config, audio, toast);
    });

    syncFormSelections(config);
    renderList(config, audio, toast);
    onWishesChangeCb?.([...wishes]);
  }

  function show() {
    if (root) root.hidden = false;
  }

  function hide() {
    if (root) root.hidden = true;
  }

  function getWishes() {
    return [...wishes];
  }

  function destroy() {
    jarScene?.destroy();
    root?.remove();
    root = null;
  }

  return { id: 'wishJar', mount, show, hide, getWishes, destroy };
}
