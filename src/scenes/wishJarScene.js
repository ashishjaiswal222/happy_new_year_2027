import * as THREE from 'three';
import { prefersReducedMotion } from '../utils/device.js';
import {
  claimSharedRenderer,
  hasSharedWebGL,
  isRendererOwner,
  releaseSharedRenderer,
} from './sharedRenderer.js';

const OWNER_ID = 'wish-jar';

/**
 * 3D Glass Wish Jar using the shared foreground WebGL renderer.
 * Falls back cleanly to a layered SVG jar when WebGL is unavailable.
 */
export function mountWishJarScene(container, getColorForCategory) {
  if (!container) {
    return { syncStars() {}, pulseDrop() {}, destroy() {} };
  }

  if (!hasSharedWebGL()) {
    return mountSvgJarFallback(container, getColorForCategory);
  }

  const reduced = prefersReducedMotion();
  const scene = new THREE.Scene();
  const initW = Math.max(container.clientWidth, 260);
  const initH = Math.max(container.clientHeight, 290);
  const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 40);
  camera.position.set(0, 0.4, 7.6);

  const ambient = new THREE.AmbientLight('#dceef5', 0.85);
  const keyLight = new THREE.DirectionalLight('#fff2d6', 1.4);
  keyLight.position.set(4, 6, 5);
  const rimLight = new THREE.PointLight('#8ED3D0', 1.5, 16);
  rimLight.position.set(-3.5, 2.5, 3);
  const warmBounce = new THREE.PointLight('#f3b8c8', 1.0, 12);
  warmBounce.position.set(3, -1.8, 2.5);
  scene.add(ambient, keyLight, rimLight, warmBounce);

  const jarGroup = new THREE.Group();
  scene.add(jarGroup);

  const bodyGeo = new THREE.CylinderGeometry(1.58, 1.46, 3.05, 32, 1, false);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#c9f0ef',
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.05,
    reflectivity: 0.9,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, glassMat);
  bodyMesh.position.y = -0.35;

  const neckGeo = new THREE.CylinderGeometry(1.06, 1.18, 0.52, 32, 1, true);
  const neckMesh = new THREE.Mesh(neckGeo, glassMat);
  neckMesh.position.y = 1.4;

  const rimGeo = new THREE.TorusGeometry(1.09, 0.085, 12, 36);
  const rimMat = new THREE.MeshStandardMaterial({
    color: '#e6c889',
    metalness: 0.72,
    roughness: 0.24,
  });
  const rimMesh = new THREE.Mesh(rimGeo, rimMat);
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = 1.62;

  const baseGeo = new THREE.TorusGeometry(1.42, 0.065, 10, 32);
  const baseMesh = new THREE.Mesh(baseGeo, rimMat);
  baseMesh.rotation.x = Math.PI / 2;
  baseMesh.position.y = -1.85;

  const corkGeo = new THREE.CylinderGeometry(0.96, 0.88, 0.56, 24);
  const corkMat = new THREE.MeshStandardMaterial({
    color: '#b7895c',
    roughness: 0.88,
    metalness: 0.05,
  });
  const corkMesh = new THREE.Mesh(corkGeo, corkMat);
  corkMesh.position.y = 1.88;

  const fairyGeo = new THREE.SphereGeometry(0.9, 14, 14);
  const fairyMat = new THREE.MeshBasicMaterial({
    color: '#e6c889',
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  });
  const fairyGlow = new THREE.Mesh(fairyGeo, fairyMat);
  fairyGlow.position.y = -1.25;

  jarGroup.add(fairyGlow, bodyMesh, neckMesh, rimMesh, baseMesh, corkMesh);

  const starsGroup = new THREE.Group();
  jarGroup.add(starsGroup);

  const starGeo = new THREE.OctahedronGeometry(0.24, 0);
  let starMeshes = [];
  let dropPulse = 0;
  let inView = false;
  let rafId = 0;

  // Gentle placeholder SVG shown only when another section owns the shared WebGL context
  const svgStandIn = document.createElement('div');
  svgStandIn.className = 'jar-svg-fallback jar-standin';
  container.innerHTML = '';
  container.appendChild(svgStandIn);

  function renderSvgStandIn(wishes = []) {
    const dots = wishes
      .slice(0, 22)
      .map((w, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const cx = 64 + col * 24 + (row % 2 ? 10 : 0);
        const cy = 246 - row * 24;
        const color = getColorForCategory(w.category) || '#e6c889';
        return `<polygon points="${cx},${cy - 8} ${cx + 3},${cy - 3} ${cx + 8},${cy} ${cx + 3},${cy + 3} ${cx},${cy + 8} ${cx - 3},${cy + 3} ${cx - 8},${cy} ${cx - 3},${cy - 3}" fill="${color}" opacity="0.88" />`;
      })
      .join('');
    svgStandIn.innerHTML = `<svg viewBox="0 0 240 310" width="220" height="285" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="82" y="18" width="76" height="28" rx="8" fill="#b7895c" />
      <rect x="74" y="42" width="92" height="14" rx="7" fill="#e6c889" />
      <path d="M78 56 H162 L182 88 V254 Q182 280 156 280 H84 Q58 280 58 254 V88 Z" fill="rgba(142,211,208,0.16)" stroke="#e6c889" stroke-width="2.5" />
      <path d="M76 96 V246" stroke="rgba(255,255,255,0.42)" stroke-width="5" stroke-linecap="round" />
      ${dots}
    </svg>`;
  }

  function syncStars(wishes = []) {
    while (starsGroup.children.length > 0) {
      const child = starsGroup.children.pop();
      child.material?.dispose();
    }
    starMeshes = [];
    renderSvgStandIn(wishes);

    const visible = wishes.slice(0, 34);
    visible.forEach((wish, i) => {
      const color = getColorForCategory(wish.category) || '#e6c889';
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.45,
        roughness: 0.35,
        metalness: 0.25,
      });
      const mesh = new THREE.Mesh(starGeo, mat);
      const layer = Math.floor(i / 6);
      const angle = (i * 2.39996) % (Math.PI * 2);
      const radius = 0.22 + (i % 5) * 0.19;
      const targetY = -1.52 + layer * 0.42 + (i % 2) * 0.08;

      mesh.position.set(
        Math.cos(angle) * Math.min(radius, 1.05),
        Math.min(targetY, 0.85),
        Math.sin(angle) * Math.min(radius, 1.05)
      );
      mesh.rotation.set(i * 0.7, i * 1.1, i * 0.4);
      mesh.scale.setScalar(0.88 + (i % 3) * 0.14);
      mesh.userData = { baseY: mesh.position.y, phase: i * 0.9 };
      starsGroup.add(mesh);
      starMeshes.push(mesh);
    });

    if (inView && isRendererOwner(OWNER_ID)) renderOnce(performance.now());
  }

  function renderOnce(now) {
    const nw = Math.max(container.clientWidth, 240);
    const nh = Math.max(container.clientHeight, 260);
    const r = claimSharedRenderer(OWNER_ID, container, nw, nh);
    if (!r) return;
    svgStandIn.hidden = true;

    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();

    const t = now * 0.001;
    if (!reduced) {
      jarGroup.rotation.y = Math.sin(t * 0.45) * 0.22 + t * 0.14;
      jarGroup.position.y = Math.sin(t * 1.15) * 0.07;
      for (const s of starMeshes) {
        s.rotation.y += 0.008;
        s.position.y = s.userData.baseY + Math.sin(t * 1.6 + s.userData.phase) * 0.035;
      }
    }

    if (dropPulse > 0) {
      dropPulse = Math.max(0, dropPulse - 0.035);
      corkMesh.position.y = 1.88 + Math.sin(dropPulse * Math.PI) * 0.42;
      jarGroup.scale.setScalar(1 + Math.sin(dropPulse * Math.PI) * 0.045);
      fairyMat.opacity = 0.12 + dropPulse * 0.24;
    } else {
      corkMesh.position.y = 1.88;
      jarGroup.scale.setScalar(1);
    }

    r.render(scene, camera);
  }

  function loop(now) {
    if (!inView || document.hidden) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(loop);
    renderOnce(now);
  }

  function startLoop() {
    if (!inView || document.hidden) return;
    renderOnce(performance.now());
    if (!reduced && !rafId) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        inView = entry.isIntersecting;
        if (inView) {
          startLoop();
        } else {
          stopLoop();
          svgStandIn.hidden = false;
          releaseSharedRenderer(OWNER_ID);
        }
      });
    },
    { threshold: 0.05 }
  );
  io.observe(container);

  const ro = new ResizeObserver(() => {
    if (inView) renderOnce(performance.now());
  });
  ro.observe(container);

  function onVisibility() {
    if (document.hidden) {
      stopLoop();
    } else if (inView) {
      startLoop();
    }
  }
  document.addEventListener('visibilitychange', onVisibility);

  function pulseDrop() {
    dropPulse = 1;
    fairyMat.opacity = 0.34;
    if (inView) startLoop();
  }

  return {
    syncStars,
    pulseDrop,
    destroy() {
      stopLoop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      releaseSharedRenderer(OWNER_ID);
      starsGroup.children.forEach((c) => c.material?.dispose());
      bodyGeo.dispose();
      neckGeo.dispose();
      rimGeo.dispose();
      baseGeo.dispose();
      corkGeo.dispose();
      fairyGeo.dispose();
      starGeo.dispose();
      glassMat.dispose();
      rimMat.dispose();
      corkMat.dispose();
      fairyMat.dispose();
    },
  };
}

