import { createRangoliSvg } from '../components/rangoliSvg.js';
import { escapeHtml } from '../utils/device.js';

/**
 * Screen 1 — 3D Envelope with wax seal.
 * Tap breaks seal, opens flap, raises letter, starts audio & transitions forward.
 */
export function createEnvelopeSection() {
  let root = null;
  let opening = false;

  function mount(container, ctx) {
    const { config, audio, onOpened } = ctx;
    const c = config.envelope;

    root = document.createElement('section');
    root.id = 'screen-envelope';
    root.className = 'screen screen--envelope';
    root.setAttribute('aria-label', c.sealText);

    root.innerHTML = `
      ${createRangoliSvg({ size: 280, opacity: 0.16, className: 'rangoli-bg envelope-rangoli-top' })}
      ${createRangoliSvg({ size: 260, opacity: 0.14, className: 'rangoli-bg envelope-rangoli-bottom' })}

      <div class="screen-inner">
        <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
        <div class="envelope-stage">
          <button type="button" class="envelope-wrap" id="envelope-trigger" aria-label="${escapeHtml(c.sealText)} — ${escapeHtml(c.ctaTap)}">
            <div class="envelope-body">
              <div class="envelope-back">
                <div class="envelope-liner"></div>
              </div>

              <div class="envelope-letter" aria-hidden="true">
                <p class="envelope-letter-title">${escapeHtml(c.letterPreviewTitle)}</p>
                <p class="envelope-letter-copy">${escapeHtml(c.letterPreviewBody)}</p>
              </div>

              <div class="envelope-front"></div>
              <div class="envelope-bottom"></div>
              <div class="envelope-postmark">${escapeHtml(c.postmark)}</div>
              <div class="envelope-stamp">${escapeHtml(c.stampText)}</div>
              <div class="envelope-flap"></div>

              <div class="wax-seal">
                <span class="wax-seal-half wax-seal-half--left"></span>
                <span class="wax-seal-half wax-seal-half--right"></span>
                <span class="wax-seal-text">${escapeHtml(c.sealText)}</span>
              </div>
            </div>
            <div class="envelope-shadow"></div>
          </button>

          <p class="envelope-hint" id="envelope-status">${escapeHtml(c.ctaTap)}</p>
          <p class="envelope-sound-note">${escapeHtml(c.soundHint)}</p>
        </div>
      </div>
    `;

    container.appendChild(root);

    const trigger = root.querySelector('#envelope-trigger');
    const statusEl = root.querySelector('#envelope-status');

    trigger.addEventListener('click', async () => {
      if (opening) return;
      opening = true;
      trigger.classList.add('is-opening');
      statusEl.textContent = c.ctaOpening;

      // Unlock & start music inside user gesture
      await audio.start();
      audio.sfx.waxSealBreak();
      setTimeout(() => audio.sfx.envelopeOpen(), 220);

      setTimeout(() => {
        onOpened?.();
      }, 1550);
    });
  }

  function reset() {
    opening = false;
    if (!root) return;
    const trigger = root.querySelector('#envelope-trigger');
    const statusEl = root.querySelector('#envelope-status');
    trigger?.classList.remove('is-opening');
    if (statusEl && root.dataset.ctaTap) {
      statusEl.textContent = root.dataset.ctaTap;
    }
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

  return { id: 'envelope', mount, show, hide, reset, destroy };
}
