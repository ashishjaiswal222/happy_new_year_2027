import { assetUrl } from '../utils/assets.js';
import { escapeHtml } from '../utils/device.js';
import { readStorage, writeStorage } from '../utils/storage.js';

/**
 * Phase 2 — Memory Bubbles: iridescent floating bubbles (Cafés, Christmas, Reasons I'm grateful).
 * Pop via tap or keyboard to reveal a note/polaroid, progress counter unlocks a secret note,
 * plus accessible "Show all notes" toggle.
 */
export function createMemoryBubblesSection() {
  let root = null;
  let foundIds = new Set();
  let showAllMode = false;

  function openBubbleModal(item, closeLabel) {
    const existing = document.getElementById('bubble-note-modal');
    existing?.remove();

    const photoHtml = item.photo
      ? `<div class="bubble-note-photo"><img src="${escapeHtml(assetUrl(item.photo))}" alt="${escapeHtml(item.title)}" /></div>`
      : '';

    const modal = document.createElement('div');
    modal.id = 'bubble-note-modal';
    modal.className = 'lightbox is-open';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="lightbox-card bubble-modal-card" role="document" style="--bubble-accent:${escapeHtml(item.color)}">
        <button type="button" class="lightbox-close" aria-label="${escapeHtml(closeLabel)}">×</button>
        <span class="wish-cat-pill" style="color:${escapeHtml(item.color)}; background:rgba(11,16,32,0.88);">${escapeHtml(item.group)}</span>
        ${photoHtml}
        <h3 class="bubble-modal-title">${escapeHtml(item.title)}</h3>
        <p class="bubble-modal-note">${escapeHtml(item.note)}</p>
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
    const { config, audio, toast } = ctx;
    const c = config.memoryBubbles;
    const storageKey = config.storageKeys?.bubblesFound || 'ny2027_bubbles_v1';

    const saved = readStorage(storageKey, []);
    if (Array.isArray(saved)) {
      foundIds = new Set(saved);
    }

    root = document.createElement('section');
    root.id = 'screen-memory-bubbles';
    root.className = 'screen screen--memory-bubbles';
    root.hidden = true;

    root.innerHTML = `
      <div class="screen-inner">
        <div class="section-header">
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h2 class="section-title">${escapeHtml(c.heading)}</h2>
          <p class="section-sub">${escapeHtml(c.subtext)}</p>
        </div>

        <div class="mb-toolbar">
          <span class="mb-progress-pill" id="mb-progress"></span>
          <button type="button" class="btn btn-ghost" id="mb-toggle-all">
            ${escapeHtml(c.showAllLabel)}
          </button>
        </div>

        <div class="mb-field" id="mb-field" role="list"></div>
        <div class="mb-grid" id="mb-grid" hidden></div>

        <div class="mb-secret-card" id="mb-secret-card"></div>
      </div>
    `;

    container.appendChild(root);

    const fieldEl = root.querySelector('#mb-field');
    const gridEl = root.querySelector('#mb-grid');
    const progressEl = root.querySelector('#mb-progress');
    const toggleBtn = root.querySelector('#mb-toggle-all');
    const secretEl = root.querySelector('#mb-secret-card');

    function updateProgressAndSecret(justUnlocked = false) {
      const total = c.items.length;
      const found = c.items.filter((i) => foundIds.has(i.id)).length;
      progressEl.textContent = c.progressTemplate
        .replace('{found}', String(found))
        .replace('{total}', String(total));

      const unlocked = found >= total && total > 0;
      if (unlocked) {
        secretEl.className = 'mb-secret-card is-unlocked';
        secretEl.innerHTML = `
          <p class="eyebrow">${escapeHtml(c.secretUnlockedBadge)}</p>
          <h3 class="mb-secret-title">${escapeHtml(c.secretTitle)}</h3>
          <p class="mb-secret-body">${escapeHtml(c.secretBody)}</p>
          <p class="mb-secret-sign">${escapeHtml(c.secretSignOff)}</p>
        `;
        if (justUnlocked) {
          audio.sfx.secretUnlock();
          toast(c.secretUnlockedBadge);
        }
      } else {
        secretEl.className = 'mb-secret-card is-locked';
        secretEl.innerHTML = `<p class="mb-secret-hint">${escapeHtml(c.secretLockedHint)}</p>`;
      }
    }

    function renderBubbles() {
      fieldEl.innerHTML = c.items
        .map((item, idx) => {
          const isFound = foundIds.has(item.id);
          const delay = (idx * 0.45).toFixed(2);
          return `
            <button
              type="button"
              role="listitem"
              class="mb-bubble ${isFound ? 'is-found' : ''}"
              data-bubble-id="${escapeHtml(item.id)}"
              style="--bubble-color:${escapeHtml(item.color)}; --float-delay:${delay}s"
              aria-label="${escapeHtml(item.group)}: ${escapeHtml(isFound ? item.title : 'Pop to reveal note')}"
            >
              <span class="mb-bubble-group">${escapeHtml(item.group)}</span>
              <span class="mb-bubble-label">${isFound ? '✓ ' + escapeHtml(item.title) : 'Tap to pop'}</span>
            </button>
          `;
        })
        .join('');

      fieldEl.querySelectorAll('.mb-bubble').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = c.items.find((x) => x.id === btn.dataset.bubbleId);
          if (!item) return;
          const prevCount = c.items.filter((i) => foundIds.has(i.id)).length;
          const wasNew = !foundIds.has(item.id);
          foundIds.add(item.id);
          writeStorage(storageKey, Array.from(foundIds));
          audio.sfx.bubblePop();

          btn.classList.add('is-pop-pulse');
          setTimeout(() => {
            btn.classList.remove('is-pop-pulse');
            btn.classList.add('is-found');
            btn.querySelector('.mb-bubble-label').textContent = `✓ ${item.title}`;
          }, 220);

          const newCount = c.items.filter((i) => foundIds.has(i.id)).length;
          updateProgressAndSecret(wasNew && prevCount < c.items.length && newCount === c.items.length);
          openBubbleModal(item, c.closeNoteLabel);
        });
      });
    }

    function renderGrid() {
      gridEl.innerHTML = c.items
        .map(
          (item) => `
          <article class="mb-note-card" style="--bubble-accent:${escapeHtml(item.color)}">
            <span class="mb-note-group">${escapeHtml(item.group)}</span>
            ${
              item.photo
                ? `<div class="mb-note-photo"><img src="${escapeHtml(assetUrl(item.photo))}" alt="${escapeHtml(item.title)}" loading="lazy" /></div>`
                : ''
            }
            <h3 class="mb-note-title">${escapeHtml(item.title)}</h3>
            <p class="mb-note-body">${escapeHtml(item.note)}</p>
          </article>`
        )
        .join('');
    }

    toggleBtn.addEventListener('click', () => {
      audio.sfx.softClick();
      showAllMode = !showAllMode;
      fieldEl.hidden = showAllMode;
      gridEl.hidden = !showAllMode;
      toggleBtn.textContent = showAllMode ? c.hideAllLabel : c.showAllLabel;
      if (showAllMode) {
        c.items.forEach((i) => foundIds.add(i.id));
        writeStorage(storageKey, Array.from(foundIds));
        renderGrid();
        renderBubbles();
        updateProgressAndSecret(false);
      }
    });

    renderBubbles();
    renderGrid();
    updateProgressAndSecret(false);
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

  return { id: 'memoryBubbles', mount, show, hide, destroy };
}
