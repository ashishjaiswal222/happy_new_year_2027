import { createRangoliDividerSvg, createRangoliSvg } from '../components/rangoliSvg.js';
import { escapeHtml } from '../utils/device.js';

/**
 * Patience Gate — locks the full website until config.unlockAt (e.g. 23:55:00 IST,
 * 5 minutes before midnight). Automatically unlocks the instant the clock hits zero.
 */
export function createPatienceGateSection() {
  let root = null;
  let timerId = 0;

  function pad(n) {
    return String(Math.max(0, n)).padStart(2, '0');
  }

  function mount(container, { config, unlockMs, onUnlock }) {
    const c = config.patienceGate;

    root = document.createElement('section');
    root.id = 'screen-patience-gate';
    root.className = 'screen screen--gate';
    root.setAttribute('aria-label', c.heading);

    root.innerHTML = `
      <div class="envelope-corner envelope-corner--tl" aria-hidden="true"></div>
      <div class="envelope-corner envelope-corner--tr" aria-hidden="true"></div>
      <div class="envelope-corner envelope-corner--bl" aria-hidden="true"></div>
      <div class="envelope-corner envelope-corner--br" aria-hidden="true"></div>

      ${createRangoliSvg({ size: 320, opacity: 0.14, className: 'rangoli-bg envelope-rangoli-top' })}
      ${createRangoliSvg({ size: 280, opacity: 0.12, className: 'rangoli-bg envelope-rangoli-bottom' })}

      <div class="screen-inner">
        <div class="gate-card">
          <div class="gate-lock-emblem" aria-hidden="true">
            <span class="gate-lock-ring"></span>
            <span class="gate-lock-icon">🕯️</span>
          </div>

          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h1 class="gate-title">${escapeHtml(c.heading)}</h1>
          ${createRangoliDividerSvg({ primary: config.theme.aquaSplash, secondary: config.theme.champagneGold, accent: config.theme.blushPink, width: 220 })}

          <p class="gate-message">${escapeHtml(c.message)}</p>
          <p class="gate-badge">${escapeHtml(c.unlockBadge)}</p>

          <div class="countdown-grid gate-countdown" role="timer" aria-live="polite">
            ${['days', 'hours', 'minutes', 'seconds']
              .map(
                (key) => `
                <div class="flip-unit">
                  <div class="flip-card">
                    <span class="flip-value" data-gate-val="${key}">00</span>
                  </div>
                  <span class="flip-label">${escapeHtml(c.units[key])}</span>
                </div>`
              )
              .join('')}
          </div>

          <p class="gate-subnote" id="gate-status">${escapeHtml(c.subNote)}</p>
        </div>
      </div>
    `;

    container.appendChild(root);

    const statusEl = root.querySelector('#gate-status');
    let unlocked = false;

    function updateUnit(unit, value) {
      const el = root?.querySelector(`[data-gate-val="${unit}"]`);
      if (el) el.textContent = pad(value);
    }

    function tick() {
      const diff = Math.max(0, unlockMs - Date.now());
      const totalSec = Math.ceil(diff / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const minutes = Math.floor((totalSec % 3600) / 60);
      const seconds = totalSec % 60;

      updateUnit('days', days);
      updateUnit('hours', hours);
      updateUnit('minutes', minutes);
      updateUnit('seconds', seconds);

      if (diff <= 0 && !unlocked) {
        unlocked = true;
        stop();
        if (statusEl) statusEl.textContent = c.unlockingText;
        setTimeout(() => {
          destroy();
          onUnlock?.();
        }, 700);
      }
    }

    tick();
    timerId = window.setInterval(tick, 250);

    // Also re-check immediately whenever she switches back to the tab on her phone!
    const onVis = () => {
      if (!document.hidden) tick();
    };
    document.addEventListener('visibilitychange', onVis);
    root._cleanupVis = () => document.removeEventListener('visibilitychange', onVis);
  }

  function stop() {
    if (timerId) {
      clearInterval(timerId);
      timerId = 0;
    }
    root?._cleanupVis?.();
  }

  function destroy() {
    stop();
    root?.remove();
    root = null;
  }

  return { id: 'patienceGate', mount, destroy };
}
