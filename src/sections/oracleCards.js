import { escapeHtml } from '../utils/device.js';
import { readStorage, writeStorage } from '../utils/storage.js';

/**
 * Phase 3 — 2027 Oracle Cards.
 * Shuffle & flip 3D cards (Career, Studies, Fashion, Competitions, Love, Self-care).
 * Draw up to 3; persisted in localStorage and tucked inside the Wish Book PDF.
 */
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createOracleSection() {
  let root = null;
  let deckOrder = [];
  let drawnIds = [];
  let onChangeCb = null;

  function mount(container, ctx) {
    const { config, audio, toast, onOracleChange } = ctx;
    const c = config.oracle;
    const storageKey = config.storageKeys?.oracleCards || 'ny2027_oracle_v1';
    const limit = c.drawLimit || 3;
    onChangeCb = onOracleChange;

    const saved = readStorage(storageKey, []);
    if (Array.isArray(saved)) {
      drawnIds = saved.filter((id) => c.cards.some((card) => card.id === id)).slice(0, limit);
    }
    deckOrder = c.cards.map((card) => card.id);

    root = document.createElement('section');
    root.id = 'screen-oracle';
    root.className = 'screen screen--oracle';
    root.hidden = true;

    root.innerHTML = `
      <div class="screen-inner">
        <div class="section-header">
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h2 class="section-title">${escapeHtml(c.heading)}</h2>
          <p class="section-sub">${escapeHtml(c.subtext)}</p>
          <p class="oracle-disclaimer">${escapeHtml(c.disclaimer)}</p>
        </div>

        <div class="oracle-toolbar">
          <span class="mb-progress-pill" id="oracle-progress"></span>
          <button type="button" class="btn btn-ghost" id="oracle-shuffle-btn">
            🔀 ${escapeHtml(c.buttons.shuffle)}
          </button>
          <button type="button" class="btn btn-ghost" id="oracle-reset-btn">
            ↺ ${escapeHtml(c.buttons.reset)}
          </button>
        </div>

        <div class="oracle-grid" id="oracle-grid"></div>
        <p class="oracle-pdf-note">${escapeHtml(c.addedToPdfNote)}</p>
      </div>
    `;

    container.appendChild(root);

    const grid = root.querySelector('#oracle-grid');
    const progressEl = root.querySelector('#oracle-progress');

    function emitDrawn() {
      const drawnObjects = drawnIds
        .map((id) => c.cards.find((card) => card.id === id))
        .filter(Boolean);
      writeStorage(storageKey, drawnIds);
      onChangeCb?.(drawnObjects);
    }

    function updateProgress() {
      progressEl.textContent = c.progressTemplate
        .replace('{count}', String(drawnIds.length))
        .replace('{limit}', String(limit));
    }

    function renderGrid(animateShuffle = false) {
      grid.innerHTML = deckOrder
        .map((id) => {
          const card = c.cards.find((x) => x.id === id);
          if (!card) return '';
          const flipped = drawnIds.includes(card.id);
          const locked = !flipped && drawnIds.length >= limit;
          return `
            <button
              type="button"
              class="oracle-card-slot ${flipped ? 'is-flipped' : ''} ${locked ? 'is-locked' : ''} ${animateShuffle ? 'is-shuffling' : ''}"
              data-card-id="${escapeHtml(card.id)}"
              style="--oracle-accent:${escapeHtml(card.accent)}"
              aria-pressed="${flipped}"
              aria-label="${escapeHtml(flipped ? `${card.category}: ${card.title}` : `Draw ${card.category} card`)}"
            >
              <span class="oracle-card-inner">
                <span class="oracle-face oracle-face--back">
                  <span class="oracle-back-star" aria-hidden="true">✦</span>
                  <span class="oracle-back-cat">${escapeHtml(card.category)}</span>
                  <span class="oracle-back-hint">Tap to reveal</span>
                </span>
                <span class="oracle-face oracle-face--front">
                  <span class="oracle-front-badge">${escapeHtml(card.badge)}</span>
                  <span class="oracle-front-icon" aria-hidden="true">${escapeHtml(card.icon)}</span>
                  <strong class="oracle-front-title">${escapeHtml(card.title)}</strong>
                  <span class="oracle-front-cat">${escapeHtml(card.category)}</span>
                  <span class="oracle-front-msg">${escapeHtml(card.message)}</span>
                </span>
              </span>
            </button>
          `;
        })
        .join('');

      grid.querySelectorAll('.oracle-card-slot').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.cardId;
          if (drawnIds.includes(id)) return;
          if (drawnIds.length >= limit) {
            toast(`You’ve drawn ${limit} cards — tap "${c.buttons.reset}" to draw again ✨`);
            return;
          }
          drawnIds = [...drawnIds, id];
          btn.classList.add('is-flipped');
          btn.setAttribute('aria-pressed', 'true');
          audio.sfx.cardFlip();
          updateProgress();
          emitDrawn();

          // Lock remaining cards once limit reached
          if (drawnIds.length >= limit) {
            grid.querySelectorAll('.oracle-card-slot').forEach((el) => {
              if (!drawnIds.includes(el.dataset.cardId)) el.classList.add('is-locked');
            });
          }
        });
      });

      updateProgress();
    }

    root.querySelector('#oracle-shuffle-btn').addEventListener('click', () => {
      audio.sfx.shuffleDeck();
      deckOrder = shuffleArray(deckOrder);
      renderGrid(true);
      setTimeout(() => {
        grid.querySelectorAll('.is-shuffling').forEach((el) => el.classList.remove('is-shuffling'));
      }, 450);
    });

    root.querySelector('#oracle-reset-btn').addEventListener('click', () => {
      audio.sfx.shuffleDeck();
      drawnIds = [];
      deckOrder = shuffleArray(deckOrder);
      emitDrawn();
      renderGrid(true);
    });

    renderGrid(false);
    emitDrawn();
  }

  function getDrawnCards(config) {
    return drawnIds.map((id) => config.oracle.cards.find((c) => c.id === id)).filter(Boolean);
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

  return { id: 'oracle', mount, show, hide, getDrawnCards, destroy };
}
