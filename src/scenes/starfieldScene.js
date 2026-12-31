import * as THREE from 'three';
import { isMobileViewport, isWebGLAvailable, prefersReducedMotion } from '../utils/device.js';

/**
 * Persistent Three.js starfield + floating warm sky lanterns with automatic CSS fallback.
 */
export function mountStarfieldScene(container, theme) {
  if (!container) return { destroy() {} };

  const reduced = prefersReducedMotion();
  const mobile = isMobileViewport();

  if (!isWebGLAvailable()) {
    return mountCssFallback(container, mobile);
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
  } catch {
    return mountCssFallback(container, mobile);
  }

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 140);
  camera.position.z = 36;

  // Starfield points
  const starCount = mobile ? 420 : 950;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const palette = [
    new THREE.Color(theme.aquaSplash || '#8ED3D0'),
    new THREE.Color(theme.champagneGold || '#e6c889'),
    new THREE.Color(theme.blushPink || '#f3b8c8'),
    new THREE.Color('#ffffff'),
  ];

  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - 0.5) * 90;
    starPositions[i * 3 + 1] = (Math.random() - 0.5) * 65;
    starPositions[i * 3 + 2] = (Math.random() - 0.5) * 58 - 8;

    const c = palette[i % palette.length];
    starColors[i * 3] = c.r;
    starColors[i * 3 + 1] = c.g;
    starColors[i * 3 + 2] = c.b;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

  const starMat = new THREE.PointsMaterial({
    size: mobile ? 0.28 : 0.24,
    vertexColors: true,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
  });

  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Floating glowing sky lanterns
  const lanternCount = mobile ? 7 : 14;
  const lanterns = [];
  const lanternGeo = new THREE.CylinderGeometry(0.46, 0.36, 0.92, 10, 1, false);
  const glowGeo = new THREE.SphereGeometry(0.24, 8, 8);

  for (let i = 0; i < lanternCount; i++) {
    const group = new THREE.Group();
    const tint = i % 3 === 0 ? '#ffd89c' : i % 3 === 1 ? '#f8c8d4' : '#b2ebe8';
    const bodyMat = new THREE.MeshBasicMaterial({
      color: tint,
      transparent: true,
      opacity: 0.72,
    });
    const coreMat = new THREE.MeshBasicMaterial({
      color: '#fff9e6',
      transparent: true,
      opacity: 0.95,
    });
    const body = new THREE.Mesh(lanternGeo, bodyMat);
    const core = new THREE.Mesh(glowGeo, coreMat);
    core.position.y = -0.15;
    group.add(body, core);

    const scale = 0.75 + Math.random() * 0.85;
    group.scale.setScalar(scale);
    group.position.set(
      (Math.random() - 0.5) * 52,
      (Math.random() - 0.5) * 44,
      -6 - Math.random() * 24
    );
    group.userData = {
      speed: 0.015 + Math.random() * 0.025,
      swayAmp: 0.4 + Math.random() * 0.7,
      swayFreq: 0.3 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      baseX: group.position.x,
    };
    scene.add(group);
    lanterns.push(group);
  }

  let rafId = 0;
  let running = true;
  let lastTime = performance.now();

  function renderOnce(t) {
    const elapsed = t * 0.001;
    if (!reduced) {
      stars.rotation.y = elapsed * 0.014;
      stars.rotation.x = Math.sin(elapsed * 0.08) * 0.03;

      for (const l of lanterns) {
        l.position.y += l.userData.speed;
        l.position.x = l.userData.baseX + Math.sin(elapsed * l.userData.swayFreq + l.userData.phase) * l.userData.swayAmp;
        l.rotation.z = Math.sin(elapsed * l.userData.swayFreq + l.userData.phase) * 0.06;
        if (l.position.y > 26) {
          l.position.y = -26;
          l.userData.baseX = (Math.random() - 0.5) * 52;
        }
      }
    }
    renderer.render(scene, camera);
  }

  function animate(now) {
    if (!running) return;
    rafId = requestAnimationFrame(animate);
    if (now - lastTime < 16) return;
    lastTime = now;
    renderOnce(now);
  }

  function onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderOnce(performance.now());
  }

  function onVisibility() {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(rafId);
    } else if (!reduced && !running) {
      running = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(animate);
    }
  }

  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);

  renderOnce(performance.now());
  if (!reduced) {
    rafId = requestAnimationFrame(animate);
  }

  return {
    destroy() {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      starGeo.dispose();
      starMat.dispose();
      lanternGeo.dispose();
      glowGeo.dispose();
      renderer.dispose();
      container.innerHTML = '';
    },
  };
}

function mountCssFallback(container, mobile) {
  const wrap = document.createElement('div');
  wrap.className = 'css-starfield';
  const count = mobile ? 45 : 85;
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'css-star';
    const size = 1.5 + Math.random() * 2.5;
    s.style.width = `${size}px`;
    s.style.height = `${size}px`;
    s.style.left = `${Math.random() * 100}%`;
    s.style.top = `${Math.random() * 100}%`;
    s.style.animationDelay = `${Math.random() * 4}s`;
    if (i % 3 === 0) s.style.background = '#8ED3D0';
    if (i % 3 === 1) s.style.background = '#f3b8c8';
    wrap.appendChild(s);
  }
  for (let i = 0; i < 6; i++) {
    const l = document.createElement('span');
    l.className = 'css-lantern';
    l.style.left = `${10 + i * 15}%`;
    l.style.animationDelay = `${i * 2.6}s`;
    l.style.animationDuration = `${14 + Math.random() * 6}s`;
    wrap.appendChild(l);
  }
  container.appendChild(wrap);
  return {
    destroy() {
      container.innerHTML = '';
    },
  };
}
