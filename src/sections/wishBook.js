import { createRangoliDividerSvg } from '../components/rangoliSvg.js';
import { canShareFiles, escapeHtml, isInAppBrowser } from '../utils/device.js';

/**
 * Screen 6 — Wish Book PDF: lazy-loads html-to-image + jsPDF on demand.
 * ALWAYS downloads directly to the Downloads folder on BOTH phone and desktop,
 * AND offers a dedicated Share PDF button using the Web Share API when available.
 */
export function createWishBookSection() {
  let root = null;
  let currentWishes = [];
  let currentTrophyWish = '';
  let currentRangoliArt = '';
  let currentOracleCards = [];
  let currentDesignLook = null;
  let generating = false;

  function triggerDownload(file) {
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      a.remove();
      URL.revokeObjectURL(url);
    }, 6000);
  }

  function hasContent() {
    return (
      currentWishes.length > 0 ||
      Boolean(currentTrophyWish.trim()) ||
      currentOracleCards.length > 0 ||
      Boolean(currentDesignLook?.image)
    );
  }

  function updateState(config) {
    if (!root) return;
    const dlBtn = root.querySelector('#btn-export-pdf');
    const shareBtn = root.querySelector('#btn-share-pdf');
    const disabledMsg = root.querySelector('#wishbook-disabled-msg');
    const statsEl = root.querySelector('#wishbook-stats');
    const count = currentWishes.length;
    const extras = [];
    if (currentTrophyWish.trim()) extras.push('2027 trophy');
    if (currentDesignLook?.image) extras.push('design look');
    if (currentOracleCards.length) extras.push(`${currentOracleCards.length} oracle`);
    if (currentRangoliArt) extras.push('rangoli cover');

    if (statsEl) {
      const base = `${count} ${count === 1 ? 'wish' : 'wishes'}`;
      statsEl.textContent = extras.length
        ? `${base} + ${extras.join(' · ')} ready`
        : `${base} ready for your scrapbook`;
    }
    if (dlBtn) {
      dlBtn.disabled = !hasContent() || generating;
      dlBtn.textContent = generating
        ? config.wishBook.generatingLabel
        : `${config.wishBook.buttonLabel} 📥`;
    }
    if (shareBtn) {
      shareBtn.disabled = !hasContent() || generating;
      shareBtn.textContent = generating
        ? config.wishBook.generatingLabel
        : `${config.wishBook.shareButtonLabel || 'Share PDF'} ↗`;
    }
    if (disabledMsg) {
      disabledMsg.hidden = hasContent();
    }
  }

  async function buildPdfFile(config) {
    const { generateWishBookPdf } = await import('../pdf/exportWishBook.js');
    return generateWishBookPdf({
      wishes: currentWishes,
      trophyWish: currentTrophyWish,
      rangoliImage: currentRangoliArt,
      oracleCards: currentOracleCards,
      designLook: currentDesignLook,
      config,
    });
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

          <div class="wishbook-actions">
            <button type="button" class="btn btn-primary" id="btn-export-pdf" disabled>
              ${escapeHtml(c.buttonLabel)} 📥
            </button>
            <button type="button" class="btn wishbook-share-btn" id="btn-share-pdf" disabled>
              ${escapeHtml(c.shareButtonLabel || 'Share PDF')} ↗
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

    // ALWAYS direct download to Downloads folder (both phone and desktop)
    root.querySelector('#btn-export-pdf').addEventListener('click', async () => {
      if (generating || !hasContent()) return;
      generating = true;
      updateState(config);
      audio.sfx.softClick();

      try {
        const file = await buildPdfFile(config);
        triggerDownload(file);
        audio.sfx.pdfReady();
        toast(c.successToast);
      } catch (err) {
        console.error('PDF download error:', err);
        toast(c.errorToast);
      } finally {
        generating = false;
        updateState(config);
      }
    });

    // Dedicated Share button (opens native share sheet if supported; else downloads cleanly)
    root.querySelector('#btn-share-pdf').addEventListener('click', async () => {
      if (generating || !hasContent()) return;
      generating = true;
      updateState(config);
      audio.sfx.softClick();

      try {
        const file = await buildPdfFile(config);
        audio.sfx.pdfReady();
        if (canShareFiles(file)) {
          try {
            await navigator.share({
              files: [file],
              title: c.shareTitle,
              text: c.shareText,
            });
            toast(c.shareSuccessToast || c.successToast);
          } catch (err) {
            if (err?.name !== 'AbortError') {
              triggerDownload(file);
              toast(c.shareUnsupportedToast || c.successToast);
            }
          }
        } else {
          triggerDownload(file);
          toast(c.shareUnsupportedToast || c.successToast);
        }
      } catch (err) {
        console.error('PDF share error:', err);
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

  function setTrophyWish(text, config) {
    currentTrophyWish = typeof text === 'string' ? text : '';
    updateState(config);
  }

  function setRangoliArt(dataUrl, config) {
    currentRangoliArt = typeof dataUrl === 'string' ? dataUrl : '';
    updateState(config);
  }

  function setOracleCards(cards, config) {
    currentOracleCards = Array.isArray(cards) ? cards : [];
    updateState(config);
  }

  function setDesignLook(look, config) {
    currentDesignLook = look && look.image ? look : null;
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

  return { id: 'wishBook', mount, setWishes, setTrophyWish, setRangoliArt, setOracleCards, setDesignLook, show, hide, destroy };
}
