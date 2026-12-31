import { createRangoliDividerSvg } from '../components/rangoliSvg.js';
import { escapeHtml } from '../utils/device.js';

/**
 * Screen 7 — Final Letter from config.from with Replay button.
 */
export function createFinalLetterSection() {
  let root = null;

  function mount(container, ctx) {
    const { config, audio, onReplay } = ctx;
    const c = config.finalLetter;

    root = document.createElement('section');
    root.id = 'screen-final-letter';
    root.className = 'screen screen--final-letter';
    root.hidden = true;

    root.innerHTML = `
      <div class="screen-inner">
        <div class="section-header">
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h2 class="section-title">${escapeHtml(c.heading)}</h2>
        </div>

        <article class="letter-sheet">
          <p class="letter-date">${escapeHtml(c.dateStamp)}</p>
          <p class="letter-salutation">${escapeHtml(c.salutation)}</p>
          ${c.paragraphs.map((p) => `<p class="letter-paragraph">${escapeHtml(p)}</p>`).join('')}
          <div style="margin:22px 0;">
            ${createRangoliDividerSvg({ primary: '#367e7b', secondary: '#c9a25c', accent: '#cf7c95', width: 220 })}
          </div>
          <p class="letter-closing">${escapeHtml(c.closing)}</p>
          <p class="letter-signature">${escapeHtml(c.signature)}</p>
        </article>

        <div class="letter-footer-actions">
          <button type="button" class="btn btn-primary" id="btn-replay">
            ${escapeHtml(c.replayButton)} ↺
          </button>
          <p class="site-footer-note">${escapeHtml(c.footerNote)}</p>
        </div>
      </div>
    `;

    container.appendChild(root);

    root.querySelector('#btn-replay').addEventListener('click', () => {
      audio.sfx.replay();
      onReplay?.();
    });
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

  return { id: 'finalLetter', mount, show, hide, destroy };
}
