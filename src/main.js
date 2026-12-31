// Self-hosted fonts (zero external CDN dependency; Devanagari included for Hindi wishes & PDF)
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import '@fontsource/caveat/600.css';
import '@fontsource/caveat/700.css';
import '@fontsource/noto-sans-devanagari/400.css';
import '@fontsource/noto-sans-devanagari/600.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import './styles/pdf-template.css';

import { config } from './config.js';
import { createAudioEngine } from './audio/audioEngine.js';
import { mountStarfieldScene } from './scenes/starfieldScene.js';
import { createEnvelopeSection } from './sections/envelope.js';
import { createCountdownSection } from './sections/countdown.js';
import { createCelebrationSection } from './sections/celebration.js';
import { createMemoriesSection } from './sections/memories.js';
import { createWishJarSection } from './sections/wishJar.js';
import { createWishBookSection } from './sections/wishBook.js';
import { createFinalLetterSection } from './sections/finalLetter.js';

function applyThemeAndMeta() {
  document.title = config.pageTitle;
  const root = document.documentElement.style;
  const t = config.theme;
  root.setProperty('--bg-midnight', t.bgMidnight);
  root.setProperty('--bg-surface', t.bgSurface);
  root.setProperty('--bg-card', t.bgCard);
  root.setProperty('--aqua-splash', t.aquaSplash);
  root.setProperty('--blush-pink', t.blushPink);
  root.setProperty('--champagne-gold', t.champagneGold);
  root.setProperty('--ink-light', t.inkLight);
  root.setProperty('--ink-muted', t.inkMuted);
  root.setProperty('--ink-dark', t.inkDark);
  root.setProperty('--wax-crimson', t.waxCrimson);
}

function createToastManager() {
  const root = document.getElementById('toast-root');
  return function showToast(message) {
    if (!root || !message) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    root.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 320);
    }, 3000);
  };
}

function getPreviewSeconds() {
  try {
    const params = new URLSearchParams(window.location.search);
    const val = Number(params.get('preview'));
    return Number.isFinite(val) && val > 0 ? Math.min(val, 300) : 0;
  } catch {
    return 0;
  }
}

