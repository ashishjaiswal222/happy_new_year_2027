import { escapeHtml } from '../utils/device.js';

/**
 * Feature 3 — "Open when..." envelopes.
 * Four wax-sealed mini letters: Stressed, Competition day, Missing me, Need a smile.
 */
export function createOpenWhenSection() {
  let root = null;

  function openLetterModal(env, closeLabel) {
    const existing = document.getElementById('open-when-modal');
    existing?.remove();

    const modal = document.createElement('div');
    modal.id = 'open-when-modal';
    modal.className = 'lightbox is-open';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="lightbox-card ow-modal-card" role="document" style="--ow-accent:${escapeHtml(env.color)}">
        <button type="button" class="lightbox-close" aria-label="${escapeHtml(closeLabel)}">×</button>
        <span class="ow-modal-emoji" aria-hidden="true">${escapeHtml(env.emoji)}</span>
        <span class="ow-modal-tag">${escapeHtml(env.tag)}</span>
        <h3 class="ow-modal-title">${escapeHtml(env.title)}</h3>
        <p class="ow-modal-body">${escapeHtml(env.body)}</p>
        <p class="ow-modal-sign">${escapeHtml(env.signOff)}</p>
      </div>
    `;
    document.body.appendChild(modal);

    const close = () => modal.remove();
    modal.querySelector('.lightbox-close').addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
  }

  function mount(container, ctx) {
    const { config, audio } = ctx;
    const c = config.openWhen;

    root = document.createElement('section');
    root.id = 'screen-open-when';
    root.className = 'screen screen--open-when';
    root.hidden = true;

    root.innerHTML = `
      <div class="screen-inner">
        <div class="section-header">
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h2 class="section-title">${escapeHtml(c.heading)}</h2>
          <p class="section-sub">${escapeHtml(c.subtext)}</p>
        </div>

        <div class="ow-grid">
          ${c.envelopes
            .map(
              (env) => `
              <button type="button" class="ow-envelope" data-ow-id="${escapeHtml(env.id)}" style="--ow-accent:${escapeHtml(env.color)}">
                <span class="ow-flap" aria-hidden="true"></span>
                <span class="ow-seal" aria-hidden="true">${escapeHtml(env.emoji)}</span>
                <span class="ow-tag">${escapeHtml(env.tag)}</span>
                <strong class="ow-title">${escapeHtml(env.title)}</strong>
              </button>`
            )
            .join('')}
        </div>
      </div>
    `;

    container.appendChild(root);

    root.querySelectorAll('.ow-envelope').forEach((btn) => {
      btn.addEventListener('click', () => {
        const env = c.envelopes.find((x) => x.id === btn.dataset.owId);
        if (!env) return;
        audio.sfx.waxSealBreak();
        setTimeout(() => audio.sfx.envelopeOpen(), 120);
        btn.classList.add('is-peeked');
        openLetterModal(env, c.closeLabel);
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
    root?.remove();
    root = null;
  }

  return { id: 'openWhen', mount, show, hide, destroy };
}
