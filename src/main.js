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
import './styles/phase2.css';
import './styles/phase3.css';
import './styles/phase4.css';
import './styles/pdf-template.css';

import { config } from './config.js';
import { createAudioEngine } from './audio/audioEngine.js';
import { mountStarfieldScene } from './scenes/starfieldScene.js';
import { hasSharedWebGL } from './scenes/sharedRenderer.js';
import { prefersReducedMotion } from './utils/device.js';
import { createEnvelopeSection } from './sections/envelope.js';
import { createPatienceGateSection } from './sections/patienceGate.js';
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

function shouldForceGatePreview() {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('gate') === '1';
  } catch {
    return false;
  }
}

function createSlot(container, id) {
  const slot = document.createElement('div');
  slot.id = id;
  slot.className = 'section-slot';
  container.appendChild(slot);
  return slot;
}

function initLoader() {
  const loader = document.getElementById('app-loader');
  const title = document.getElementById('loader-title');
  const sub = document.getElementById('loader-sub');
  const fill = document.getElementById('loader-bar-fill');

  if (title && config.loader?.title) title.textContent = config.loader.title;
  if (sub && config.loader?.subtitle) sub.textContent = config.loader.subtitle;

  return {
    setProgress(pct) {
      if (fill) fill.style.width = `${Math.max(10, Math.min(100, pct))}%`;
    },
    done() {
      if (fill) fill.style.width = '100%';
      setTimeout(() => loader?.classList.add('is-done'), 260);
    },
  };
}

