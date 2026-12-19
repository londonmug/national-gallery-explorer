import { findRoomOnFloorplan } from '../data/floorplanData.js';

/**
 * Controller for the Artwork Detail Modal.
 */
export function createDetailModal({ onTogglePin, isPinned }) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.hidden = true;
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-labelledby', 'modal-artwork-title');

  backdrop.innerHTML = `
    <div class="modal-shell">
      <button type="button" class="modal-close-btn" aria-label="Close artwork details">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" />
        </svg>
      </button>
      <div class="modal-stage">
        <div class="modal-image-container"></div>
      </div>
      <div class="modal-details">
        <div class="modal-top-meta">
          <span class="modal-inv"></span>
          <span class="room-pill modal-room"></span>
        </div>
        <h2 id="modal-artwork-title" class="modal-title"></h2>
        <p class="modal-artist"></p>
        <p class="modal-date"></p>

        <div class="modal-actions">
          <button type="button" class="btn-primary modal-pin-btn"></button>
          <a class="btn-secondary modal-uri-link" target="_blank" rel="noopener noreferrer">
            <span>View on data.ng.ac.uk</span>
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <path d="M6.5 3.5h6v6M12.5 3.5L5 11" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </a>
        </div>

        <dl class="modal-meta-grid"></dl>

        <div class="modal-description-block" hidden>
          <h3 class="modal-section-heading">Curatorial Note</h3>
          <div class="modal-description-body"></div>
        </div>
      </div>
    </div>
  `;

  const closeBtn = backdrop.querySelector('.modal-close-btn');
  const imageContainer = backdrop.querySelector('.modal-image-container');
  const invEl = backdrop.querySelector('.modal-inv');
  const roomEl = backdrop.querySelector('.modal-room');
  const titleEl = backdrop.querySelector('.modal-title');
  const artistEl = backdrop.querySelector('.modal-artist');
  const dateEl = backdrop.querySelector('.modal-date');
  const pinBtn = backdrop.querySelector('.modal-pin-btn');
  const uriLink = backdrop.querySelector('.modal-uri-link');
  const metaGrid = backdrop.querySelector('.modal-meta-grid');
  const descBlock = backdrop.querySelector('.modal-description-block');
  const descBody = backdrop.querySelector('.modal-description-body');

  let currentArtwork = null;
  let lastFocused = null;

  function renderPinButton() {
    if (!currentArtwork) return;
    const pinned = isPinned(currentArtwork.uid);
    const canPin = Boolean(currentArtwork.onLevel2);
    pinBtn.disabled = !canPin && !pinned;
    pinBtn.classList.toggle('is-pinned', pinned);
    pinBtn.setAttribute('aria-pressed', String(pinned));

    if (!canPin && !pinned) {
      pinBtn.title = 'Only paintings on Level 2 can be added to My Trail';
      pinBtn.innerHTML = `<span>Level 2 Only (Cannot Pin)</span>`;
      return;
    }

    pinBtn.title = pinned ? 'Remove from My Trail' : 'Pin to My Trail';
    pinBtn.innerHTML = `
      <svg viewBox="0 0 20 20" width="16" height="16" fill="${pinned ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <path d="M5.5 3.25h9a.75.75 0 0 1 .75.75v12.75l-5.25-3.4-5.25 3.4V4a.75.75 0 0 1 .75-.75Z" stroke-linejoin="round"/>
      </svg>
      <span>${pinned ? 'Pinned in My Trail' : 'Pin to My Trail'}</span>
    `;
  }

  function renderModalImage(artwork) {
    imageContainer.innerHTML = '';

    const showFallback = () => {
      imageContainer.innerHTML = `
        <div class="modal-image-fallback">
          <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">
            <rect x="6" y="8" width="36" height="32" rx="1.5" />
            <path d="M13 31L20 23.5L25.5 29L30 24.5L35 31" stroke-linecap="round" stroke-linejoin="round" opacity="0.7" />
          </svg>
          <p>High-resolution IIIF image unavailable</p>
        </div>
      `;
    };

    if (!artwork.largeImageUrl) {
      showFallback();
      return;
    }

    imageContainer.classList.add('is-loading');
    const img = document.createElement('img');
    img.className = 'modal-artwork-img';
    img.src = artwork.largeImageUrl;
    img.alt = `${artwork.fullTitle} by ${artwork.artist}`;
    img.decoding = 'async';

    img.addEventListener('load', () => {
      imageContainer.classList.remove('is-loading');
      img.classList.add('is-loaded');
    });

    img.addEventListener('error', () => {
      imageContainer.classList.remove('is-loading');
      // Try thumbnail resolution before showing fallback
      if (artwork.thumbnailUrl && img.src !== artwork.thumbnailUrl) {
        img.src = artwork.thumbnailUrl;
      } else {
        showFallback();
      }
    });

    imageContainer.appendChild(img);
  }

  function open(artwork) {
    currentArtwork = artwork;
    lastFocused = document.activeElement;

    invEl.textContent = artwork.inventoryNumber;
    const mappedRoom = findRoomOnFloorplan(artwork.room);
    const visitorFloorLabel = artwork.visitorFloor || (mappedRoom ? 'Level 2' : null);
    const roomLabel =
      artwork.onDisplay && visitorFloorLabel
        ? `${artwork.room} · ${visitorFloorLabel}`
        : artwork.room;
    roomEl.textContent = roomLabel;
    roomEl.className = `room-pill modal-room${artwork.onDisplay ? ' is-on-display' : ''}`;

    titleEl.textContent = artwork.fullTitle;
    artistEl.textContent = artwork.artistWithDates;
    dateEl.textContent = artwork.dateCreated;

    uriLink.href = artwork.uri;
    renderPinButton();
    renderModalImage(artwork);

    // Populate structured metadata rows from verified schema fields
    const rows = [
      ['Inventory No.', artwork.inventoryNumber],
      ['Current Location', roomLabel],
      ['Medium & Support', artwork.medium],
      ['Dimensions', artwork.dimensions],
      ['School', artwork.school],
      ['Place Created', artwork.place],
      ['Acquired', artwork.accessionYear],
      ['Object PID', artwork.uid],
    ].filter(([, value]) => Boolean(value));

    metaGrid.innerHTML = '';
    for (const [label, value] of rows) {
      const wrap = document.createElement('div');
      wrap.className = 'meta-item';
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      if (label === 'Inventory No.' || label === 'Object PID') {
        dd.classList.add('is-mono');
      }
      wrap.append(dt, dd);
      metaGrid.appendChild(wrap);
    }

    if (artwork.description) {
      descBlock.hidden = false;
      descBody.innerHTML = '';
      artwork.description.split(/\n\s*\n/).forEach((para) => {
        const trimmed = para.trim();
        if (!trimmed) return;
        const p = document.createElement('p');
        p.textContent = trimmed;
        descBody.appendChild(p);
      });
    } else {
      descBlock.hidden = true;
    }

    backdrop.hidden = false;
    requestAnimationFrame(() => backdrop.classList.add('is-open'));
    document.body.classList.add('modal-open');
    closeBtn.focus();
  }

  function close() {
    if (backdrop.hidden) return;
    backdrop.classList.remove('is-open');
    backdrop.hidden = true;
    document.body.classList.remove('modal-open');
    currentArtwork = null;
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) close();
  });
  pinBtn.addEventListener('click', () => {
    if (currentArtwork) {
      onTogglePin(currentArtwork);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !backdrop.hidden) {
      close();
    }
  });

  return {
    element: backdrop,
    open,
    close,
    refreshPinState: renderPinButton,
    isOpen: () => !backdrop.hidden,
  };
}
