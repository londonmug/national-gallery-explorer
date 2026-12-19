function createPlaceholderElement(inventoryNumber) {
  const placeholder = document.createElement('div');
  placeholder.className = 'artwork-placeholder';
  placeholder.innerHTML = `
    <svg class="placeholder-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="6" y="8" width="36" height="32" rx="1.5" stroke="currentColor" stroke-width="1.5" />
      <rect x="10" y="12" width="28" height="24" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2" opacity="0.6" />
      <path d="M13 31L20 23.5L25.5 29L30 24.5L35 31" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" opacity="0.7" />
      <circle cx="18.5" cy="18.5" r="2" fill="currentColor" opacity="0.6" />
    </svg>
    <span class="placeholder-label">Image unavailable</span>
    <span class="placeholder-inv"></span>
  `;
  placeholder.querySelector('.placeholder-inv').textContent = inventoryNumber || '';
  return placeholder;
}

/**
 * Create a museum gallery card element for an artwork.
 */
export function createArtworkCard(artwork, { isPinned, onSelect, onTogglePin }) {
  const card = document.createElement('article');
  card.className = 'artwork-card';
  card.dataset.uid = artwork.uid;

  // Frame / media container
  const mediaBtn = document.createElement('button');
  mediaBtn.type = 'button';
  mediaBtn.className = 'artwork-media-btn';
  mediaBtn.setAttribute('aria-label', `Inspect ${artwork.title} by ${artwork.artist}`);
  mediaBtn.addEventListener('click', () => onSelect(artwork));

  if (artwork.thumbnailUrl) {
    mediaBtn.classList.add('is-loading');
    const img = document.createElement('img');
    img.className = 'artwork-thumb';
    img.src = artwork.thumbnailUrl;
    img.alt = `${artwork.title} — ${artwork.artist}`;
    img.loading = 'lazy';
    img.decoding = 'async';

    img.addEventListener('load', () => {
      mediaBtn.classList.remove('is-loading');
      img.classList.add('is-loaded');
    });

    img.addEventListener('error', () => {
      mediaBtn.classList.remove('is-loading');
      img.remove();
      mediaBtn.appendChild(createPlaceholderElement(artwork.inventoryNumber));
    });

    mediaBtn.appendChild(img);
  } else {
    mediaBtn.appendChild(createPlaceholderElement(artwork.inventoryNumber));
  }

  // Pin overlay button (restricted to Level 2 galleries for the Level 2 trail floorplan)
  const canPin = Boolean(artwork.onLevel2);
  const pinBtn = document.createElement('button');
  pinBtn.type = 'button';
  pinBtn.className = `card-pin-btn${isPinned ? ' is-pinned' : ''}${!canPin ? ' is-ineligible' : ''}`;
  pinBtn.disabled = !canPin && !isPinned;
  pinBtn.setAttribute('aria-pressed', String(isPinned));
  pinBtn.setAttribute(
    'aria-label',
    !canPin
      ? `${artwork.title} is on ${artwork.visitorFloor || 'another level'} — only Level 2 paintings can be added to My Trail`
      : isPinned
      ? `Remove ${artwork.title} from My Trail`
      : `Pin ${artwork.title} to My Trail`
  );
  pinBtn.title = !canPin
    ? `Only Level 2 paintings can be pinned to My Trail (${artwork.room})`
    : isPinned
    ? 'Remove from My Trail'
    : 'Pin to My Trail';
  pinBtn.innerHTML = !canPin
    ? `<span>Level 2 only</span>`
    : `
      <svg viewBox="0 0 20 20" width="15" height="15" fill="${isPinned ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <path d="M5.5 3.25h9a.75.75 0 0 1 .75.75v12.75l-5.25-3.4-5.25 3.4V4a.75.75 0 0 1 .75-.75Z" stroke-linejoin="round"/>
      </svg>
      <span>${isPinned ? 'Pinned' : 'Pin'}</span>
    `;
  pinBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    if (canPin || isPinned) {
      onTogglePin(artwork);
    }
  });

  const mediaWrap = document.createElement('div');
  mediaWrap.className = 'artwork-media-wrap';
  mediaWrap.appendChild(mediaBtn);
  mediaWrap.appendChild(pinBtn);

  // Museum placard body
  const body = document.createElement('div');
  body.className = 'artwork-placard';

  const metaRow = document.createElement('div');
  metaRow.className = 'placard-meta-row';

  const invSpan = document.createElement('span');
  invSpan.className = 'placard-inv';
  invSpan.textContent = artwork.inventoryNumber;

  const roomBadge = document.createElement('span');
  roomBadge.className = `room-pill${artwork.onDisplay ? ' is-on-display' : ''}${!artwork.onLevel2 && artwork.onDisplay ? ' is-other-level' : ''}`;
  roomBadge.textContent =
    artwork.onDisplay && !artwork.onLevel2 && artwork.visitorFloor
      ? `${artwork.room} · ${artwork.visitorFloor}`
      : artwork.room;

  metaRow.append(invSpan, roomBadge);

  const titleBtn = document.createElement('button');
  titleBtn.type = 'button';
  titleBtn.className = 'placard-title';
  titleBtn.textContent = artwork.title;
  titleBtn.addEventListener('click', () => onSelect(artwork));

  const artistP = document.createElement('p');
  artistP.className = 'placard-artist';
  artistP.textContent = artwork.artist;

  const dateP = document.createElement('p');
  dateP.className = 'placard-date';
  dateP.textContent = artwork.dateCreated;

  body.append(metaRow, titleBtn, artistP, dateP);
  card.append(mediaWrap, body);

  return card;
}

/**
 * Create a loading skeleton card for smooth search transitions.
 */
export function createSkeletonCard() {
  const card = document.createElement('div');
  card.className = 'artwork-card is-skeleton';
  card.setAttribute('aria-hidden', 'true');
  card.innerHTML = `
    <div class="skeleton-frame"></div>
    <div class="artwork-placard">
      <div class="skeleton-line short"></div>
      <div class="skeleton-line title"></div>
      <div class="skeleton-line medium"></div>
    </div>
  `;
  return card;
}
