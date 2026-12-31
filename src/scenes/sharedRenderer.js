import * as THREE from 'three';
import { isWebGLAvailable } from '../utils/device.js';

/**
 * Shared foreground WebGLRenderer manager so mobile browsers stay within
 * WebGL context limits and only the currently visible 3D section renders.
 */
let renderer = null;
let activeOwner = null;
let webglOk = null;

export function hasSharedWebGL() {
  if (webglOk === null) webglOk = isWebGLAvailable();
  return webglOk;
}

export function getSharedRenderer() {
  if (!hasSharedWebGL()) return null;
  if (!renderer) {
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
    } catch {
      webglOk = false;
      return null;
    }
  }
  return renderer;
}

export function claimSharedRenderer(ownerId, container, width, height) {
  const r = getSharedRenderer();
  if (!r || !container) return null;

  if (activeOwner !== ownerId || r.domElement.parentNode !== container) {
    container.appendChild(r.domElement);
    activeOwner = ownerId;
  }

  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  if (width > 0 && height > 0) {
    r.setSize(width, height, false);
  }
  return r;
}

export function isRendererOwner(ownerId) {
  return activeOwner === ownerId;
}

export function releaseSharedRenderer(ownerId) {
  if (activeOwner === ownerId) {
    activeOwner = null;
  }
}

export function disposeSharedRenderer() {
  if (renderer) {
    renderer.dispose();
    renderer.domElement?.remove();
    renderer = null;
    activeOwner = null;
  }
}
