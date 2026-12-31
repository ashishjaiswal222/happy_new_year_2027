import { escapeHtml } from '../utils/device.js';

/**
 * Phase 3 — Retro Cassette Player.
 * Controls the single shared audio engine (3 original Tone.js retro loops, zero overlap).
 */
export function createCassetteSection() {
  let root = null;
  let unsubAudio = null;

  function mount(container, ctx) {
    const { config, audio } = ctx;
    const c = config.cassette;

    root = document.createElement('section');
    root.id = 'screen-cassette';
    root.className = 'screen screen--cassette';
    root.hidden = true;

    const trackPillsHtml = c.tracks
      .map(
        (t, idx) => `
        <button type="button" class="cassette-track-pill" data-track-idx="${idx}" style="--track-accent:${escapeHtml(t.accent)}">
          <span class="cassette-track-num">0${idx + 1}</span>
          <span class="cassette-track-meta">
            <strong>${escapeHtml(t.title)}</strong>
            <small>${escapeHtml(t.mood)}</small>
          </span>
        </button>`
      )
      .join('');

    root.innerHTML = `
      <div class="screen-inner">
        <div class="section-header">
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h2 class="section-title">${escapeHtml(c.heading)}</h2>
          <p class="section-sub">${escapeHtml(c.subtext)}</p>
        </div>

        <div class="cassette-deck" id="cassette-deck">
          <div class="cassette-top-bar">
            <span class="cassette-brand">${escapeHtml(c.deckTitle)}</span>
            <span class="cassette-status" id="cassette-status">${escapeHtml(c.labels.paused)}</span>
          </div>

          <div class="cassette-shell">
            <div class="cassette-label-strip" id="cassette-label-strip">
              <strong id="cassette-track-title">${escapeHtml(c.tracks[0]?.title || '')}</strong>
              <span id="cassette-track-mood">${escapeHtml(c.tracks[0]?.mood || '')}</span>
            </div>

            <div class="cassette-window">
              <div class="cassette-reel" id="reel-left" aria-hidden="true">
                <span class="reel-spokes"></span>
              </div>
              <div class="cassette-tape-bridge" aria-hidden="true"></div>
              <div class="cassette-reel" id="reel-right" aria-hidden="true">
                <span class="reel-spokes"></span>
              </div>
            </div>
          </div>

          <div class="cassette-controls">
            <button type="button" class="btn btn-primary cassette-btn" id="cas-play-btn">
              ${escapeHtml(c.labels.play)}
            </button>
            <button type="button" class="btn btn-ghost cassette-btn" id="cas-next-btn">
              ${escapeHtml(c.labels.next)} ⏭
            </button>
            <button type="button" class="btn btn-ghost cassette-btn" id="cas-mute-btn">
              ${escapeHtml(c.labels.mute)}
            </button>
          </div>

          <div class="cassette-vol-row">
            <label for="cas-volume">${escapeHtml(c.labels.volume)}</label>
            <input id="cas-volume" type="range" min="0" max="1" step="0.02" value="0.78" />
          </div>

          <div class="cassette-tracks">${trackPillsHtml}</div>
        </div>
      </div>
    `;

    container.appendChild(root);

    const deck = root.querySelector('#cassette-deck');
    const statusEl = root.querySelector('#cassette-status');
    const titleEl = root.querySelector('#cassette-track-title');
    const moodEl = root.querySelector('#cassette-track-mood');
    const playBtn = root.querySelector('#cas-play-btn');
    const muteBtn = root.querySelector('#cas-mute-btn');
    const volSlider = root.querySelector('#cas-volume');
    const strip = root.querySelector('#cassette-label-strip');

    function sync(state) {
      const isSpinning = state.playing && !state.muted;
      deck.classList.toggle('is-spinning', isSpinning);
      statusEl.textContent = isSpinning ? c.labels.nowPlaying : c.labels.paused;
      playBtn.textContent = state.playing ? `⏸ ${c.labels.pause}` : `▶ ${c.labels.play}`;
      muteBtn.textContent = state.muted ? `🔇 ${c.labels.unmute}` : `🔊 ${c.labels.mute}`;
      volSlider.value = String(state.volume ?? 0.78);

      const t = c.tracks[state.trackIndex] || c.tracks[0];
      if (t) {
        titleEl.textContent = t.title;
        moodEl.textContent = t.mood;
        strip.style.setProperty('--tape-accent', t.accent);
      }

      root.querySelectorAll('.cassette-track-pill').forEach((pill) => {
        pill.classList.toggle('is-active', Number(pill.dataset.trackIdx) === state.trackIndex);
      });
    }

    unsubAudio = audio.onChange(sync);
    sync(audio.getState());

    playBtn.addEventListener('click', () => audio.togglePlay());
    root.querySelector('#cas-next-btn').addEventListener('click', () => audio.nextTrack());
    muteBtn.addEventListener('click', () => audio.toggleMute());
    volSlider.addEventListener('input', (e) => audio.setVolume(e.target.value));

    root.querySelectorAll('.cassette-track-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        audio.selectTrack(Number(pill.dataset.trackIdx));
      });
    });
  }

  function show() {
    if (root) root.hidden = false;
  }

  function hide() {
    if (root) root.hidden = true;
  }

  function destroy() {
    unsubAudio?.();
    root?.remove();
    root = null;
  }

  return { id: 'cassette', mount, show, hide, destroy };
}
