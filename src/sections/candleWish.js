import { assetUrl } from '../utils/assets.js';
import { escapeHtml } from '../utils/device.js';

/**
 * Feature 2 — Christmas Candle Wish.
 * Blow gently into the mic (requested ONLY on tap; records/uploads nothing; stops stream immediately)
 * OR tap the flickering flame / button to blow it out and reveal the wish.
 */
export function createCandleWishSection() {
  let root = null;
  let blown = false;
  let audioStream = null;
  let audioCtx = null;
  let monitorRaf = 0;

  function stopMic() {
    if (monitorRaf) {
      cancelAnimationFrame(monitorRaf);
      monitorRaf = 0;
    }
    if (audioStream) {
      audioStream.getTracks().forEach((t) => t.stop());
      audioStream = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  }

  function mount(container, ctx) {
    const { config, audio, toast } = ctx;
    const c = config.candleWish;

    root = document.createElement('section');
    root.id = 'screen-candle-wish';
    root.className = 'screen screen--candle-wish';
    root.hidden = true;

    root.innerHTML = `
      <div class="screen-inner">
        <div class="section-header">
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h2 class="section-title">${escapeHtml(c.heading)}</h2>
          <p class="section-sub">${escapeHtml(c.subtext)}</p>
        </div>

        <div class="candle-stage" id="candle-stage">
          <div class="candle-house-frame">
            <img src="${escapeHtml(assetUrl(c.photo))}" alt="${escapeHtml(c.heading)}" class="candle-house-img" loading="lazy" />
            <button type="button" class="candle-flame-btn" id="candle-flame-btn" aria-label="${escapeHtml(c.tapButton)}">
              <span class="candle-glow" id="candle-glow" aria-hidden="true"></span>
              <span class="candle-flame" id="candle-flame" aria-hidden="true"></span>
              <span class="candle-smoke" id="candle-smoke" aria-hidden="true">
                <span></span><span></span><span></span>
              </span>
            </button>
          </div>

          <p class="candle-status" id="candle-status"></p>

          <div class="candle-actions">
            <button type="button" class="btn btn-primary" id="btn-candle-mic">
              🎤 ${escapeHtml(c.blowButton)}
            </button>
            <button type="button" class="btn btn-ghost" id="btn-candle-tap">
              💨 ${escapeHtml(c.tapButton)}
            </button>
            <button type="button" class="btn btn-ghost" id="btn-candle-relight" hidden>
              🕯️ ${escapeHtml(c.relightButton)}
            </button>
          </div>

          <div class="candle-wish-card" id="candle-wish-card" hidden>
            <p class="eyebrow" style="color:#367e7b;">${escapeHtml(c.wishKicker)}</p>
            <h3 class="candle-wish-title">${escapeHtml(c.wishTitle)}</h3>
            <p class="candle-wish-body">${escapeHtml(c.wishBody)}</p>
            <p class="candle-wish-sign">${escapeHtml(c.wishSignOff)}</p>
          </div>
        </div>
      </div>
    `;

    container.appendChild(root);

    const stage = root.querySelector('#candle-stage');
    const flameBtn = root.querySelector('#candle-flame-btn');
    const statusEl = root.querySelector('#candle-status');
    const micBtn = root.querySelector('#btn-candle-mic');
    const tapBtn = root.querySelector('#btn-candle-tap');
    const relightBtn = root.querySelector('#btn-candle-relight');
    const wishCard = root.querySelector('#candle-wish-card');

    function blowOut() {
      if (blown) return;
      blown = true;
      stopMic();
      stage.classList.add('is-blown');
      statusEl.textContent = '';
      micBtn.hidden = true;
      tapBtn.hidden = true;
      relightBtn.hidden = false;
      wishCard.hidden = false;
      audio.sfx.envelopeOpen();
    }

    function relight() {
      blown = false;
      stopMic();
      stage.classList.remove('is-blown');
      statusEl.textContent = '';
      micBtn.hidden = false;
      tapBtn.hidden = false;
      relightBtn.hidden = true;
      wishCard.hidden = true;
      audio.sfx.softClick();
    }

    flameBtn.addEventListener('click', blowOut);
    tapBtn.addEventListener('click', blowOut);
    relightBtn.addEventListener('click', relight);

    micBtn.addEventListener('click', async () => {
      if (blown) return;
      if (!navigator.mediaDevices?.getUserMedia) {
        statusEl.textContent = c.micDeniedNote;
        toast(c.micDeniedNote);
        return;
      }
      try {
        // Request mic ONLY on explicit user click; never record or upload anything
        audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const source = audioCtx.createMediaStreamSource(audioStream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        const data = new Uint8Array(analyser.frequencyBinCount);
        statusEl.textContent = c.listeningLabel;
        let sustainedBlowFrames = 0;

        const detectBlow = () => {
          if (blown || !audioStream) return;
          analyser.getByteTimeDomainData(data);
          let sumSq = 0;
          for (let i = 0; i < data.length; i++) {
            const norm = (data[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / data.length);
          if (rms > 0.16) {
            sustainedBlowFrames += 1;
            if (sustainedBlowFrames >= 6) {
              blowOut();
              return;
            }
          } else {
            sustainedBlowFrames = Math.max(0, sustainedBlowFrames - 1);
          }
          monitorRaf = requestAnimationFrame(detectBlow);
        };
        monitorRaf = requestAnimationFrame(detectBlow);
      } catch {
        stopMic();
        statusEl.textContent = c.micDeniedNote;
        toast(c.micDeniedNote);
      }
    });
  }

  function show() {
    if (root) root.hidden = false;
  }

  function hide() {
    stopMic();
    if (root) root.hidden = true;
  }

  function destroy() {
    stopMic();
    root?.remove();
    root = null;
  }

  return { id: 'candleWish', mount, show, hide, destroy };
}
