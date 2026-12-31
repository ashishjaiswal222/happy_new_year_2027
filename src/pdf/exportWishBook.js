import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { createRangoliDividerSvg, createRangoliSvg } from '../components/rangoliSvg.js';
import { escapeHtml, formatShortDate } from '../utils/device.js';

/**
 * Client-side A4 portrait scrapbook PDF generator (loaded lazily on demand).
 * Uses a dedicated fixed-width (794x1123) off-screen layout so phone and desktop
 * always produce the exact same crisp layout with zero split cards.
 */
async function waitForImages(rootEl) {
  const imgs = Array.from(rootEl.querySelectorAll('img'));
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise((resolve) => {
          if (img.complete) return resolve();
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
        })
    )
  );
}

function makePageShell(extraClass = '') {
  const page = document.createElement('div');
  page.className = `pdf-page ${extraClass}`.trim();
  const border = document.createElement('div');
  border.className = 'pdf-page-border';
  page.appendChild(border);
  return page;
}

function appendContentHeader(page, config) {
  const header = document.createElement('div');
  header.className = 'pdf-content-header';
  header.innerHTML = `
    <p class="pdf-content-title">${escapeHtml(config.wishBook.heading)}</p>
    <span class="pdf-content-year">${escapeHtml(config.year)}</span>
  `;
  page.appendChild(header);
}

function appendFooter(page, config, pageNum, totalPagesPlaceholder = '') {
  const footer = document.createElement('div');
  footer.className = 'pdf-page-footer';
  footer.innerHTML = `
    <span>${escapeHtml(config.to)} · ${escapeHtml(config.year)}</span>
    <span data-page-num>${escapeHtml(config.wishBook.pdf.pageLabel)} ${pageNum}${totalPagesPlaceholder}</span>
  `;
  page.appendChild(footer);
}

function getCategoryMeta(config, id) {
  return (
    config.wishJar.categories.find((c) => c.id === id) || {
      id,
      label: id,
      color: config.theme.aquaSplash,
      icon: '✨',
    }
  );
}

function groupWishesByCategory(wishes, config) {
  const ordered = [];
  for (const cat of config.wishJar.categories) {
    const items = wishes.filter((w) => w.category === cat.id);
    if (items.length) ordered.push({ category: cat, items });
  }
  const knownIds = new Set(config.wishJar.categories.map((c) => c.id));
  const leftovers = wishes.filter((w) => !knownIds.has(w.category));
  if (leftovers.length) {
    ordered.push({ category: getCategoryMeta(config, 'other'), items: leftovers });
  }
  return ordered;
}

