import { Fireworks } from 'fireworks-js';
import { isMobileViewport, prefersReducedMotion, escapeHtml } from '../utils/device.js';

/**
 * Screen 3 — Celebration: fireworks-js (tap anywhere to launch) + floating poppable bubbles.
 */
export function createCelebrationSection() {
  let root = null;
  let fireworks = null;
  let bubbleInterval = 0;
  let bubbleTimeouts = [];
  let active = false;
  let bubblesLayer = null;
  let fireworksLayer = null;

  function spawnSparkles(x, y, colors) {
    for (let i = 0; i < 8; i++) {
      const spark = document.createElement('span');
      spark.className = 'bubble-spark';
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.background = colors[i % colors.length];
      document.body.appendChild(spark);

      const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
      const dist = 28 + Math.random() * 34;
      spark.animate(
        [
          { transform: 'translate(0, 0) scale(1)', opacity: 1 },
          { transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px) scale(0.1)`, opacity: 0 },
        ],
        { duration: 420, easing: 'ease-out', fill: 'forwards' }
      ).onfinish = () => spark.remove();
    }
  }

  function createBubble(messages, audio) {
    if (!bubblesLayer || !active || document.hidden || prefersReducedMotion()) return;
    if (bubblesLayer.children.length > (isMobileViewport() ? 7 : 12)) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pop-bubble';
    const size = isMobileViewport() ? 58 + Math.random() * 30 : 66 + Math.random() * 44;
    btn.style.width = `${size}px`;
    btn.style.height = `${size}px`;
    // Float bubbles gently along the left & right lanes so they never block center CTA buttons!
    const onLeft = Math.random() < 0.5;
    btn.style.left = onLeft ? `${2 + Math.random() * 14}%` : `${80 + Math.random() * 12}%`;
    btn.style.setProperty('--dur', `${10 + Math.random() * 7}s`);
    btn.style.setProperty('--sway', `${(Math.random() - 0.5) * 60}px`);
    btn.textContent = messages[Math.floor(Math.random() * messages.length)] || '✨';
    btn.setAttribute('aria-label', `Pop bubble ${btn.textContent}`);

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (btn.classList.contains('is-popping')) return;
      btn.classList.add('is-popping');
      audio.sfx.bubblePop();
      spawnSparkles(e.clientX, e.clientY, ['#8ED3D0', '#f3b8c8', '#e6c889', '#ffffff']);
      setTimeout(() => btn.remove(), 260);
    });

    btn.addEventListener('animationend', () => btn.remove());
    bubblesLayer.appendChild(btn);
  }

  function initFireworks() {
    if (fireworks || !fireworksLayer) return;
    fireworks = new Fireworks(fireworksLayer, {
      autoresize: true,
      opacity: 0.55,
      acceleration: 1.03,
      friction: 0.96,
      gravity: 1.35,
      particles: isMobileViewport() ? 42 : 70,
      traceLength: 3,
      traceSpeed: 9,
      explosion: isMobileViewport() ? 4 : 6,
      intensity: 18,
      flickering: 40,
      hue: { min: 165, max: 350 },
      delay: { min: 35, max: 75 },
      rocketsPoint: { min: 20, max: 80 },
      lineWidth: {
        explosion: { min: 1.2, max: 3 },
        trace: { min: 1, max: 2 },
      },
      brightness: { min: 60, max: 90 },
      decay: { min: 0.015, max: 0.03 },
      mouse: { click: false, move: false, max: 1 },
    });
  }

  function launchBurst(count = 1, audio) {
    initFireworks();
    if (!fireworks) return;
    fireworks.launch(count);
    try {
      audio?.sfx.firework();
    } catch {
      // Never let audio interrupt UI flow
    }
  }

  function mount(container, ctx) {
    const { config, audio } = ctx;
    const c = config.celebration;
    bubblesLayer = document.getElementById('bubbles-layer');
    fireworksLayer = document.getElementById('fireworks-layer');

    root = document.createElement('section');
    root.id = 'screen-celebration';
    root.className = 'screen screen--celebration';
    root.hidden = true;

    root.innerHTML = `
      <div class="screen-inner">
        <div class="celebration-card">
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h1 class="celebration-title">${escapeHtml(c.headline)}</h1>
          <p class="celebration-sub">${escapeHtml(c.subheadline)}</p>
          <p class="celebration-hint">${escapeHtml(c.hint)}</p>

          <div class="celebration-actions">
            <button type="button" class="btn btn-primary" id="btn-launch-firework">
              ${escapeHtml(c.launchButton)} 🎆
            </button>
            <button type="button" class="btn btn-ghost" id="btn-scroll-next">
              ${escapeHtml(c.scrollCta)} ↓
            </button>
          </div>
        </div>
      </div>
    `;

    container.appendChild(root);

    // Tap anywhere in celebration screen to launch a firework
    root.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      launchBurst(2, audio);
    });

    root.querySelector('#btn-launch-firework').addEventListener('click', (e) => {
      e.stopPropagation();
      launchBurst(isMobileViewport() ? 2 : 4, audio);
    });

    root.querySelector('#btn-scroll-next').addEventListener('click', (e) => {
      e.stopPropagation();
      // Scroll IMMEDIATELY — never let audio block navigation
      ctx.onScrollNext?.();
      setTimeout(() => audio.sfx.softClick(), 0);
    });
  }

  function activate(ctx) {
    if (!root) return;
    root.hidden = false;
    active = true;
    initFireworks();

    if (!prefersReducedMotion()) {
      fireworks?.start();
      // Opening celebratory volley
      launchBurst(isMobileViewport() ? 3 : 5, ctx.audio);

      // Gentle poppable bubbles
      for (let i = 0; i < (isMobileViewport() ? 3 : 5); i++) {
        const tid = setTimeout(() => createBubble(ctx.config.celebration.bubbleMessages, ctx.audio), i * 650);
        bubbleTimeouts.push(tid);
      }
      if (!bubbleInterval) {
        bubbleInterval = window.setInterval(() => {
          createBubble(ctx.config.celebration.bubbleMessages, ctx.audio);
        }, isMobileViewport() ? 2200 : 1650);
      }
    }
  }

  function deactivate() {
    active = false;
    bubbleTimeouts.forEach((tid) => clearTimeout(tid));
    bubbleTimeouts = [];
    if (bubbleInterval) {
      clearInterval(bubbleInterval);
      bubbleInterval = 0;
    }
    fireworks?.stop();
    if (bubblesLayer) bubblesLayer.innerHTML = '';
    if (root) root.hidden = true;
  }

  function setAmbientBurstMode(enabled) {
    if (!fireworks) return;
    if (enabled && !prefersReducedMotion()) {
      fireworks.start();
    } else {
      fireworks.pause();
    }
  }

  function destroy() {
    deactivate();
    fireworks?.stop(true);
    root?.remove();
    root = null;
  }

  return { id: 'celebration', mount, activate, deactivate, setAmbientBurstMode, launchBurst, destroy };
}