async function bootstrap() {
  const loader = initLoader();
  applyThemeAndMeta();
  loader.setProgress(35);

  const experience = document.getElementById('experience');
  const audioToggle = document.getElementById('audio-toggle');
  const menuToggle = document.getElementById('menu-toggle');
  const menuLabel = document.getElementById('menu-toggle-label');
  const sectionMenu = document.getElementById('section-menu');
  const sectionMenuTitle = document.getElementById('section-menu-title');
  const sectionMenuClose = document.getElementById('section-menu-close');
  const sectionMenuList = document.getElementById('section-menu-list');
  const dotsNav = document.getElementById('section-dots');
  const scrollProgress = document.getElementById('scroll-progress');
  const scrollProgressFill = document.getElementById('scroll-progress-fill');

  if (menuLabel && config.menu?.openLabel) menuLabel.textContent = config.menu.openLabel;
  if (sectionMenuTitle && config.menu?.heading) sectionMenuTitle.textContent = config.menu.heading;
  if (sectionMenuClose && config.menu?.closeLabel) {
    sectionMenuClose.setAttribute('aria-label', config.menu.closeLabel);
  }

  const toast = createToastManager();
  const audio = createAudioEngine(config.music, config.cassette?.tracks || []);

  // Persistent ambient Three.js starfield + sky lanterns (with CSS fallback)
  mountStarfieldScene(document.getElementById('global-bg'), config.theme);
  loader.setProgress(65);

  // Audio HUD toggle synced with shared multi-track engine
  function syncAudioButton(state) {
    if (!audioToggle) return;
    audioToggle.hidden = !config.music.enabled || !state.started;
    audioToggle.classList.toggle('is-playing', state.started && state.playing && !state.muted);
    audioToggle.setAttribute('aria-pressed', String(state.muted));
    audioToggle.setAttribute('aria-label', config.music.labels.toggleAria);
    const icon = audioToggle.querySelector('.hud-icon');
    const label = audioToggle.querySelector('.hud-label');
    if (icon) icon.textContent = state.muted ? '🔇' : state.playing ? '♪' : '❚❚';
    if (label) label.textContent = state.muted ? config.music.labels.soundOff : config.music.labels.soundOn;
  }

  audio.onChange(syncAudioButton);
  audioToggle?.addEventListener('click', () => audio.toggleMute());

  // Section menu drawer controls
  function closeMenu() {
    if (!sectionMenu) return;
    sectionMenu.hidden = true;
    sectionMenu.setAttribute('aria-hidden', 'true');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }

  menuToggle?.addEventListener('click', () => {
    if (!sectionMenu) return;
    audio.sfx.softClick();
    const opening = sectionMenu.hidden;
    sectionMenu.hidden = !opening;
    sectionMenu.setAttribute('aria-hidden', String(!opening));
    menuToggle.setAttribute('aria-expanded', String(opening));
  });
  sectionMenuClose?.addEventListener('click', closeMenu);
  sectionMenu?.addEventListener('click', (e) => {
    if (e.target === sectionMenu) closeMenu();
  });

  // Reading progress bar listener
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollProgress || scrollProgress.hidden || !scrollProgressFill) return;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
      scrollProgressFill.style.width = `${pct.toFixed(1)}%`;
    },
    { passive: true }
  );

  // Guaranteed DOM slot ordering (all 12 screens):
  // Envelope → Countdown → Celebration → Ramp Walk → Trophy Shelf → Bubbles → Rangoli → Cassette → Oracle → Wish Jar → PDF → Finale
  const slotEnvelope = createSlot(experience, 'slot-envelope');
  const slotCountdown = createSlot(experience, 'slot-countdown');
  const slotCelebration = createSlot(experience, 'slot-celebration');
  const slotRampWalk = createSlot(experience, 'slot-ramp-walk');
  const slotTrophyShelf = createSlot(experience, 'slot-trophy-shelf');
  const slotMemoryBubbles = createSlot(experience, 'slot-memory-bubbles');
  const slotCandleWish = createSlot(experience, 'slot-candle-wish');
  const slotRangoli = createSlot(experience, 'slot-rangoli');
  const slotOpenWhen = createSlot(experience, 'slot-open-when');
  const slotStoryQuiz = createSlot(experience, 'slot-story-quiz');
  const slotDesignStudio = createSlot(experience, 'slot-design-studio');
  const slotCassette = createSlot(experience, 'slot-cassette');
  const slotOracle = createSlot(experience, 'slot-oracle');
  const slotWishJar = createSlot(experience, 'slot-wish-jar');
  const slotWishBook = createSlot(experience, 'slot-wish-book');
  const slotFinalLetter = createSlot(experience, 'slot-final-letter');

  const envelope = createEnvelopeSection();
  const countdown = createCountdownSection();
  const celebration = createCelebrationSection();
  const fallbackMemories = createMemoriesSection();
  const wishJar = createWishJarSection();
  const wishBook = createWishBookSection();
  const finalLetter = createFinalLetterSection();

  let rampWalkMod = null;
  let trophyShelfMod = null;
  let memoryBubblesMod = null;
  let candleWishMod = null;
  let rangoliMod = null;
  let openWhenMod = null;
  let storyQuizMod = null;
  let designStudioMod = null;
  let cassetteMod = null;
  let oracleMod = null;
  let extraLoaded = false;
  let lazyLoadPromise = null;
  let usingFallbackMemories = false;
  let dotObserver = null;

  const use3DRampWalk = config.sections.rampWalk !== false && hasSharedWebGL() && !prefersReducedMotion();

  function ensureLazySectionsLoaded() {
    if (lazyLoadPromise) return lazyLoadPromise;
    extraLoaded = true;

    const tasks = [];

    if (use3DRampWalk) {
      tasks.push(
        import('./sections/rampWalk3d.js').then(({ createRampWalkSection }) => {
          rampWalkMod = createRampWalkSection();
          rampWalkMod.mount(slotRampWalk, {
            config,
            audio,
            onSkip: () => {
              const target =
                document.getElementById('screen-trophy-shelf') ||
                document.getElementById('screen-memory-bubbles') ||
                document.getElementById('screen-wish-jar');
              target?.scrollIntoView({ behavior: 'smooth' });
            },
            onFallback: () => {
              usingFallbackMemories = true;
              fallbackMemories.mount(slotRampWalk, { config, audio });
              fallbackMemories.show();
            },
          });
        })
      );
    } else if (config.sections.memories !== false) {
      usingFallbackMemories = true;
      fallbackMemories.mount(slotRampWalk, { config, audio });
    }

    if (config.sections.trophyShelf !== false) {
      tasks.push(
        import('./sections/trophyShelf.js').then(({ createTrophyShelfSection }) => {
          trophyShelfMod = createTrophyShelfSection();
          trophyShelfMod.mount(slotTrophyShelf, {
            config,
            audio,
            toast,
            onTrophyWishChange: (trophyWish) => wishBook.setTrophyWish(trophyWish, config),
          });
        })
      );
    }

    if (config.sections.memoryBubbles !== false) {
      tasks.push(
        import('./sections/memoryBubbles.js').then(({ createMemoryBubblesSection }) => {
          memoryBubblesMod = createMemoryBubblesSection();
          memoryBubblesMod.mount(slotMemoryBubbles, { config, audio, toast });
        })
      );
    }

    if (config.sections.candleWish !== false) {
      tasks.push(
        import('./sections/candleWish.js').then(({ createCandleWishSection }) => {
          candleWishMod = createCandleWishSection();
          candleWishMod.mount(slotCandleWish, { config, audio, toast });
        })
      );
    }

    if (config.sections.rangoli !== false) {
      tasks.push(
        import('./sections/rangoliCanvas.js').then(({ createRangoliSection }) => {
          rangoliMod = createRangoliSection();
          rangoliMod.mount(slotRangoli, {
            config,
            audio,
            toast,
            onRangoliPdfChange: (dataUrl) => wishBook.setRangoliArt(dataUrl, config),
          });
        })
      );
    }

    if (config.sections.openWhen !== false) {
      tasks.push(
        import('./sections/openWhen.js').then(({ createOpenWhenSection }) => {
          openWhenMod = createOpenWhenSection();
          openWhenMod.mount(slotOpenWhen, { config, audio });
        })
      );
    }

    if (config.sections.storyQuiz !== false) {
      tasks.push(
        import('./sections/storyQuiz.js').then(({ createStoryQuizSection }) => {
          storyQuizMod = createStoryQuizSection();
          storyQuizMod.mount(slotStoryQuiz, { config, audio });
        })
      );
    }

    if (config.sections.designStudio !== false) {
      tasks.push(
        import('./sections/designStudio.js').then(({ createDesignStudioSection }) => {
          designStudioMod = createDesignStudioSection();
          designStudioMod.mount(slotDesignStudio, {
            config,
            audio,
            toast,
            onDesignLookChange: (look) => wishBook.setDesignLook(look, config),
          });
        })
      );
    }

    if (config.sections.cassette !== false) {
      tasks.push(
        import('./sections/cassettePlayer.js').then(({ createCassetteSection }) => {
          cassetteMod = createCassetteSection();
          cassetteMod.mount(slotCassette, { config, audio });
        })
      );
    }

    if (config.sections.oracle !== false) {
      tasks.push(
        import('./sections/oracleCards.js').then(({ createOracleSection }) => {
          oracleMod = createOracleSection();
          oracleMod.mount(slotOracle, {
            config,
            audio,
            toast,
            onOracleChange: (cards) => wishBook.setOracleCards(cards, config),
          });
        })
      );
    }

    // Cache promise so callers always await in-flight module downloads (zero midnight race!)
    lazyLoadPromise = Promise.allSettled(tasks).then((results) => {
      results.forEach((r) => {
        if (r.status === 'rejected') {
          console.error('Lazy section load error:', r.reason);
        }
      });
    });
    return lazyLoadPromise;
  }

  function setupNavigation() {
    const items = [
      config.sections.celebration !== false && { sectionId: 'screen-celebration', label: config.nav.celebration },
      (config.sections.rampWalk !== false || config.sections.memories !== false) && {
        sectionId: usingFallbackMemories ? 'screen-memories' : 'screen-ramp-walk',
        label: config.nav.rampWalk || 'Runway',
      },
      config.sections.trophyShelf !== false && { sectionId: 'screen-trophy-shelf', label: config.nav.trophyShelf },
      config.sections.memoryBubbles !== false && { sectionId: 'screen-memory-bubbles', label: config.nav.memoryBubbles },
      config.sections.candleWish !== false && { sectionId: 'screen-candle-wish', label: config.nav.candleWish },
      config.sections.rangoli !== false && { sectionId: 'screen-rangoli', label: config.nav.rangoli },
      config.sections.openWhen !== false && { sectionId: 'screen-open-when', label: config.nav.openWhen },
      config.sections.storyQuiz !== false && { sectionId: 'screen-story-quiz', label: config.nav.storyQuiz },
      config.sections.designStudio !== false && { sectionId: 'screen-design-studio', label: config.nav.designStudio },
      config.sections.cassette !== false && { sectionId: 'screen-cassette', label: config.nav.cassette },
      config.sections.oracle !== false && { sectionId: 'screen-oracle', label: config.nav.oracle },
      config.sections.wishJar !== false && { sectionId: 'screen-wish-jar', label: config.nav.wishJar },
      config.sections.wishBook !== false && { sectionId: 'screen-wish-book', label: config.nav.wishBook },
      config.sections.finalLetter !== false && { sectionId: 'screen-final-letter', label: config.nav.finalLetter },
    ].filter(Boolean);

    if (dotsNav && items.length > 0) {
      dotsNav.innerHTML = items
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
    }

    if (sectionMenuList && items.length > 0) {
      sectionMenuList.innerHTML = items
        .map(
          (item, idx) =>
            `<li><button type="button" class="section-menu-link ${idx === 0 ? 'is-active' : ''}" data-target="${item.sectionId}"><span>${item.label}</span><span>→</span></button></li>`
        )
        .join('');
      sectionMenuList.querySelectorAll('.section-menu-link').forEach((btn) => {
        btn.addEventListener('click', () => {
          audio.sfx.softClick();
          closeMenu();
          document.getElementById(btn.dataset.target)?.scrollIntoView({ behavior: 'smooth' });
        });
      });
    }

    if (menuToggle) menuToggle.hidden = false;
    if (scrollProgress) scrollProgress.hidden = false;

    dotObserver?.disconnect();
    dotObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          dotsNav?.querySelectorAll('.section-dot').forEach((dot) => {
            dot.classList.toggle('is-active', dot.dataset.target === entry.target.id);
          });
          sectionMenuList?.querySelectorAll('.section-menu-link').forEach((link) => {
            link.classList.toggle('is-active', link.dataset.target === entry.target.id);
          });
          celebration.setAmbientBurstMode(entry.target.id === 'screen-celebration');
        });
      },
      { threshold: 0.2 }
    );

    items.forEach((item) => {
      const el = document.getElementById(item.sectionId);
      if (el) dotObserver.observe(el);
    });
  }

  async function revealMainExperience() {
    envelope.hide();
    countdown.hide();

    const loadPromise = ensureLazySectionsLoaded();

    if (config.sections.celebration !== false) {
      try {
        celebration.activate({ config, audio });
      } catch (err) {
        console.error('Celebration activate error:', err);
      }
    }
    if (config.sections.wishJar !== false) wishJar.show();
    if (config.sections.wishBook !== false) wishBook.show();
    if (config.sections.finalLetter !== false) finalLetter.show();

    window.scrollTo({ top: 0, behavior: 'auto' });

    await loadPromise;
    if (usingFallbackMemories) {
      fallbackMemories.show();
    } else {
      rampWalkMod?.show();
    }
    trophyShelfMod?.show();
    memoryBubblesMod?.show();
    candleWishMod?.show();
    rangoliMod?.show();
    openWhenMod?.show();
    storyQuizMod?.show();
    designStudioMod?.show();
    cassetteMod?.show();
    oracleMod?.show();

    setupNavigation();
  }

  function startCountdownOrCelebrate() {
    const previewSec = getPreviewSeconds();
    const targetMs = previewSec > 0 ? Date.now() + previewSec * 1000 : new Date(config.targetDate).getTime();

    if (config.sections.countdown !== false && targetMs > Date.now()) {
      envelope.hide();
      ensureLazySectionsLoaded();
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
    closeMenu();
    celebration.deactivate();
    rampWalkMod?.hide();
    fallbackMemories.hide();
    trophyShelfMod?.hide();
    memoryBubblesMod?.hide();
    candleWishMod?.hide();
    rangoliMod?.hide();
    openWhenMod?.hide();
    storyQuizMod?.hide();
    designStudioMod?.hide();
    cassetteMod?.hide();
    oracleMod?.hide();
    wishJar.hide();
    wishBook.hide();
    finalLetter.hide();
    countdown.hide();
    if (dotsNav) dotsNav.hidden = true;
    if (menuToggle) menuToggle.hidden = true;
    if (scrollProgress) scrollProgress.hidden = true;
    dotObserver?.disconnect();

    if (config.sections.envelope !== false) {
      envelope.reset();
      envelope.show();
    } else {
      startCountdownOrCelebrate();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Mount core Phase 1 sections ONLY when unlocked (zero DOM leakage before 11:55 PM IST!)
  let appMounted = false;
  function mountAndEnterApp() {
    if (appMounted) {
      if (config.sections.envelope !== false) {
        envelope.show();
      } else {
        startCountdownOrCelebrate();
      }
      return;
    }
    appMounted = true;

    if (config.sections.envelope !== false) {
      envelope.mount(slotEnvelope, {
        config,
        audio,
        onOpened: startCountdownOrCelebrate,
      });
      const el = document.getElementById('screen-envelope');
      if (el) el.dataset.ctaTap = config.envelope.ctaTap;
    }

    if (config.sections.countdown !== false) {
      countdown.mount(slotCountdown, {
        config,
        audio,
        onComplete: revealMainExperience,
      });
    }

    if (config.sections.celebration !== false) {
      celebration.mount(slotCelebration, {
        config,
        audio,
        onScrollNext: async () => {
          await ensureLazySectionsLoaded();
          const candidates = [
            'screen-ramp-walk',
            'screen-memories',
            'screen-trophy-shelf',
            'screen-memory-bubbles',
            'screen-candle-wish',
            'screen-rangoli',
            'screen-wish-jar',
          ];
          const next = candidates
            .map((id) => document.getElementById(id))
            .find((el) => el && !el.hidden);
          if (next) {
            const top = Math.max(0, next.getBoundingClientRect().top + window.scrollY);
            window.scrollTo({ top, behavior: 'smooth' });
          } else {
            window.scrollTo({ top: window.scrollY + window.innerHeight, behavior: 'smooth' });
          }
        },
      });
    }

    if (config.sections.wishJar !== false) {
      wishJar.mount(slotWishJar, {
        config,
        audio,
        toast,
        onWishesChange: (updatedWishes) => wishBook.setWishes(updatedWishes, config),
      });
    }

    if (config.sections.wishBook !== false) {
      wishBook.mount(slotWishBook, { config, audio, toast });
      wishBook.setWishes(wishJar.getWishes(), config);
    }

    if (config.sections.finalLetter !== false) {
      finalLetter.mount(slotFinalLetter, {
        config,
        audio,
        onReplay: replayExperience,
      });
    }

    if (config.sections.envelope !== false) {
      envelope.show();
    } else {
      startCountdownOrCelebrate();
    }
  }

  loader.setProgress(88);
  if (document.fonts?.ready) {
    try {
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]);
    } catch {
      // Proceed even if font promise throws
    }
  }

  // Patience Gate: hard-lock full site until config.unlockAt (2026-12-31T23:55:00+05:30).
  // Nothing else is even mounted in the DOM until 11:55:00 PM IST!
  // Bypassed only when ?preview=10 is present so testing always works.
  const unlockMs = config.unlockAt ? new Date(config.unlockAt).getTime() : 0;
  const gateEnabled = config.patienceGate?.enabled !== false && unlockMs > 0;
  const bypassGate = getPreviewSeconds() > 0;
  const forceGate = shouldForceGatePreview();

  if (gateEnabled && ((Date.now() < unlockMs && !bypassGate) || forceGate)) {
    const gate = createPatienceGateSection();
    gate.mount(experience, {
      config,
      unlockMs: forceGate ? Date.now() + 300000 : unlockMs,
      onUnlock: () => {
        mountAndEnterApp();
      },
    });
  } else {
    mountAndEnterApp();
  }

  loader.done();
}

bootstrap();