export async function generateWishBookPdf({
  wishes = [],
  trophyWish = '',
  rangoliImage = '',
  oracleCards = [],
  designLook = null,
  config,
}) {
  const host = document.getElementById('pdf-offscreen-root');
  if (!host) throw new Error('Missing PDF off-screen container');

  // Ensure all self-hosted fonts (including Devanagari) are ready
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  host.innerHTML = '';
  const pages = [];
  const pdfCopy = config.wishBook.pdf;

  const coverVisual = rangoliImage
    ? `
      <div class="pdf-cover-rangoli-wrap">
        <img class="pdf-cover-rangoli-img" src="${escapeHtml(rangoliImage)}" alt="${escapeHtml(pdfCopy.coverRangoliCaption || '')}" />
      </div>
      <p class="pdf-cover-rangoli-caption">${escapeHtml(pdfCopy.coverRangoliCaption || '')}</p>
    `
    : createRangoliSvg({ size: 220, primary: config.theme.aquaSplash, secondary: config.theme.champagneGold, accent: config.theme.blushPink, opacity: 0.78 });

  // 1) COVER PAGE
  const cover = makePageShell('pdf-page--cover');
  const summaryBits = [];
  if (wishes.length) summaryBits.push(`${wishes.length} ${wishes.length === 1 ? 'Wish' : 'Wishes'}`);
  if (trophyWish.trim()) summaryBits.push('2027 Trophy');
  if (oracleCards.length) summaryBits.push(`${oracleCards.length} Oracle ${oracleCards.length === 1 ? 'Card' : 'Cards'}`);
  if (designLook?.image) summaryBits.push('2027 Design Look');
  if (rangoliImage) summaryBits.push('Custom Rangoli');

  cover.insertAdjacentHTML(
    'beforeend',
    `
      ${coverVisual}
      <p class="pdf-cover-kicker">${escapeHtml(pdfCopy.coverKicker)}</p>
      <h1 class="pdf-cover-title">${escapeHtml(pdfCopy.coverTitle)}</h1>
      ${createRangoliDividerSvg({ primary: config.theme.aquaSplash, secondary: config.theme.champagneGold, accent: config.theme.blushPink, width: 260 })}
      <p class="pdf-cover-subtitle">${escapeHtml(pdfCopy.coverSubtitle)}</p>
      <div class="pdf-cover-meta">
        <div>${escapeHtml(pdfCopy.coverMetaPrefix)} <strong>${escapeHtml(config.to)}</strong></div>
        <div>${escapeHtml(pdfCopy.coverFromPrefix)} <strong>${escapeHtml(config.from)}</strong></div>
      </div>
      <p class="pdf-cover-count">${escapeHtml(summaryBits.join(' · ') || `${config.year} Keepsake`)}</p>
    `
  );
  host.appendChild(cover);
  pages.push(cover);

  // 2) CONTENT PAGES (measured in real DOM so ZERO cards ever split or clip)
  const MAX_BODY_HEIGHT = 900;
  const groups = groupWishesByCategory(wishes, config);

  let bodyArea = null;

  function startNewContentPage() {
    const p = makePageShell();
    appendContentHeader(p, config);
    const body = document.createElement('div');
    body.style.display = 'flex';
    body.style.flexDirection = 'column';
    p.appendChild(body);
    appendFooter(p, config, pages.length + 1);
    host.appendChild(p);
    pages.push(p);
    bodyArea = body;
  }

  startNewContentPage();

  // Phase 2: Engraved 2027 Trophy wish card
  if (trophyWish && String(trophyWish).trim()) {
    const tCard = document.createElement('article');
    tCard.className = 'pdf-trophy-card';
    tCard.innerHTML = `
      <p class="pdf-trophy-kicker">🏆 ${escapeHtml(pdfCopy.trophySectionHeading || 'My 2027 Trophy Engraving')}</p>
      <p class="pdf-trophy-text">${escapeHtml(trophyWish)}</p>
    `;
    bodyArea.appendChild(tCard);
  }

  // Feature 5: Design Studio 2027 Look card
  if (designLook && designLook.image) {
    const dCard = document.createElement('article');
    dCard.className = 'pdf-design-card';
    dCard.innerHTML = `
      <p class="pdf-trophy-kicker">✨ ${escapeHtml(pdfCopy.designSectionHeading || 'My 2027 Design Studio Look')}</p>
      <img class="pdf-design-img" src="${escapeHtml(designLook.image)}" alt="${escapeHtml(designLook.caption || '')}" />
      <p class="pdf-design-caption">${escapeHtml(designLook.caption || '')}</p>
    `;
    bodyArea.appendChild(dCard);
    if (bodyArea.offsetHeight > MAX_BODY_HEIGHT && bodyArea.children.length > 1) {
      dCard.remove();
      startNewContentPage();
      bodyArea.appendChild(dCard);
    }
  }

  // Phase 3: Drawn 2027 Oracle Cards spread
  if (Array.isArray(oracleCards) && oracleCards.length > 0) {
    const banner = document.createElement('div');
    banner.className = 'pdf-category-banner';
    banner.style.borderLeft = `6px solid ${config.theme.blushPink}`;
    banner.innerHTML = `<span>✦</span><span>${escapeHtml(pdfCopy.oracleSectionHeading || 'My 2027 Oracle Cards')}</span>`;
    const note = document.createElement('p');
    note.className = 'pdf-oracle-note';
    note.textContent = pdfCopy.oracleDisclaimer || 'Just for fun, written with love';
    bodyArea.appendChild(banner);
    bodyArea.appendChild(note);

    for (const oc of oracleCards) {
      const oCard = document.createElement('article');
      oCard.className = 'pdf-oracle-card';
      oCard.style.borderLeftColor = oc.accent || config.theme.aquaSplash;
      oCard.innerHTML = `
        <div class="pdf-oracle-head">
          <span class="pdf-oracle-cat">${escapeHtml(oc.icon || '✦')} ${escapeHtml(oc.category || '')}</span>
          <span class="pdf-oracle-badge">${escapeHtml(oc.badge || '')}</span>
        </div>
        <h3 class="pdf-oracle-title">${escapeHtml(oc.title || '')}</h3>
        <p class="pdf-oracle-msg">${escapeHtml(oc.message || '')}</p>
      `;
      bodyArea.appendChild(oCard);
      if (bodyArea.offsetHeight > MAX_BODY_HEIGHT && bodyArea.children.length > 3) {
        oCard.remove();
        startNewContentPage();
        bodyArea.appendChild(oCard);
      }
    }
  }

  for (const group of groups) {
    const banner = document.createElement('div');
    banner.className = 'pdf-category-banner';
    banner.style.borderLeft = `6px solid ${group.category.color}`;
    banner.innerHTML = `<span>${escapeHtml(group.category.icon)}</span><span>${escapeHtml(group.category.label)}</span>`;

    // Keep category banner with at least its first card
    bodyArea.appendChild(banner);

    const firstCard = createWishCardElement(group.items[0], group.category);
    bodyArea.appendChild(firstCard);

    if (bodyArea.offsetHeight > MAX_BODY_HEIGHT && bodyArea.children.length > 2) {
      banner.remove();
      firstCard.remove();
      startNewContentPage();
      bodyArea.appendChild(banner);
      bodyArea.appendChild(firstCard);
    }

    for (let i = 1; i < group.items.length; i++) {
      const card = createWishCardElement(group.items[i], group.category);
      bodyArea.appendChild(card);

      if (bodyArea.offsetHeight > MAX_BODY_HEIGHT) {
        card.remove();
        startNewContentPage();
        bodyArea.appendChild(card);
      }
    }
  }

  // 3) CLOSING PAGE
  const closing = makePageShell('pdf-page--closing');
  closing.insertAdjacentHTML(
    'beforeend',
    `
      ${createRangoliSvg({ size: 170, primary: config.theme.aquaSplash, secondary: config.theme.champagneGold, accent: config.theme.blushPink, opacity: 0.6 })}
      <h2 class="pdf-closing-title">${escapeHtml(pdfCopy.closingTitle)}</h2>
      ${createRangoliDividerSvg({ primary: config.theme.aquaSplash, secondary: config.theme.champagneGold, accent: config.theme.blushPink, width: 220 })}
      <p class="pdf-closing-quote">“${escapeHtml(pdfCopy.closingQuote)}”</p>
      <p class="pdf-closing-signoff">${escapeHtml(pdfCopy.closingSignOff)}</p>
      <p class="pdf-closing-name">${escapeHtml(config.from)}</p>
      <p class="pdf-closing-note">${escapeHtml(pdfCopy.closingNote)}</p>
    `
  );
  host.appendChild(closing);
  pages.push(closing);

  // Update footer page counts
  const totalPages = pages.length;
  pages.forEach((p, idx) => {
    const label = p.querySelector('[data-page-num]');
    if (label) {
      label.textContent = `${pdfCopy.pageLabel} ${idx + 1} / ${totalPages}`;
    }
  });

  await waitForImages(host);

  // Capture each page sequentially with html-to-image → jsPDF (A4 portrait mm)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  for (let i = 0; i < pages.length; i++) {
    let dataUrl;
    try {
      dataUrl = await toPng(pages[i], {
        cacheBust: false,
        pixelRatio: 2,
        width: 794,
        height: 1123,
        backgroundColor: i === 0 ? '#0b1020' : '#fbf6ed',
      });
    } catch {
      // Safe fallback pass at pixelRatio 1.5 if high-DPI canvas hits mobile memory limits
      dataUrl = await toPng(pages[i], {
        cacheBust: false,
        pixelRatio: 1.5,
        width: 794,
        height: 1123,
        skipFonts: true,
        backgroundColor: i === 0 ? '#0b1020' : '#fbf6ed',
      });
    }
    if (i > 0) doc.addPage();
    doc.addImage(dataUrl, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
  }

  host.innerHTML = '';

  const blob = doc.output('blob');
  if (!blob || blob.size < 100) {
    throw new Error('Generated PDF was empty');
  }
  return new File([blob], config.wishBook.fileName, { type: 'application/pdf' });
}

function createWishCardElement(wish, category) {
  const card = document.createElement('article');
  card.className = 'pdf-wish-card';
  card.style.borderLeftColor = category.color;
  card.innerHTML = `
    <div class="pdf-wish-top">
      <span class="pdf-wish-cat">${escapeHtml(category.icon)} ${escapeHtml(category.label)}</span>
      <span class="pdf-wish-emoji">${escapeHtml(wish.emoji || '')}</span>
    </div>
    <p class="pdf-wish-text">${escapeHtml(wish.text)}</p>
    <p class="pdf-wish-date">${escapeHtml(formatShortDate(wish.createdAt))}</p>
  `;
  return card;
}
