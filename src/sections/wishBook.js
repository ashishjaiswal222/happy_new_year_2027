import { createRangoliDividerSvg } from '../components/rangoliSvg.js';
import { canShareFiles, escapeHtml, isInAppBrowser } from '../utils/device.js';

/**
 * Screen 6 — Wish Book PDF: lazy-loads html-to-image + jsPDF on demand,
 * disabled when no wishes exist, mobile share sheet with download fallback,
 * and friendly in-app browser warning.
 */
export function createWishBookSection() {
  let root = null;
  let currentWishes = [];
  let generating = false;

  function triggerDownload(file) {
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function updateState(config) {
    if (!root) return;
    const btn = root.querySelector('#btn-export-pdf');
    const disabledMsg = root.querySelector('#wishbook-disabled-msg');
    const statsEl = root.querySelector('#wishbook-stats');
    const count = currentWishes.length;

    if (statsEl) {
      statsEl.textContent = `${count} ${count === 1 ? 'wish' : 'wishes'} ready for your scrapbook`;
    }
    if (btn) {
      btn.disabled = count === 0 || generating;
      btn.textContent = generating
        ? config.wishBook.generatingLabel
        : `${config.wishBook.buttonLabel} 📘`;
    }
    if (disabledMsg) {
      disabledMsg.hidden = count > 0;
    }
  }

  function mount(container, ctx) {
    const { config, audio, toast } = ctx;
    const c = config.wishBook;

    root = document.createElement('section');
    root.id = 'screen-wish-book';
    root.className = 'screen screen--wish-book';
    root.hidden = true;

    const showInAppBanner = isInAppBrowser();

    root.innerHTML = `
      <div class="screen-inner">
        <div class="wishbook-card">
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h2 class="section-title">${escapeHtml(c.heading)}</h2>
          ${createRangoliDividerSvg({ primary: '#367e7b', secondary: '#c9a25c', accent: '#cf7c95', width: 220 })}
          <p class="section-sub" style="margin-top:14px;">${escapeHtml(c.subtext)}</p>

          <div class="wishbook-stats" id="wishbook-stats"></div>

          <div>
            <button type="button" class="btn btn-primary" id="btn-export-pdf" disabled>
              ${escapeHtml(c.buttonLabel)} 📘
            </button>
          </div>

          <p class="wishbook-disabled-msg" id="wishbook-disabled-msg">${escapeHtml(c.disabledMessage)}</p>

          ${
            showInAppBanner
              ? `<p class="inapp-warning" role="note">${escapeHtml(c.inAppBrowserNotice)}</p>`
              : ''
          }
        </div>
      </div>
    `;

    container.appendChild(root);

    root.querySelector('#btn-export-pdf').addEventListener('click', async () => {
      if (generating || currentWishes.length === 0) return;
      generating = true;
      updateState(config);
      audio.sfx.softClick();

      try {
        // Lazy-load PDF pipeline only when user clicks export
        const { generateWishBookPdf } = await import('../pdf/exportWishBook.js');
        const file = await generateWishBookPdf({ wishes: currentWishes, config });

        audio.sfx.pdfReady();
        if (canShareFiles(file)) {
          try {
            await navigator.share({
              files: [file],
              title: c.shareTitle,
              text: c.shareText,
            });
          } catch (err) {
            // If user didn't simply cancel, fall back to direct download
            if (err?.name !== 'AbortError') triggerDownload(file);
          }
        } else {
          triggerDownload(file);
        }
        toast(c.successToast);
      } catch (err) {
        console.error('PDF export error:', err);
        toast(c.errorToast);
      } finally {
        generating = false;
        updateState(config);
      }
    });

    updateState(config);
  }

  function setWishes(wishes, config) {
    currentWishes = Array.isArray(wishes) ? wishes : [];
    updateState(config);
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

  return { id: 'wishBook', mount, setWishes, show, hide, destroy };
}
