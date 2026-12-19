import { MAX_TRAIL_ITEMS } from '../state/trailStore.js';

/**
 * Controller for the "My Trail" slide-over side drawer (up to 5 pinned artworks).
 */
export function createTrailDrawer({ onSelect, onRemove, onSortByRoom, onClear, onOpenMap }) {
  const overlay = document.createElement('div');
  overlay.className = 'drawer-overlay';
  overlay.hidden = true;

  overlay.innerHTML = `
    <aside class="trail-drawer" role="dialog" aria-modal="true" aria-labelledby="trail-drawer-title">
      <div class="drawer-header">
        <div>
          <p class="drawer-eyebrow">Personal Gallery Route</p>
          <h2 id="trail-drawer-title" class="drawer-title">
            My Trail <span class="drawer-count">0 / ${MAX_TRAIL_ITEMS}</span>
          </h2>
        </div>
        <button type="button" class="drawer-close-btn" aria-label="Close My Trail drawer">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" />
          </svg>
        </button>
      </div>

      <div class="drawer-slots" aria-hidden="true"></div>

      <div class="drawer-body">
        <ol class="trail-list"></ol>
        <div class="trail-empty">
          <svg viewBox="0 0 40 40" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">
            <path d="M11 6.5h18a1.5 1.5 0 0 1 1.5 1.5v25.5L20 26.7 9.5 33.5V8A1.5 1.5 0 0 1 11 6.5Z" stroke-linejoin="round" />
          </svg>
          <h3>Your trail is empty</h3>
          <p>Pin up to ${MAX_TRAIL_ITEMS} paintings from the collection to assemble a curated visit through the National Gallery.</p>
        </div>
      </div>

      <div class="drawer-footer" hidden>
        <button type="button" class="btn-primary drawer-map-btn">
          <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <path d="M2.75 5.25 7.5 3.5l5 2 4.75-1.75v11L12.5 16.5l-5-2-4.75 1.75v-11Z" stroke-linejoin="round" />
            <path d="M7.5 3.5v11M12.5 5.5v11" />
          </svg>
          <span>View Trail on Floorplan</span>
        </button>
        <div class="drawer-footer-secondary">
          <button type="button" class="btn-secondary drawer-sort-btn">Optimize Route</button>
          <button type="button" class="btn-ghost drawer-clear-btn">Clear Trail</button>
        </div>
      </div>
    </aside>
  `;

  const closeBtn = overlay.querySelector('.drawer-close-btn');
  const countEl = overlay.querySelector('.drawer-count');
  const slotsEl = overlay.querySelector('.drawer-slots');
  const listEl = overlay.querySelector('.trail-list');
  const emptyEl = overlay.querySelector('.trail-empty');
  const footerEl = overlay.querySelector('.drawer-footer');
  const mapBtn = overlay.querySelector('.drawer-map-btn');
  const sortBtn = overlay.querySelector('.drawer-sort-btn');
  const clearBtn = overlay.querySelector('.drawer-clear-btn');

  let lastFocused = null;

  function render(items) {
    countEl.textContent = `${items.length} / ${MAX_TRAIL_ITEMS}`;

    // Render 5 visual progress ticks
    slotsEl.innerHTML = '';
    for (let i = 0; i < MAX_TRAIL_ITEMS; i += 1) {
      const pip = document.createElement('span');
      pip.className = `slot-pip${i < items.length ? ' is-filled' : ''}`;
      slotsEl.appendChild(pip);
    }

    listEl.innerHTML = '';
    const hasItems = items.length > 0;
    emptyEl.hidden = hasItems;
    footerEl.hidden = !hasItems;
    sortBtn.disabled = items.length < 2;

    items.forEach((artwork, index) => {
      const li = document.createElement('li');
      li.className = 'trail-item';

      const stepNum = document.createElement('span');
      stepNum.className = 'trail-step-num';
      stepNum.textContent = String(index + 1);

      const thumbWrap = document.createElement('button');
      thumbWrap.type = 'button';
      thumbWrap.className = 'trail-thumb-btn';
      thumbWrap.setAttribute('aria-label', `Inspect ${artwork.title}`);
      thumbWrap.addEventListener('click', () => {
        close();
        onSelect(artwork);
      });

      if (artwork.thumbnailUrl) {
        const img = document.createElement('img');
        img.src = artwork.thumbnailUrl;
        img.alt = artwork.title;
        img.loading = 'lazy';
        img.addEventListener('error', () => {
          img.remove();
          thumbWrap.classList.add('is-fallback');
          thumbWrap.textContent = artwork.inventoryNumber;
        });
        thumbWrap.appendChild(img);
      } else {
        thumbWrap.classList.add('is-fallback');
        thumbWrap.textContent = artwork.inventoryNumber;
      }

      const info = document.createElement('div');
      info.className = 'trail-item-info';

      const titleBtn = document.createElement('button');
      titleBtn.type = 'button';
      titleBtn.className = 'trail-item-title';
      titleBtn.textContent = artwork.title;
      titleBtn.addEventListener('click', () => {
        close();
        onSelect(artwork);
      });

      const artistEl = document.createElement('p');
      artistEl.className = 'trail-item-artist';
      artistEl.textContent = artwork.artist;

      const subRow = document.createElement('div');
      subRow.className = 'trail-item-meta';

      const invSpan = document.createElement('span');
      invSpan.className = 'trail-item-inv';
      invSpan.textContent = artwork.inventoryNumber;

      const roomSpan = document.createElement('span');
      roomSpan.className = `room-pill is-compact${artwork.onDisplay ? ' is-on-display' : ''}`;
      roomSpan.textContent = artwork.room;

      subRow.append(invSpan, roomSpan);
      info.append(titleBtn, artistEl, subRow);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'trail-remove-btn';
      removeBtn.setAttribute('aria-label', `Remove ${artwork.title} from My Trail`);
      removeBtn.title = 'Remove from trail';
      removeBtn.innerHTML = `
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
          <path d="M4 4l8 8M12 4L4 12" stroke-linecap="round" />
        </svg>
      `;
      removeBtn.addEventListener('click', () => onRemove(artwork.uid));

      li.append(stepNum, thumbWrap, info, removeBtn);
      listEl.appendChild(li);
    });
  }

  function open() {
    lastFocused = document.activeElement;
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add('is-open'));
    document.body.classList.add('drawer-open');
    closeBtn.focus();
  }

  function close() {
    if (overlay.hidden) return;
    overlay.classList.remove('is-open');
    overlay.hidden = true;
    document.body.classList.remove('drawer-open');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) close();
  });
  mapBtn.addEventListener('click', () => {
    close();
    if (onOpenMap) onOpenMap();
  });
  sortBtn.addEventListener('click', () => onSortByRoom());
  clearBtn.addEventListener('click', () => onClear());

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !overlay.hidden) {
      close();
    }
  });

  return {
    element: overlay,
    open,
    close,
    render,
    isOpen: () => !overlay.hidden,
  };
}
