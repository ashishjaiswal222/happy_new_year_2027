import { escapeHtml, prefersReducedMotion } from '../utils/device.js';
import { readStorage, writeStorage } from '../utils/storage.js';

/**
 * Phase 2 — Interactive Rangoli Canvas.
 * Self-drawing base mandala line-by-line, then interactive 8-fold symmetry canvas:
 *   - Tap to Fill (8-fold symmetric petal sectors)
 *   - Free Draw (8-fold mirror symmetry)
 *   - Undo, Clear, Save as image, Add to my wish book (PDF cover)
 *   - Touch scrolling blocked strictly on the canvas only so phones scroll smoothly around it.
 */
const SIZE = 600;
const HALF = SIZE / 2;
const FOLDS = 8;

function drawMandalaBase(ctx, alpha = 1, lineProgress = 1) {
  ctx.save();
  ctx.translate(HALF, HALF);
  ctx.strokeStyle = `rgba(230, 200, 137, ${0.72 * alpha})`;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';

  // Concentric guide circles
  const radii = [258, 212, 148, 86, 36];
  radii.forEach((r, idx) => {
    const seg = Math.max(0, Math.min(1, lineProgress * 1.4 - idx * 0.08));
    if (seg <= 0) return;
    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * seg);
    ctx.stroke();
  });

  // 8-fold outer petals & inner lotus petals
  if (lineProgress > 0.25) {
    const pSeg = Math.min(1, (lineProgress - 0.25) / 0.75);
    const petalsToShow = Math.ceil(FOLDS * pSeg);
    for (let i = 0; i < petalsToShow; i++) {
      const angle = (i * Math.PI * 2) / FOLDS;
      ctx.save();
      ctx.rotate(angle);

      // Outer petal outline
      ctx.beginPath();
      ctx.moveTo(0, -148);
      ctx.quadraticCurveTo(42, -198, 0, -252);
      ctx.quadraticCurveTo(-42, -198, 0, -148);
      ctx.stroke();

      // Inner lotus petal outline
      ctx.beginPath();
      ctx.moveTo(0, -36);
      ctx.quadraticCurveTo(30, -88, 0, -142);
      ctx.quadraticCurveTo(-30, -88, 0, -36);
      ctx.strokeStyle = `rgba(142, 211, 208, ${0.7 * alpha})`;
      ctx.stroke();
      ctx.strokeStyle = `rgba(230, 200, 137, ${0.72 * alpha})`;

      // Decorative rim dot
      ctx.beginPath();
      ctx.arc(0, -268, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(243, 184, 200, ${0.85 * alpha})`;
      ctx.fill();

      ctx.restore();
    }
  }

  ctx.restore();
}

export function createRangoliSection() {
  let root = null;
  let canvas = null;
  let ctx2d = null;
  let history = [];
  let mode = 'fill'; // 'fill' | 'draw'
  let selectedColor = '#8ED3D0';
  let drawing = false;
  let lastPt = null;
  let introPlayed = false;
  let pdfArtDataUrl = '';
  let onPdfArtChangeCb = null;

  function pushSnapshot() {
    if (!canvas) return;
    try {
      history.push(canvas.toDataURL('image/png'));
      if (history.length > 22) history.shift();
    } catch {
      // Ignore snapshot limit issues
    }
  }

  function restoreSnapshot(dataUrl) {
    if (!canvas || !ctx2d || !dataUrl) return;
    const img = new Image();
    img.onload = () => {
      ctx2d.clearRect(0, 0, SIZE, SIZE);
      ctx2d.drawImage(img, 0, 0, SIZE, SIZE);
    };
    img.src = dataUrl;
  }

  function paintBackgroundAndBase(lineProgress = 1) {
    ctx2d.fillStyle = '#0e1427';
    ctx2d.fillRect(0, 0, SIZE, SIZE);
    // Subtle radial ambient glow
    const rg = ctx2d.createRadialGradient(HALF, HALF, 16, HALF, HALF, 285);
    rg.addColorStop(0, 'rgba(142,211,208,0.14)');
    rg.addColorStop(0.55, 'rgba(243,184,200,0.06)');
    rg.addColorStop(1, 'rgba(11,16,32,0)');
    ctx2d.fillStyle = rg;
    ctx2d.fillRect(0, 0, SIZE, SIZE);
    drawMandalaBase(ctx2d, 1, lineProgress);
  }

  function fillSymmetricRing(x, y, color) {
    const dx = x - HALF;
    const dy = y - HALF;
    const dist = Math.hypot(dx, dy);

    ctx2d.save();
    ctx2d.translate(HALF, HALF);
    ctx2d.fillStyle = color;

    if (dist < 38) {
      // Center bindu circle
      ctx2d.beginPath();
      ctx2d.arc(0, 0, 34, 0, Math.PI * 2);
      ctx2d.fill();
    } else if (dist < 146) {
      // Inner lotus petals (8-fold)
      for (let i = 0; i < FOLDS; i++) {
        ctx2d.save();
        ctx2d.rotate((i * Math.PI * 2) / FOLDS);
        ctx2d.beginPath();
        ctx2d.moveTo(0, -38);
        ctx2d.quadraticCurveTo(28, -88, 0, -140);
        ctx2d.quadraticCurveTo(-28, -88, 0, -38);
        ctx2d.fill();
        ctx2d.restore();
      }
    } else if (dist < 254) {
      // Outer petals (8-fold)
      for (let i = 0; i < FOLDS; i++) {
        ctx2d.save();
        ctx2d.rotate((i * Math.PI * 2) / FOLDS);
        ctx2d.beginPath();
        ctx2d.moveTo(0, -150);
        ctx2d.quadraticCurveTo(40, -198, 0, -250);
        ctx2d.quadraticCurveTo(-40, -198, 0, -150);
        ctx2d.fill();
        ctx2d.restore();
      }
    } else {
      // Outer decorative ring dots
      for (let i = 0; i < FOLDS * 2; i++) {
        const a = (i * Math.PI * 2) / (FOLDS * 2);
        ctx2d.beginPath();
        ctx2d.arc(Math.sin(a) * 268, -Math.cos(a) * 268, 7, 0, Math.PI * 2);
        ctx2d.fill();
      }
    }

    ctx2d.restore();
    // Redraw crisp gold mandala lines on top
    drawMandalaBase(ctx2d, 0.88, 1);
  }

  function drawSymmetricSegment(p1, p2, color) {
    const x1 = p1.x - HALF;
    const y1 = p1.y - HALF;
    const x2 = p2.x - HALF;
    const y2 = p2.y - HALF;

    ctx2d.save();
    ctx2d.translate(HALF, HALF);
    ctx2d.strokeStyle = color;
    ctx2d.lineWidth = 6.5;
    ctx2d.lineCap = 'round';
    ctx2d.lineJoin = 'round';

    for (let i = 0; i < FOLDS; i++) {
      ctx2d.save();
      ctx2d.rotate((i * Math.PI * 2) / FOLDS);
      ctx2d.beginPath();
      ctx2d.moveTo(x1, y1);
      ctx2d.lineTo(x2, y2);
      ctx2d.stroke();

      // Mirror reflection inside each wedge
      ctx2d.beginPath();
      ctx2d.moveTo(-x1, y1);
      ctx2d.lineTo(-x2, y2);
      ctx2d.stroke();
      ctx2d.restore();
    }
    ctx2d.restore();
  }

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * SIZE,
      y: ((e.clientY - rect.top) / rect.height) * SIZE,
    };
  }

  function persistLocal(storageKey) {
    try {
      const data = canvas.toDataURL('image/png');
      writeStorage(storageKey, data);
    } catch {
      // Ignore quota errors on restricted devices
    }
  }

  function playIntroAnimation(storageKey) {
    if (introPlayed) return;
    introPlayed = true;

    const saved = readStorage(storageKey, '');
    if (saved && typeof saved === 'string' && saved.startsWith('data:image/')) {
      restoreSnapshot(saved);
      history = [saved];
      return;
    }

    if (prefersReducedMotion()) {
      paintBackgroundAndBase(1);
      pushSnapshot();
      return;
    }

    const start = performance.now();
    const duration = 1400;
    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      paintBackgroundAndBase(p);
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        pushSnapshot();
      }
    }
    requestAnimationFrame(step);
  }

  function mount(container, ctx) {
    const { config, audio, toast, onRangoliPdfChange } = ctx;
    const c = config.rangoli;
    const artKey = config.storageKeys?.rangoliArt || 'ny2027_rangoli_art_v1';
    const pdfKey = config.storageKeys?.rangoliPdfCover || 'ny2027_rangoli_pdf_v1';
    onPdfArtChangeCb = onRangoliPdfChange;

    selectedColor = c.palette[0]?.hex || '#8ED3D0';
    pdfArtDataUrl = readStorage(pdfKey, '') || '';
    if (typeof pdfArtDataUrl !== 'string') pdfArtDataUrl = '';

    root = document.createElement('section');
    root.id = 'screen-rangoli';
    root.className = 'screen screen--rangoli';
    root.hidden = true;

    root.innerHTML = `
      <div class="screen-inner">
        <div class="section-header">
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h2 class="section-title">${escapeHtml(c.heading)}</h2>
          <p class="section-sub">${escapeHtml(c.subtext)}</p>
        </div>

        <div class="rangoli-studio">
          <div class="rangoli-controls">
            <div class="rangoli-mode-group" role="group" aria-label="Drawing mode">
              <button type="button" class="btn btn-primary rangoli-mode-btn" data-mode="fill" aria-pressed="true">
                ${escapeHtml(c.modes.fill)}
              </button>
              <button type="button" class="btn btn-ghost rangoli-mode-btn" data-mode="draw" aria-pressed="false">
                ${escapeHtml(c.modes.draw)}
              </button>
            </div>

            <div class="rangoli-palette" role="group" aria-label="Color palette">
              ${c.palette
                .map(
                  (swatch, i) => `
                  <button
                    type="button"
                    class="rangoli-swatch ${i === 0 ? 'is-selected' : ''}"
                    style="--sw:${escapeHtml(swatch.hex)}"
                    data-color="${escapeHtml(swatch.hex)}"
                    title="${escapeHtml(swatch.name)}"
                    aria-label="${escapeHtml(swatch.name)}"
                    aria-pressed="${i === 0 ? 'true' : 'false'}"
                  ></button>`
                )
                .join('')}
            </div>
          </div>

          <!-- Generous scroll padding around canvas; touch-action: none ONLY on canvas -->
          <div class="rangoli-scroll-frame">
            <canvas
              id="rangoli-canvas"
              class="rangoli-canvas"
              width="${SIZE}"
              height="${SIZE}"
              aria-label="Interactive 8-fold symmetry rangoli canvas"
            ></canvas>
          </div>
          <p class="rangoli-scroll-note">${escapeHtml(c.scrollNote)}</p>

          <div class="rangoli-actions">
            <button type="button" class="btn btn-ghost" id="rangoli-undo">${escapeHtml(c.buttons.undo)}</button>
            <button type="button" class="btn btn-ghost" id="rangoli-clear">${escapeHtml(c.buttons.clear)}</button>
            <button type="button" class="btn btn-ghost" id="rangoli-save">${escapeHtml(c.buttons.saveImage)}</button>
            <button type="button" class="btn btn-primary" id="rangoli-pdf">${escapeHtml(c.buttons.addToPdf)} ✨</button>
          </div>
          <p class="rangoli-pdf-badge" id="rangoli-pdf-badge" ${pdfArtDataUrl ? '' : 'hidden'}>
            ${escapeHtml(c.addedToPdfBadge)}
          </p>
        </div>
      </div>
    `;

    container.appendChild(root);

    canvas = root.querySelector('#rangoli-canvas');
    ctx2d = canvas.getContext('2d');
    paintBackgroundAndBase(0.15);

    // Observe first view so the mandala draws itself right when scrolled into sight
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            playIntroAnimation(artKey);
            io.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );
    io.observe(canvas);

    // Mode toggle
    root.querySelectorAll('.rangoli-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.sfx.softClick();
        mode = btn.dataset.mode;
        root.querySelectorAll('.rangoli-mode-btn').forEach((b) => {
          const active = b.dataset.mode === mode;
          b.classList.toggle('btn-primary', active);
          b.classList.toggle('btn-ghost', !active);
          b.setAttribute('aria-pressed', String(active));
        });
      });
    });

    // Palette swatches
    root.querySelectorAll('.rangoli-swatch').forEach((sw) => {
      sw.addEventListener('click', () => {
        audio.sfx.softClick();
        selectedColor = sw.dataset.color;
        root.querySelectorAll('.rangoli-swatch').forEach((s) => {
          const active = s === sw;
          s.classList.toggle('is-selected', active);
          s.setAttribute('aria-pressed', String(active));
        });
      });
    });

    // Pointer events (works cleanly for both mouse and touch)
    canvas.addEventListener('pointerdown', (e) => {
      const pt = getCanvasCoords(e);
      if (mode === 'fill') {
        pushSnapshot();
        fillSymmetricRing(pt.x, pt.y, selectedColor);
        audio.sfx.brushDot();
        persistLocal(artKey);
      } else {
        pushSnapshot();
        drawing = true;
        lastPt = pt;
        canvas.setPointerCapture?.(e.pointerId);
        drawSymmetricSegment(pt, pt, selectedColor);
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!drawing || mode !== 'draw') return;
      const pt = getCanvasCoords(e);
      if (lastPt) drawSymmetricSegment(lastPt, pt, selectedColor);
      lastPt = pt;
    });

    const endStroke = () => {
      if (!drawing) return;
      drawing = false;
      lastPt = null;
      persistLocal(artKey);
    };
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);

    // Undo
    root.querySelector('#rangoli-undo').addEventListener('click', () => {
      audio.sfx.softClick();
      if (history.length > 0) {
        const prev = history.pop();
        restoreSnapshot(prev);
        writeStorage(artKey, prev);
      }
    });

    // Clear
    root.querySelector('#rangoli-clear').addEventListener('click', () => {
      audio.sfx.softClick();
      pushSnapshot();
      paintBackgroundAndBase(1);
      persistLocal(artKey);
      toast(c.clearedToast);
    });

    // Save as image (PNG download)
    root.querySelector('#rangoli-save').addEventListener('click', () => {
      audio.sfx.softClick();
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'my-2027-rangoli.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast(c.savedToast);
    });

    // Add to PDF cover
    root.querySelector('#rangoli-pdf').addEventListener('click', () => {
      audio.sfx.trophyGleam();
      // Save compact JPEG/PNG data URL (lightweight for localStorage & PDF cover)
      pdfArtDataUrl = canvas.toDataURL('image/jpeg', 0.86);
      writeStorage(pdfKey, pdfArtDataUrl);
      const badge = root.querySelector('#rangoli-pdf-badge');
      if (badge) badge.hidden = false;
      onPdfArtChangeCb?.(pdfArtDataUrl);
      toast(c.addedToPdfToast);
    });

    if (pdfArtDataUrl) {
      onPdfArtChangeCb?.(pdfArtDataUrl);
    }
  }

  function getPdfRangoliArt() {
    return pdfArtDataUrl;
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

  return { id: 'rangoli', mount, show, hide, getPdfRangoliArt, destroy };
}
