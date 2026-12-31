import * as THREE from 'three';
import { assetUrl } from '../utils/assets.js';
import { escapeHtml, isMobileViewport, prefersReducedMotion } from '../utils/device.js';
import {
  claimSharedRenderer,
  hasSharedWebGL,
  releaseSharedRenderer,
} from '../scenes/sharedRenderer.js';

const OWNER_ID = 'ramp-walk';

/**
 * Phase 2 — 3D Ramp Walk.
 * Glossy reflective Three.js runway driven by GSAP ScrollTrigger.
 * Reuses real photos from config.memories.photos on illuminated panels,
 * ends with a procedural 3D Crown drop ("Showstopper of 2027").
 * Automatically falls back to Phase 1 polaroid grid when WebGL is unavailable or reduced-motion is set.
 */
export function createRampWalkSection() {
  let root = null;
  let scene = null;
  let camera = null;
  let scrollTrigger = null;
  let io = null;
  let ro = null;
  let rafId = 0;
  let inView = false;
  let progress = 0;
  let crownDropped = false;
  let disposedResources = [];
  let textures = [];
  let cleanupFns = [];
  let onSkipCb = null;

  function makePhotoPanelTexture(photo, config) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 680;
    const ctx = canvas.getContext('2d');

    // Placeholder luxurious dark card immediately visible until WebP finishes decoding
    const grad = ctx.createLinearGradient(0, 0, 512, 680);
    grad.addColorStop(0, '#141e3a');
    grad.addColorStop(1, '#261a36');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 680);

    ctx.strokeStyle = config.theme.champagneGold || '#e6c889';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 476, 644);

    ctx.fillStyle = config.theme.aquaSplash || '#8ED3D0';
    ctx.font = '600 24px serif';
    ctx.textAlign = 'center';
    ctx.fillText(photo.date || '', 256, 320);

    ctx.fillStyle = '#f6f2eb';
    ctx.font = 'italic 30px serif';
    ctx.fillText(photo.placeholderNote || 'Spotlight', 256, 368);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    textures.push(tex);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // Draw uncropped (contain-fitted) real photo inside crisp gold border
      const pad = 18;
      const boxW = 512 - pad * 2;
      const boxH = 560;
      ctx.fillStyle = '#0d1324';
      ctx.fillRect(0, 0, 512, 680);

      const scale = Math.min(boxW / img.width, boxH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = pad + (boxW - dw) / 2;
      const dy = pad + (boxH - dh) / 2;

      ctx.save();
      ctx.beginPath();
      ctx.rect(pad, pad, boxW, boxH);
      ctx.clip();
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();

      // Polaroid-style bottom caption strip
      ctx.fillStyle = '#f8f2e8';
      ctx.fillRect(pad, pad + boxH, boxW, 680 - pad * 2 - boxH);
      ctx.strokeStyle = config.theme.champagneGold || '#e6c889';
      ctx.lineWidth = 4;
      ctx.strokeRect(pad, pad, boxW, 680 - pad * 2);

      ctx.fillStyle = '#231f2e';
      ctx.font = '600 22px serif';
      ctx.textAlign = 'center';
      ctx.fillText((photo.caption || '').slice(0, 38), 256, 624);

      ctx.fillStyle = '#7b6c7a';
      ctx.font = '600 15px sans-serif';
      ctx.fillText((photo.date || '').toUpperCase(), 256, 650);

      tex.needsUpdate = true;
    };
    img.src = assetUrl(photo.file);
    return tex;
  }

  function buildScene(config, canvasBox) {
    const mobile = isMobileViewport();
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(config.theme.bgMidnight || '#0b1020', 0.022);

    const w = Math.max(canvasBox.clientWidth, 300);
    const h = Math.max(canvasBox.clientHeight, 360);
    camera = new THREE.PerspectiveCamera(mobile ? 58 : 48, w / h, 0.2, 120);
    camera.position.set(0, 2.75, 8);

    const trackGeo = (g) => {
      disposedResources.push(g);
      return g;
    };
    const trackMat = (m) => {
      disposedResources.push(m);
      return m;
    };

    // Dynamic runway length & finale spacing so 6, 8, or 12+ photos never collide with the crown
    const photos = config.memories.photos || [];
    const panelSpacing = 7.2;
    const lastPanelZ = -4 - Math.max(0, photos.length - 1) * panelSpacing;
    const crownZ = lastPanelZ - 11;
    const cameraStartZ = 8;
    const cameraEndZ = crownZ + 11;
    const runwayLen = Math.abs(crownZ) + 22;

    // Dramatic luxury fashion-show lighting
    const ambient = new THREE.AmbientLight('#c7d9f0', 0.65);
    const spotL = new THREE.SpotLight('#8ED3D0', 48, 90, 0.45, 0.65);
    spotL.position.set(-7, 14, -4);
    spotL.target.position.set(0, 0, lastPanelZ * 0.4);

    const spotR = new THREE.SpotLight('#e6c889', 50, 90, 0.45, 0.65);
    spotR.position.set(7, 14, lastPanelZ * 0.5);
    spotR.target.position.set(0, 0, lastPanelZ * 0.85);

    const crownSpot = new THREE.PointLight('#ffe9b8', 26, 38);
    crownSpot.position.set(0, 7.5, crownZ);

    scene.add(ambient, spotL, spotL.target, spotR, spotR.target, crownSpot);

    // Glossy obsidian runway deck
    const floorGeo = trackGeo(new THREE.BoxGeometry(6.8, 0.35, runwayLen));
    const floorMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#0e1427',
        metalness: 0.72,
        roughness: 0.16,
      })
    );
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.set(0, -0.2, -runwayLen / 2 + 12);
    scene.add(floor);

    // Aqua Splash & champagne gold glowing runway edge strips
    const stripGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.08, runwayLen));
    const aquaStripMat = trackMat(
      new THREE.MeshBasicMaterial({ color: config.theme.aquaSplash || '#8ED3D0' })
    );
    const goldStripMat = trackMat(
      new THREE.MeshBasicMaterial({ color: config.theme.champagneGold || '#e6c889' })
    );

    const leftStrip = new THREE.Mesh(stripGeo, aquaStripMat);
    leftStrip.position.set(-3.36, 0.02, -runwayLen / 2 + 12);
    const rightStrip = new THREE.Mesh(stripGeo, goldStripMat);
    rightStrip.position.set(3.36, 0.02, -runwayLen / 2 + 12);
    scene.add(leftStrip, rightStrip);

    // Overhead spotlight arch beams spaced down the full runway
    const archMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#8ED3D0',
        transparent: true,
        opacity: 0.075,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const archGeo = trackGeo(new THREE.ConeGeometry(4.2, 13, 18, 1, true));
    const beams = [];
    const beamCount = Math.max(4, Math.ceil(runwayLen / 15));
    for (let i = 0; i < beamCount; i++) {
      const beam = new THREE.Mesh(archGeo, i % 2 === 0 ? archMat : trackMat(archMat.clone()));
      if (i % 2 === 1) beam.material.color.set(config.theme.champagneGold || '#e6c889');
      beam.position.set(i % 2 === 0 ? -3.8 : 3.8, 6.2, -6 - i * 14);
      beam.rotation.z = i % 2 === 0 ? -0.22 : 0.22;
      scene.add(beam);
      beams.push(beam);
    }

    // Real photo panels standing beside the runway
    const panelGeo = trackGeo(new THREE.PlaneGeometry(3.2, 4.25));
    const frameGeo = trackGeo(new THREE.BoxGeometry(3.4, 4.45, 0.14));
    const frameMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: config.theme.champagneGold || '#e6c889',
        metalness: 0.8,
        roughness: 0.28,
      })
    );

    const panels = photos.map((photo, idx) => {
      const group = new THREE.Group();
      const side = idx % 2 === 0 ? -1 : 1;
      const zPos = -4 - idx * panelSpacing;
      group.position.set(side * (mobile ? 2.55 : 4.2), 2.3, zPos);
      group.rotation.y = side * -0.44;

      const back = new THREE.Mesh(frameGeo, frameMat);
      back.position.z = -0.09;
      const tex = makePhotoPanelTexture(photo, config);
      const faceMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: tex,
          emissive: '#ffffff',
          emissiveMap: tex,
          emissiveIntensity: 0.35,
          roughness: 0.28,
        })
      );
      const face = new THREE.Mesh(panelGeo, faceMat);
      group.add(back, face);
      scene.add(group);
      return { group, faceMat, zPos, photo };
    });

    // Procedural floating petals spanning the full runway
    const petalCount = mobile ? 65 : 140;
    const petalPos = new Float32Array(petalCount * 3);
    const petalCols = new Float32Array(petalCount * 3);
    const pPal = [
      new THREE.Color('#f3b8c8'),
      new THREE.Color('#e6c889'),
      new THREE.Color('#8ED3D0'),
    ];
    for (let i = 0; i < petalCount; i++) {
      petalPos[i * 3] = (Math.random() - 0.5) * 14;
      petalPos[i * 3 + 1] = Math.random() * 10;
      petalPos[i * 3 + 2] = 6 - Math.random() * runwayLen;
      const c = pPal[i % pPal.length];
      petalCols[i * 3] = c.r;
      petalCols[i * 3 + 1] = c.g;
      petalCols[i * 3 + 2] = c.b;
    }
    const petalGeo = trackGeo(new THREE.BufferGeometry());
    petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPos, 3));
    petalGeo.setAttribute('color', new THREE.BufferAttribute(petalCols, 3));
    const petalMat = trackMat(
      new THREE.PointsMaterial({
        size: mobile ? 0.24 : 0.2,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    const petals = new THREE.Points(petalGeo, petalMat);
    scene.add(petals);

    // Grand Finale: procedural metallic champagne-gold 3D Crown
    const crown = new THREE.Group();
    const crownGoldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#f2d48f',
        metalness: 0.88,
        roughness: 0.18,
        emissive: '#8f6920',
        emissiveIntensity: 0.28,
      })
    );
    const bandGeo = trackGeo(new THREE.TorusGeometry(1.15, 0.2, 14, 32));
    const band = new THREE.Mesh(bandGeo, crownGoldMat);
    band.rotation.x = Math.PI / 2;
    crown.add(band);

    const spireGeo = trackGeo(new THREE.ConeGeometry(0.28, 1.1, 6));
    const jewelGeo = trackGeo(new THREE.OctahedronGeometry(0.16, 0));
    const aquaJewelMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#8ED3D0', emissive: '#8ED3D0', emissiveIntensity: 0.55 })
    );
    const blushJewelMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#f3b8c8', emissive: '#f3b8c8', emissiveIntensity: 0.55 })
    );

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spire = new THREE.Mesh(spireGeo, crownGoldMat);
      spire.position.set(Math.cos(a) * 1.12, 0.58, Math.sin(a) * 1.12);
      const jewel = new THREE.Mesh(jewelGeo, i % 2 === 0 ? aquaJewelMat : blushJewelMat);
      jewel.position.set(Math.cos(a) * 1.18, 1.18, Math.sin(a) * 1.18);
      crown.add(spire, jewel);
    }

    crown.position.set(0, 7.5, crownZ);
    scene.add(crown);

    return { beams, panels, petals, crown, spotL, spotR, cameraStartZ, cameraEndZ, photoCount: photos.length };
  }

  function mount(container, ctx) {
    const { config, audio, onSkip } = ctx;
    const c = config.rampWalk;
    onSkipCb = onSkip;

    // Fallback gracefully to Phase 1 polaroids if no WebGL or reduced motion
    if (!hasSharedWebGL() || prefersReducedMotion()) {
      ctx.onFallback?.();
      return;
    }

    root = document.createElement('section');
    root.id = 'screen-ramp-walk';
    root.className = 'screen--ramp-walk';
    root.hidden = true;

    root.innerHTML = `
      <div class="ramp-pin-stage" id="ramp-pin-stage">
        <div class="ramp-canvas-wrap" id="ramp-canvas-wrap"></div>
        <div class="ramp-flash" id="ramp-flash" aria-hidden="true"></div>

        <div class="ramp-hud-top">
          <div>
            <p class="eyebrow" style="margin-bottom:4px;">${escapeHtml(c.eyebrow)}</p>
            <h2 class="ramp-title">${escapeHtml(c.heading)}</h2>
          </div>
          <button type="button" class="btn btn-ghost ramp-skip-btn" id="ramp-skip-btn">
            ${escapeHtml(c.skipLabel)}
          </button>
        </div>

        <div class="ramp-caption-bar" id="ramp-caption-bar">
          <span class="ramp-caption-chapter" id="ramp-caption-chapter">${escapeHtml(c.scrollHint)}</span>
          <p class="ramp-caption-text" id="ramp-caption-text">${escapeHtml(c.subtext)}</p>
        </div>

        <div class="ramp-finale" id="ramp-finale" hidden>
          <p class="eyebrow">${escapeHtml(c.finaleKicker)}</p>
          <h3 class="ramp-finale-title">${escapeHtml(c.finaleTitle)}</h3>
          <p class="ramp-finale-sub">${escapeHtml(c.finaleSub)}</p>
        </div>

        <div class="ramp-progress-track" aria-hidden="true">
          <div class="ramp-progress-fill" id="ramp-progress-fill"></div>
        </div>
      </div>
    `;

    container.appendChild(root);

    const pinStage = root.querySelector('#ramp-pin-stage');
    const canvasWrap = root.querySelector('#ramp-canvas-wrap');
    const flashEl = root.querySelector('#ramp-flash');
    const captionChapter = root.querySelector('#ramp-caption-chapter');
    const captionText = root.querySelector('#ramp-caption-text');
    const finaleEl = root.querySelector('#ramp-finale');
    const progressFill = root.querySelector('#ramp-progress-fill');

    root.querySelector('#ramp-skip-btn').addEventListener('click', () => {
      audio.sfx.softClick();
      onSkipCb?.();
    });

    let parts;
    try {
      parts = buildScene(config, canvasWrap);
    } catch (err) {
      console.error('3D Ramp Walk fallback triggered:', err);
      root.remove();
      root = null;
      ctx.onFallback?.();
      return;
    }

    let lastFlashTime = 0;

    function updateSceneByProgress(p, now) {
      const targetZ = parts.cameraStartZ + (parts.cameraEndZ - parts.cameraStartZ) * p;
      camera.position.z += (targetZ - camera.position.z) * 0.22;
      camera.position.y = 2.65 - p * 0.15;
      camera.lookAt(0, 2.2, camera.position.z - 12);

      // Gentle sweeping spotlights
      const t = now * 0.001;
      parts.beams.forEach((b, i) => {
        b.rotation.z = (i % 2 === 0 ? -0.22 : 0.22) + Math.sin(t * 0.7 + i * 1.4) * 0.12;
      });

      // Soft drifting petals
      const posAttr = parts.petals.geometry.getAttribute('position');
      for (let i = 0; i < posAttr.count; i++) {
        let y = posAttr.getY(i) - 0.018;
        if (y < 0.05) y = 9.5;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;

      // Subtle camera flashes mid-walk
      if (inView && p > 0.08 && p < 0.88 && now - lastFlashTime > 3800 && Math.random() < 0.02) {
        lastFlashTime = now;
        flashEl.classList.remove('is-flashing');
        void flashEl.offsetWidth;
        flashEl.classList.add('is-flashing');
      }

      // Active photo caption highlight
      let nearest = null;
      let nearestDist = Infinity;
      parts.panels.forEach(({ group, faceMat, zPos, photo }) => {
        const d = Math.abs(camera.position.z - 7 - zPos);
        faceMat.emissiveIntensity = d < 7 ? 0.55 : 0.2;
        group.position.y = 2.3 + Math.sin(t * 1.2 + zPos) * 0.06;
        if (d < nearestDist) {
          nearestDist = d;
          nearest = photo;
        }
      });

      if (p < 0.06) {
        captionChapter.textContent = c.scrollHint;
        captionText.textContent = c.subtext;
      } else if (p < 0.84 && nearest) {
        captionChapter.textContent = nearest.date || '';
        captionText.textContent = nearest.caption || '';
      }

      // Finale Crown drop!
      const crownProgress = Math.max(0, Math.min(1, (p - 0.82) / 0.16));
      const easedCrown = 1 - Math.pow(1 - crownProgress, 3);
      parts.crown.position.y = 7.6 - easedCrown * 4.5;
      parts.crown.rotation.y = t * 0.85;

      const showFinale = p >= 0.88;
      if (finaleEl) finaleEl.hidden = !showFinale;
      if (showFinale && !crownDropped) {
        crownDropped = true;
        audio.sfx.crownDrop();
      } else if (p < 0.7) {
        crownDropped = false;
      }

      if (progressFill) {
        progressFill.style.width = `${Math.round(p * 100)}%`;
      }
    }

    function renderFrame(now) {
      if (!inView || !scene || !camera) return;
      const w = Math.max(canvasWrap.clientWidth, 300);
      const h = Math.max(canvasWrap.clientHeight, 360);
      const r = claimSharedRenderer(OWNER_ID, canvasWrap, w, h);
      if (!r) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      updateSceneByProgress(progress, now);
      r.render(scene, camera);
    }

    function loop(now) {
      if (!inView || document.hidden) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(loop);
      renderFrame(now);
    }

    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          inView = entry.isIntersecting;
          if (inView) {
            renderFrame(performance.now());
            if (!rafId) rafId = requestAnimationFrame(loop);
          } else {
            if (rafId) {
              cancelAnimationFrame(rafId);
              rafId = 0;
            }
            releaseSharedRenderer(OWNER_ID);
          }
        });
      },
      { threshold: 0.02 }
    );
    io.observe(root);

    ro = new ResizeObserver(() => {
      if (inView) renderFrame(performance.now());
    });
    ro.observe(canvasWrap);

    const onVisibility = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && inView && !rafId) {
        rafId = requestAnimationFrame(loop);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    cleanupFns.push(() => document.removeEventListener('visibilitychange', onVisibility));

    // Native sticky scroll progress (zero ScrollTrigger pin-spacer scroll-lock bugs!)
    function syncProgressFromScroll() {
      if (!root || root.hidden) return;
      const rect = root.getBoundingClientRect();
      const scrollable = Math.max(1, root.offsetHeight - window.innerHeight);
      const raw = -rect.top / scrollable;
      progress = Math.max(0, Math.min(1, raw));
    }

    window.addEventListener('scroll', syncProgressFromScroll, { passive: true });
    cleanupFns.push(() => window.removeEventListener('scroll', syncProgressFromScroll));

    root._bindScroll = () => {
      syncProgressFromScroll();
    };
  }

  function show() {
    if (!root) return;
    root.hidden = false;
    requestAnimationFrame(() => {
      root?._bindScroll?.();
    });
  }

  function hide() {
    scrollTrigger?.kill();
    scrollTrigger = null;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    releaseSharedRenderer(OWNER_ID);
    if (root) root.hidden = true;
  }

  function destroy() {
    hide();
    io?.disconnect();
    ro?.disconnect();
    cleanupFns.forEach((fn) => fn());
    cleanupFns = [];
    disposedResources.forEach((res) => res?.dispose?.());
    disposedResources = [];
    textures.forEach((t) => t?.dispose?.());
    textures = [];
    root?.remove();
    root = null;
  }

  return { id: 'rampWalk', mount, show, hide, destroy };
}
