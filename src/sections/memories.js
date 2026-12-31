import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { assetUrl } from '../utils/assets.js';
import { escapeHtml, prefersReducedMotion } from '../utils/device.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Screen 4 — Memories: tilting polaroids on a ramp-walk runway with spotlights,
 * GSAP ScrollTrigger reveals, styled missing-photo placeholders & tap-to-focus lightbox.
 */
export function createMemoriesSection() {
  let root = null;
  let scrollTriggers = [];

  function buildPlaceholderHtml(photo, placeholderHint) {
    return `
      <div class="polaroid-placeholder">
        <span class="polaroid-placeholder-emoji" aria-hidden="true">${escapeHtml(photo.placeholderEmoji || '✨')}</span>
        <p class="polaroid-placeholder-title">${escapeHtml(photo.placeholderNote || photo.date || '')}</p>
        <p class="polaroid-placeholder-hint">${escapeHtml(placeholderHint)}<br>${escapeHtml(photo.file)}</p>
      </div>
    `;
  }

  function openLightbox(photo, hasImage, placeholderHint, closeLabel) {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    const mediaHtml = hasImage
      ? `<img src="${escapeHtml(assetUrl(photo.file))}" alt="${escapeHtml(photo.caption)}" />`
      : buildPlaceholderHtml(photo, placeholderHint);

    lightbox.innerHTML = `
      <div class="lightbox-card" role="document">
        <button type="button" class="lightbox-close" aria-label="${escapeHtml(closeLabel)}">×</button>
        <div class="lightbox-media">${mediaHtml}</div>
        <p class="lightbox-caption">${escapeHtml(photo.caption)}</p>
        <p class="lightbox-date">${escapeHtml(photo.date || '')}</p>
      </div>
    `;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');

    const close = () => {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      lightbox.innerHTML = '';
    };

    lightbox.querySelector('.lightbox-close').addEventListener('click', close);
    lightbox.addEventListener(
      'click',
      (e) => {
        if (e.target === lightbox) close();
      },
      { once: true }
    );
  }

  function mount(container, ctx) {
    const { config, audio } = ctx;
    const c = config.memories;

    root = document.createElement('section');
    root.id = 'screen-memories';
    root.className = 'screen screen--memories';
    root.hidden = true;

    const cardsHtml = c.photos
      .map((photo) => {
        const tapeClass =
          photo.tapeColor === 'blush'
            ? 'washi-tape--blush'
            : photo.tapeColor === 'gold'
              ? 'washi-tape--gold'
              : 'washi-tape--aqua';

        return `
          <button
            type="button"
            class="polaroid-card"
            style="--tilt:${Number(photo.tilt) || 0}deg"
            data-photo-id="${escapeHtml(photo.id)}"
            aria-label="${escapeHtml(photo.caption)}"
          >
            <span class="washi-tape ${tapeClass}" aria-hidden="true"></span>
            <div class="polaroid-frame" data-frame>
              <img
                src="${escapeHtml(assetUrl(photo.file))}"
                alt="${escapeHtml(photo.caption)}"
                loading="lazy"
                decoding="async"
              />
            </div>
            <p class="polaroid-caption">${escapeHtml(photo.caption)}</p>
            <p class="polaroid-chapter">${escapeHtml(photo.date || '')}</p>
          </button>
        `;
      })
      .join('');

    root.innerHTML = `
      <div class="runway-spotlight runway-spotlight--left" aria-hidden="true"></div>
      <div class="runway-spotlight runway-spotlight--right" aria-hidden="true"></div>

      <div class="screen-inner">
        <div class="section-header">
          <span class="runway-badge">${escapeHtml(c.runwayLabel)}</span>
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h2 class="section-title">${escapeHtml(c.heading)}</h2>
          <p class="section-sub">${escapeHtml(c.subtext)}</p>
        </div>

        <div class="runway-stage">
          <div class="runway-floor-line" aria-hidden="true"></div>
          <div class="polaroid-grid">${cardsHtml}</div>
        </div>
      </div>
    `;

    container.appendChild(root);

    // Gracefully swap any missing image with styled scrapbook placeholder
    root.querySelectorAll('.polaroid-card').forEach((card) => {
      const photo = c.photos.find((p) => p.id === card.dataset.photoId);
      const img = card.querySelector('img');
      const frame = card.querySelector('[data-frame]');
      let hasImage = true;

      if (img) {
        img.addEventListener('error', () => {
          hasImage = false;
          frame.innerHTML = buildPlaceholderHtml(photo, c.placeholderHint);
        });
      }

      card.addEventListener('click', () => {
        audio.sfx.softClick();
        openLightbox(photo, hasImage, c.placeholderHint, c.closeLightboxLabel);
      });
    });
  }

  function revealAnimations() {
    if (!root || prefersReducedMotion()) return;
    scrollTriggers.forEach((st) => st.kill());
    scrollTriggers = [];

    const cards = root.querySelectorAll('.polaroid-card');
    cards.forEach((card, idx) => {
      const tween = gsap.fromTo(
        card,
        { opacity: 0, y: 42, scale: 0.94 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.72,
          delay: (idx % 3) * 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
            once: true,
          },
        }
      );
      if (tween.scrollTrigger) scrollTriggers.push(tween.scrollTrigger);
    });
  }

  function show() {
    if (!root) return;
    root.hidden = false;
    revealAnimations();
  }

  function hide() {
    if (root) root.hidden = true;
  }

  function destroy() {
    scrollTriggers.forEach((st) => st.kill());
    scrollTriggers = [];
    root?.remove();
    root = null;
  }

  return { id: 'memories', mount, show, hide, destroy };
}
