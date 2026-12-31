import { createRangoliDividerSvg, createRangoliSvg } from '../components/rangoliSvg.js';
import { assetUrl } from '../utils/assets.js';
import { escapeHtml, prefersReducedMotion } from '../utils/device.js';

/**
 * Phase 3 — Grand Finale.
 * Letter types itself out (with Skip button), then:
 *   1) Ornate rangoli blooms beneath the signature
 *   2) Warm golden lanterns rise around the sheet
 *   3) Crisp Canvas particle fireworks spell `config.to` dynamically (never hard-coded!)
 *   4) Replay button resets cleanly to the Envelope
 */
function buildNamePoints(text, width, height) {
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const ctx = off.getContext('2d');
  ctx.clearRect(0, 0, width, height);

  const fontSize = Math.min(Math.floor(width / Math.max(text.length * 0.72, 3.6)), Math.floor(height * 0.56));
  ctx.font = `700 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, width / 2, height / 2);

  const data = ctx.getImageData(0, 0, width, height).data;
  const step = Math.max(4, Math.floor(width / 120));
  const points = [];
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (data[(y * width + x) * 4 + 3] > 140) {
        points.push({ x, y });
      }
    }
  }
  return points;
}

export function createFinalLetterSection() {
  let root = null;
  let typingTimer = 0;
  let fireworksRaf = 0;
  let typingStarted = false;
  let typingFinished = false;
  let io = null;

  function launchNameFireworks(canvas, nameText, palette, audio) {
    if (!canvas) return;
    if (fireworksRaf) cancelAnimationFrame(fireworksRaf);

    const w = Math.max(canvas.clientWidth, 300);
    const h = Math.max(canvas.clientHeight, 150);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const targets = buildNamePoints(nameText, w, h);
    if (targets.length === 0) return;

    const particles = targets.map((pt, i) => ({
      x: w / 2 + (Math.random() - 0.5) * 40,
      y: h + 16,
      tx: pt.x,
      ty: pt.y,
      color: palette[i % palette.length],
      size: 1.8 + Math.random() * 1.4,
      speed: 0.045 + Math.random() * 0.045,
      twinkle: Math.random() * Math.PI * 2,
    }));

    audio?.sfx.midnightFanfare();
    const start = performance.now();

    function frame(now) {
      const elapsed = (now - start) * 0.001;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.x += (p.tx - p.x) * p.speed;
        p.y += (p.ty - p.y) * p.speed;
        const glow = 0.65 + Math.sin(elapsed * 4 + p.twinkle) * 0.35;
        ctx.globalAlpha = prefersReducedMotion() ? 1 : glow;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!prefersReducedMotion() && elapsed < 16) {
        fireworksRaf = requestAnimationFrame(frame);
      }
    }

    fireworksRaf = requestAnimationFrame(frame);
  }

  function mount(container, ctx) {
    const { config, audio, onReplay } = ctx;
    const c = config.finalLetter;

    root = document.createElement('section');
    root.id = 'screen-final-letter';
    root.className = 'screen screen--final-letter';
    root.hidden = true;

    const lanternsHtml = Array.from({ length: 8 })
      .map(
        (_, i) =>
          `<span class="finale-lantern" style="left:${8 + i * 11.5}%; animation-delay:${(i * 0.65).toFixed(2)}s;" aria-hidden="true"></span>`
      )
      .join('');

    root.innerHTML = `
      <div class="finale-lanterns-layer" id="finale-lanterns" hidden aria-hidden="true">${lanternsHtml}</div>

      <div class="screen-inner">
        <div class="section-header">
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h2 class="section-title">${escapeHtml(c.heading)}</h2>
        </div>

        <div class="finale-fireworks-box">
          <canvas id="finale-name-canvas" class="finale-name-canvas" aria-label="${escapeHtml(config.to)} fireworks tribute"></canvas>
          <span class="finale-badge" id="finale-badge" hidden>${escapeHtml(c.finaleBadge || '')}</span>
        </div>

        <article class="letter-sheet">
          <div class="letter-top-row">
            <p class="letter-date">${escapeHtml(c.dateStamp)}</p>
            <button type="button" class="btn btn-ghost letter-skip-btn" id="btn-skip-typing">
              ${escapeHtml(c.skipTypingLabel || 'Skip typing')}
            </button>
          </div>
          <p class="letter-salutation">${escapeHtml(c.salutation)}</p>
          <div id="letter-body-typed" class="letter-body-typed"></div>
          <div id="letter-after" class="letter-after" hidden>
            <div class="finale-rangoli-bloom" id="finale-rangoli-bloom">
              ${createRangoliSvg({ size: 170, primary: '#367e7b', secondary: '#c9a25c', accent: '#cf7c95', opacity: 0.9 })}
            </div>
            <div style="margin:18px 0;">
              ${createRangoliDividerSvg({ primary: '#367e7b', secondary: '#c9a25c', accent: '#cf7c95', width: 220 })}
            </div>
            <p class="letter-closing">${escapeHtml(c.closing)}</p>
            <p class="letter-signature">${escapeHtml(c.signature)}</p>
            <div class="voice-note-wrap" id="voice-note-wrap" hidden>
              <button type="button" class="btn voice-note-btn" id="voice-note-btn" aria-pressed="false">
                <span class="voice-eq" aria-hidden="true"><span></span><span></span><span></span></span>
                <span id="voice-note-label">${escapeHtml(config.voiceNote?.label || 'Hear me')}</span>
              </button>
              <small class="voice-note-hint">${escapeHtml(config.voiceNote?.hint || '')}</small>
            </div>
          </div>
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

    const typedEl = root.querySelector('#letter-body-typed');
    const afterEl = root.querySelector('#letter-after');
    const skipBtn = root.querySelector('#btn-skip-typing');
    const bloomEl = root.querySelector('#finale-rangoli-bloom');
    const lanternsEl = root.querySelector('#finale-lanterns');
    const badgeEl = root.querySelector('#finale-badge');
    const nameCanvas = root.querySelector('#finale-name-canvas');

    function finishTyping(triggerEffects = true) {
      if (typingTimer) {
        clearInterval(typingTimer);
        typingTimer = 0;
      }
      typingFinished = true;
      skipBtn.hidden = true;
      typedEl.innerHTML = c.paragraphs.map((p) => `<p class="letter-paragraph">${escapeHtml(p)}</p>`).join('');
      afterEl.hidden = false;
      bloomEl?.classList.add('is-blooming');
      lanternsEl.hidden = false;
      if (badgeEl) badgeEl.hidden = false;
      if (triggerEffects) {
        launchNameFireworks(
          nameCanvas,
          config.to,
          [config.theme.aquaSplash, config.theme.champagneGold, config.theme.blushPink, '#ffffff'],
          audio
        );
      }
    }

    function startTyping() {
      if (typingStarted) return;
      typingStarted = true;
      if (prefersReducedMotion()) {
        finishTyping(true);
        return;
      }

      const fullParagraphs = c.paragraphs;
      let pIdx = 0;
      let cIdx = 0;
      typedEl.innerHTML = '';
      const activeP = () => {
        let el = typedEl.children[pIdx];
        if (!el) {
          el = document.createElement('p');
          el.className = 'letter-paragraph is-typing';
          typedEl.appendChild(el);
        }
        return el;
      };

      typingTimer = window.setInterval(() => {
        if (pIdx >= fullParagraphs.length) {
          finishTyping(true);
          return;
        }
        const text = fullParagraphs[pIdx];
        const el = activeP();
        cIdx += 2; // smooth brisk reading cadence
        el.textContent = text.slice(0, cIdx);
        if (cIdx >= text.length) {
          el.classList.remove('is-typing');
          pIdx += 1;
          cIdx = 0;
        }
      }, 28);
    }

    skipBtn.addEventListener('click', () => {
      audio.sfx.softClick();
      finishTyping(true);
    });

    root.querySelector('#btn-replay').addEventListener('click', () => {
      stopVoiceNote();
      audio.sfx.replay();
      onReplay?.();
    });

    // Optional Voice Note ("Hear me") — auto-hides if public/audio/voice.mp3 is missing
    const voiceWrap = root.querySelector('#voice-note-wrap');
    const voiceBtn = root.querySelector('#voice-note-btn');
    const voiceLabel = root.querySelector('#voice-note-label');
    let voiceAudio = null;
    let voicePlaying = false;

    function stopVoiceNote() {
      if (voiceAudio) {
        voiceAudio.pause();
        voiceAudio.currentTime = 0;
      }
      voicePlaying = false;
      audio.setDucking(false);
      voiceBtn?.classList.remove('is-playing');
      voiceBtn?.setAttribute('aria-pressed', 'false');
      if (voiceLabel && config.voiceNote?.label) voiceLabel.textContent = config.voiceNote.label;
    }

    if (config.sections.voiceNote !== false && config.voiceNote?.file && voiceWrap && voiceBtn) {
      const voiceSrc = assetUrl(config.voiceNote.file);
      fetch(voiceSrc, { method: 'HEAD' })
        .then((res) => {
          const ct = res.headers.get('content-type') || '';
          if (!res.ok || ct.includes('text/html')) return;
          voiceAudio = new Audio(voiceSrc);
          voiceAudio.preload = 'metadata';
          voiceWrap.hidden = false;

          voiceAudio.addEventListener('ended', () => stopVoiceNote());
          voiceAudio.addEventListener('error', () => {
            stopVoiceNote();
            voiceWrap.hidden = true;
          });

          voiceBtn.addEventListener('click', async () => {
            if (!voiceAudio) return;
            if (voicePlaying) {
              voiceAudio.pause();
              voicePlaying = false;
              audio.setDucking(false);
              voiceBtn.classList.remove('is-playing');
              voiceBtn.setAttribute('aria-pressed', 'false');
              voiceLabel.textContent = config.voiceNote.label;
            } else {
              audio.setDucking(true);
              try {
                await voiceAudio.play();
                voicePlaying = true;
                voiceBtn.classList.add('is-playing');
                voiceBtn.setAttribute('aria-pressed', 'true');
                voiceLabel.textContent = config.voiceNote.playingLabel;
              } catch {
                audio.setDucking(false);
              }
            }
          });
        })
        .catch(() => {
          // File missing or blocked — keep button cleanly hidden
        });
    }

    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !root.hidden && !typingStarted) {
            startTyping();
          }
        });
      },
      { threshold: 0.25 }
    );
    io.observe(root);

    root._resetFinale = () => {
      if (typingTimer) clearInterval(typingTimer);
      if (fireworksRaf) cancelAnimationFrame(fireworksRaf);
      typingTimer = 0;
      fireworksRaf = 0;
      typingStarted = false;
      typingFinished = false;
      typedEl.innerHTML = '';
      afterEl.hidden = true;
      skipBtn.hidden = false;
      bloomEl?.classList.remove('is-blooming');
      lanternsEl.hidden = true;
      if (badgeEl) badgeEl.hidden = true;
      const fctx = nameCanvas.getContext('2d');
      fctx?.clearRect(0, 0, nameCanvas.width, nameCanvas.height);
    };
  }

  function show() {
    if (root) root.hidden = false;
  }

  function hide() {
    root?._resetFinale?.();
    if (root) root.hidden = true;
  }

  function destroy() {
    if (typingTimer) clearInterval(typingTimer);
    if (fireworksRaf) cancelAnimationFrame(fireworksRaf);
    io?.disconnect();
    root?.remove();
    root = null;
  }

  return { id: 'finalLetter', mount, show, hide, destroy };
}