function mountSvgJarFallback(container, getColorForCategory) {
  const wrap = document.createElement('div');
  wrap.className = 'jar-svg-fallback';
  container.innerHTML = '';
  container.appendChild(wrap);

  function syncStars(wishes = []) {
    const dots = wishes
      .slice(0, 26)
      .map((w, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const cx = 64 + col * 24 + (row % 2 ? 10 : 0);
        const cy = 246 - row * 24;
        const color = getColorForCategory(w.category) || '#e6c889';
        return `<polygon points="${cx},${cy - 9} ${cx + 3},${cy - 3} ${cx + 9},${cy} ${cx + 3},${cy + 3} ${cx},${cy + 9} ${cx - 3},${cy + 3} ${cx - 9},${cy} ${cx - 3},${cy - 3}" fill="${color}" opacity="0.92" />`;
      })
      .join('');

    wrap.innerHTML = `<svg viewBox="0 0 240 310" width="220" height="285" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Wish jar with paper stars">
      <rect x="82" y="18" width="76" height="28" rx="8" fill="#b7895c" />
      <rect x="74" y="42" width="92" height="14" rx="7" fill="#e6c889" />
      <path d="M78 56 H162 L182 88 V254 Q182 280 156 280 H84 Q58 280 58 254 V88 Z" fill="rgba(142,211,208,0.16)" stroke="#e6c889" stroke-width="2.5" />
      <path d="M76 96 V246" stroke="rgba(255,255,255,0.42)" stroke-width="5" stroke-linecap="round" />
      ${dots}
    </svg>`;
  }

  syncStars([]);
  return {
    syncStars,
    pulseDrop() {
      wrap.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }],
        { duration: 360, easing: 'ease-out' }
      );
    },
    destroy() {
      container.innerHTML = '';
    },
  };
}