function bootstrap() {
  applyThemeAndMeta();

  const experience = document.getElementById('experience');
  const audioToggle = document.getElementById('audio-toggle');
  const dotsNav = document.getElementById('section-dots');
  const toast = createToastManager();
  const audio = createAudioEngine(config.music);

  // Persistent ambient Three.js starfield + sky lanterns (with CSS fallback)
  mountStarfieldScene(document.getElementById('global-bg'), config.theme);

  // Audio HUD toggle
  function syncAudioButton(state) {
    if (!audioToggle) return;
    audioToggle.hidden = !config.music.enabled || !state.started;
    audioToggle.classList.toggle('is-playing', state.started && !state.muted);
    audioToggle.setAttribute('aria-pressed', String(state.muted));
    audioToggle.setAttribute('aria-label', config.music.labels.toggleAria);
    const icon = audioToggle.querySelector('.hud-icon');
    const label = audioToggle.querySelector('.hud-label');
    if (icon) icon.textContent = state.muted ? '🔇' : '♪';
    if (label) label.textContent = state.muted ? config.music.labels.soundOff : config.music.labels.soundOn;
  }

  audio.onChange(syncAudioButton);
  audioToggle?.addEventListener('click', () => {
    audio.toggleMute();
  });

  // Modular section registry (easy drop-in for Phase 2 & Phase 3)
  const envelope = createEnvelopeSection();
  const countdown = createCountdownSection();
  const celebration = createCelebrationSection();
  const memories = createMemoriesSection();
  const wishJar = createWishJarSection();
  const wishBook = createWishBookSection();
  const finalLetter = createFinalLetterSection();

  const mainFlowIds = [
    { key: 'celebration', sectionId: 'screen-celebration', label: config.nav.celebration, mod: celebration },
    { key: 'memories', sectionId: 'screen-memories', label: config.nav.memories, mod: memories },
    { key: 'wishJar', sectionId: 'screen-wish-jar', label: config.nav.wishJar, mod: wishJar },
    { key: 'wishBook', sectionId: 'screen-wish-book', label: config.nav.wishBook, mod: wishBook },
    { key: 'finalLetter', sectionId: 'screen-final-letter', label: config.nav.finalLetter, mod: finalLetter },
  ].filter((item) => config.sections[item.key] !== false);

  let dotObserver = null;

  function setupSectionDots() {
    if (!dotsNav || mainFlowIds.length === 0) return;
    dotsNav.innerHTML = mainFlowIds
      .map(
        (item, idx) =>
          `<button type="button" class="section-dot ${idx === 0 ? 'is-active' : ''}" data-target="${item.sectionId}" title="${item.label}" aria-label="${item.label}"></button>`
      )
      .join('');
    dotsNav.hidden = false;

    dotsNav.querySelectorAll('.section-dot').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.sfx.softClick();
        document.getElementById(btn.dataset.target)?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    dotObserver?.disconnect();
    dotObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          dotsNav.querySelectorAll('.section-dot').forEach((dot) => {
            dot.classList.toggle('is-active', dot.dataset.target === entry.target.id);
          });
          // Ease fireworks density slightly when reading lower sections
          if (entry.target.id === 'screen-celebration') {
            celebration.setAmbientBurstMode(true);
          } else {
            celebration.setAmbientBurstMode(false);
          }
        });
      },
      { threshold: 0.32 }
    );

    mainFlowIds.forEach((item) => {
      const el = document.getElementById(item.sectionId);
      if (el) dotObserver.observe(el);
    });
  }

  function revealMainExperience() {
    envelope.hide();
    countdown.hide();

    if (config.sections.celebration !== false) {
      celebration.activate({ config, audio });
    }
    if (config.sections.memories !== false) memories.show();
    if (config.sections.wishJar !== false) wishJar.show();
    if (config.sections.wishBook !== false) wishBook.show();
    if (config.sections.finalLetter !== false) finalLetter.show();

    setupSectionDots();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function startCountdownOrCelebrate() {
    const previewSec = getPreviewSeconds();
    const targetMs = previewSec > 0 ? Date.now() + previewSec * 1000 : new Date(config.targetDate).getTime();

    if (config.sections.countdown !== false && targetMs > Date.now()) {
      envelope.hide();
      countdown.start(targetMs, previewSec > 0, {
        config,
        audio,
        onComplete: revealMainExperience,
      });
    } else {
      revealMainExperience();
    }
  }

  function replayExperience() {
    celebration.deactivate();
    memories.hide();
    wishJar.hide();
    wishBook.hide();
    finalLetter.hide();
    countdown.hide();
    if (dotsNav) dotsNav.hidden = true;
    dotObserver?.disconnect();

    if (config.sections.envelope !== false) {
      envelope.reset();
      envelope.show();
    } else {
      startCountdownOrCelebrate();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Mount all enabled sections
  if (config.sections.envelope !== false) {
    envelope.mount(experience, {
      config,
      audio,
      onOpened: startCountdownOrCelebrate,
    });
    const el = document.getElementById('screen-envelope');
    if (el) el.dataset.ctaTap = config.envelope.ctaTap;
  }

  if (config.sections.countdown !== false) {
    countdown.mount(experience, {
      config,
      audio,
      onComplete: revealMainExperience,
    });
  }

  if (config.sections.celebration !== false) {
    celebration.mount(experience, {
      config,
      audio,
      onScrollNext: () => {
        const next = document.getElementById('screen-memories') || document.getElementById('screen-wish-jar');
        next?.scrollIntoView({ behavior: 'smooth' });
      },
    });
  }

  if (config.sections.memories !== false) {
    memories.mount(experience, { config, audio });
  }

  if (config.sections.wishJar !== false) {
    wishJar.mount(experience, {
      config,
      audio,
      toast,
      onWishesChange: (updatedWishes) => wishBook.setWishes(updatedWishes, config),
    });
  }

  if (config.sections.wishBook !== false) {
    wishBook.mount(experience, { config, audio, toast });
    wishBook.setWishes(wishJar.getWishes(), config);
  }

  if (config.sections.finalLetter !== false) {
    finalLetter.mount(experience, {
      config,
      audio,
      onReplay: replayExperience,
    });
  }

  // Initial state: show envelope if enabled, else countdown / celebration
  if (config.sections.envelope !== false) {
    envelope.show();
  } else {
    startCountdownOrCelebrate();
  }
}

bootstrap();
