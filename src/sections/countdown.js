import { createRangoliDividerSvg } from '../components/rangoliSvg.js';
import { escapeHtml } from '../utils/device.js';

/**
 * Screen 2 — Countdown to config.targetDate (or ?preview=10 seconds test mode).
 * If already past targetDate (and no preview param), main.js skips directly to Celebration.
 */
export function createCountdownSection() {
  let root = null;
  let timerId = 0;
  let lastSeconds = -1;
  let completed = false;

  function pad(n) {
    return String(Math.max(0, n)).padStart(2, '0');
  }

  function mount(container, ctx) {
    const { config } = ctx;
    const c = config.countdown;

    root = document.createElement('section');
    root.id = 'screen-countdown';
    root.className = 'screen screen--countdown';
    root.hidden = true;

    root.innerHTML = `
      <div class="screen-inner">
        <div id="preview-badge" class="preview-pill" hidden>${escapeHtml(c.previewBadge)}</div>
        <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
        <h2 class="section-title">${escapeHtml(c.heading)}</h2>
        ${createRangoliDividerSvg({ primary: config.theme.aquaSplash, secondary: config.theme.champagneGold, accent: config.theme.blushPink })}
        <p class="section-sub" style="margin-top:14px;">${escapeHtml(c.subtext)}</p>

        <div class="countdown-grid" role="timer" aria-live="polite">
          ${['days', 'hours', 'minutes', 'seconds']
            .map(
              (key) => `
              <div class="flip-unit">
                <div class="flip-card" data-unit="${key}">
                  <span class="flip-value" data-val="${key}">00</span>
                </div>
                <span class="flip-label">${escapeHtml(c.units[key])}</span>
              </div>`
            )
            .join('')}
        </div>

        <p class="countdown-burst" id="countdown-burst"></p>

        <div class="countdown-skip">
          <button type="button" class="btn btn-ghost" id="countdown-skip-btn">
            ${escapeHtml(c.skipToCelebrationLabel)}
          </button>
        </div>
      </div>
    `;

    container.appendChild(root);

    root.querySelector('#countdown-skip-btn').addEventListener('click', () => {
      ctx.audio.sfx.softClick();
      stop();
      ctx.onComplete?.();
    });
  }

  function setUnit(unit, value) {
    if (!root) return;
    const valEl = root.querySelector(`[data-val="${unit}"]`);
    const cardEl = root.querySelector(`[data-unit="${unit}"]`);
    if (!valEl || !cardEl) return;
    const formatted = pad(value);
    if (valEl.textContent !== formatted) {
      valEl.textContent = formatted;
      cardEl.classList.remove('is-tick');
      // Force reflow for crisp flip animation
      void cardEl.offsetWidth;
      cardEl.classList.add('is-tick');
    }
  }

  function start(targetMs, isPreview, ctx) {
    if (!root) return;
    stop();
    completed = false;
    lastSeconds = -1;
    root.hidden = false;
    const badge = root.querySelector('#preview-badge');
    if (badge) badge.hidden = !isPreview;
    const skipBtn = root.querySelector('#countdown-skip-btn');
    if (skipBtn) skipBtn.hidden = !isPreview;
    const burst = root.querySelector('#countdown-burst');
    if (burst) burst.textContent = '';

    function tick() {
      const diff = Math.max(0, targetMs - Date.now());
      const totalSec = Math.ceil(diff / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const minutes = Math.floor((totalSec % 3600) / 60);
      const seconds = totalSec % 60;

      setUnit('days', days);
      setUnit('hours', hours);
      setUnit('minutes', minutes);
      setUnit('seconds', seconds);

      if (totalSec !== lastSeconds) {
        lastSeconds = totalSec;
        if (totalSec > 0 && totalSec <= 5) {
          ctx.audio.sfx.countdownTick(true);
          if (burst) burst.textContent = `${totalSec}…`;
        }
      }

      if (diff <= 0 && !completed) {
        completed = true;
        stop();
        if (burst) burst.textContent = ctx.config.celebration.headline;
        ctx.audio.sfx.midnightFanfare();
        setTimeout(() => {
          ctx.onComplete?.();
        }, 700);
      }
    }

    tick();
    timerId = window.setInterval(tick, 200);

    // Re-check immediately when returning to the tab so midnight triggers with zero delay!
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

  function hide() {
    stop();
    if (root) root.hidden = true;
  }

  function destroy() {
    stop();
    root?.remove();
    root = null;
  }

  return { id: 'countdown', mount, start, stop, hide, destroy };
}
