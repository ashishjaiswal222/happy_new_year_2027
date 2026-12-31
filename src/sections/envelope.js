import { createRangoliSvg } from '../components/rangoliSvg.js';
import { escapeHtml, prefersReducedMotion } from '../utils/device.js';

/**
 * Screen 1 — Luxury 3D Envelope with wax seal.
 * Flow:
 *  1) Closed 3D envelope with embossed wax seal.
 *  2) Tap breaks seal with gold sparkles & harp chime.
 *  3) Smoothly transitions to a completely UNOBSTRUCTED opened letter card
 *     plus a clearly clickable "Step into 2027 →" button directly below it.
 */
export function createEnvelopeSection() {
  let root = null;
  let opened = false;

  function burstGoldSparkles(anchorEl) {
    if (!anchorEl || prefersReducedMotion()) return;
    const rect = anchorEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const colors = ['#e6c889', '#8ED3D0', '#f3b8c8', '#fff8df'];

    for (let i = 0; i < 18; i++) {
      const spark = document.createElement('span');
      spark.className = 'bubble-spark';
      spark.style.left = `${cx}px`;
      spark.style.top = `${cy}px`;
      spark.style.width = `${5 + Math.random() * 5}px`;
      spark.style.height = spark.style.width;
      spark.style.background = colors[i % colors.length];
      spark.style.boxShadow = `0 0 10px ${colors[i % colors.length]}`;
      document.body.appendChild(spark);

      const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.25;
      const dist = 55 + Math.random() * 95;
      spark.animate(
        [
          { transform: 'translate(0, 0) scale(1.2)', opacity: 1 },
          { transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px) scale(0.1)`, opacity: 0 },
        ],
        { duration: 760 + Math.random() * 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      ).onfinish = () => spark.remove();
    }
  }

  function mount(container, ctx) {
    const { config, audio, onOpened } = ctx;
    const c = config.envelope;

    root = document.createElement('section');
    root.id = 'screen-envelope';
    root.className = 'screen screen--envelope';
    root.hidden = true;
    root.setAttribute('aria-label', c.sealText);

    root.innerHTML = `
      <div class="envelope-corner envelope-corner--tl" aria-hidden="true"></div>
      <div class="envelope-corner envelope-corner--tr" aria-hidden="true"></div>
      <div class="envelope-corner envelope-corner--bl" aria-hidden="true"></div>
      <div class="envelope-corner envelope-corner--br" aria-hidden="true"></div>

      ${createRangoliSvg({ size: 320, opacity: 0.16, className: 'rangoli-bg envelope-rangoli-top' })}
      ${createRangoliSvg({ size: 280, opacity: 0.14, className: 'rangoli-bg envelope-rangoli-bottom' })}

      <div class="screen-inner envelope-inner">
        <div class="envelope-heading-block">
          <p class="eyebrow envelope-eyebrow">✦ ${escapeHtml(c.eyebrow)} ✦</p>
          <h1 class="envelope-hero-title">${escapeHtml(c.heading || c.sealText)}</h1>
        </div>

        <!-- Closed 3D envelope -->
        <div class="envelope-stage" id="envelope-stage">
          <button type="button" class="envelope-wrap" id="envelope-trigger" aria-label="${escapeHtml(c.sealText)} — ${escapeHtml(c.ctaTap)}">
            <div class="envelope-body">
              <div class="envelope-back">
                <div class="envelope-liner"></div>
              </div>
              <div class="envelope-front"></div>
              <div class="envelope-bottom"></div>
              <div class="envelope-front-meta">
                <span class="envelope-postmark">${escapeHtml(c.postmark)}</span>
                <span class="envelope-stamp">${escapeHtml(c.stampText)}</span>
              </div>
              <div class="envelope-flap"></div>

              <div class="wax-seal" id="envelope-seal">
                <span class="wax-seal-half wax-seal-half--left"></span>
                <span class="wax-seal-half wax-seal-half--right"></span>
                <span class="wax-seal-text">${escapeHtml(c.sealText)}</span>
              </div>
            </div>
            <div class="envelope-shadow"></div>
          </button>

          <p class="envelope-hint" id="envelope-status">${escapeHtml(c.ctaTap)}</p>
          <p class="envelope-sound-note" id="envelope-sound-note">${escapeHtml(c.soundHint)}</p>
        </div>

        <!-- Unobstructed revealed letter panel (zero overlap with CTA button!) -->
        <div class="envelope-revealed" id="envelope-revealed" hidden>
          <article class="envelope-opened-card">
            <span class="envelope-letter-ornament">✦</span>
            <p class="envelope-letter-title">${escapeHtml(c.letterPreviewTitle)}</p>
            <p class="envelope-letter-copy">${escapeHtml(c.letterPreviewBody)}</p>
            <p class="envelope-letter-sign">${escapeHtml(c.letterSignOff || '')}</p>
          </article>

          <button type="button" class="btn btn-primary envelope-continue-btn" id="envelope-continue-btn">
            ${escapeHtml(c.ctaContinue || 'Step into 2027 →')}
          </button>
        </div>
      </div>
    `;

    container.appendChild(root);

    const stage = root.querySelector('#envelope-stage');
    const trigger = root.querySelector('#envelope-trigger');
    const sealEl = root.querySelector('#envelope-seal');
    const statusEl = root.querySelector('#envelope-status');
    const revealedEl = root.querySelector('#envelope-revealed');
    const continueBtn = root.querySelector('#envelope-continue-btn');

    trigger.addEventListener('click', () => {
      if (opened) return;
      opened = true;

      trigger.classList.add('is-opening');
      statusEl.textContent = c.ctaOpening;
      burstGoldSparkles(sealEl);

      // Fire audio unlock asynchronously — NEVER block the UI or "Step into 2027 →" button!
      audio.start().then(() => {
        audio.sfx.waxSealBreak();
        setTimeout(() => audio.sfx.envelopeOpen(), 180);
      });

      // Snappy reveal: full letter + instant-clickable "Step into 2027 →" button
      setTimeout(() => {
        stage.hidden = true;
        revealedEl.hidden = false;
        continueBtn.focus({ preventScroll: true });
      }, 280);
    });

    continueBtn.addEventListener('click', () => {
      // Advance instantly on the very first tap
      onOpened?.();
      setTimeout(() => audio.sfx.firework(), 40);
    });
  }

  function reset() {
    opened = false;
    if (!root) return;
    const stage = root.querySelector('#envelope-stage');
    const trigger = root.querySelector('#envelope-trigger');
    const statusEl = root.querySelector('#envelope-status');
    const revealedEl = root.querySelector('#envelope-revealed');

    stage.hidden = false;
    revealedEl.hidden = true;
    trigger?.classList.remove('is-opening');
    if (statusEl && root.dataset.ctaTap) statusEl.textContent = root.dataset.ctaTap;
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
