import './styles/main.css';
import { searchArtworks } from './api/ngApi.js';
import { createTrailStore, MAX_TRAIL_ITEMS } from './state/trailStore.js';
import { createArtworkCard, createSkeletonCard } from './components/artworkCard.js';
import { createDetailModal } from './components/detailModal.js';
import { createTrailDrawer } from './components/trailDrawer.js';
import { createFloorplanModal } from './components/floorplanModal.js';

const PAGE_SIZE = 24;
const SUGGESTED_QUERIES = ['Titian', 'Van Gogh', 'Rembrandt', 'Caravaggio', 'Turner', 'NG3863'];

const trailStore = createTrailStore();

const state = {
  query: '',
  matchMode: 'curated',
  artworks: [],
  total: 0,
  totalRelation: 'eq',
  isCurated: true,
  loading: false,
  loadingMore: false,
  error: null,
  abortController: null,
};

let toastTimer = null;

function mountApp() {
  const root = document.getElementById('app');
  root.innerHTML = `
    <header class="site-header">
      <div class="header-inner">
        <button type="button" class="brand-btn" aria-label="Reset to National Gallery highlights">
          <span class="brand-eyebrow">Trafalgar Square · Open Collection</span>
          <span class="brand-title">National Gallery Explorer</span>
        </button>

        <div class="header-actions">
          <button type="button" class="map-trigger-btn" aria-label="Open Gallery Floorplan map">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <path d="M2.75 5.25 7.5 3.5l5 2 4.75-1.75v11L12.5 16.5l-5-2-4.75 1.75v-11Z" stroke-linejoin="round" />
              <path d="M7.5 3.5v11M12.5 5.5v11" />
            </svg>
            <span>Floorplan</span>
          </button>

          <button type="button" class="trail-trigger-btn" aria-label="Open My Trail drawer">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <path d="M5.5 3.25h9a.75.75 0 0 1 .75.75v12.75l-5.25-3.4-5.25 3.4V4a.75.75 0 0 1 .75-.75Z" stroke-linejoin="round"/>
            </svg>
            <span>My Trail</span>
            <span class="trail-badge">0 / ${MAX_TRAIL_ITEMS}</span>
          </button>
        </div>
      </div>
    </header>

    <section class="hero-section" aria-label="Search the collection">
      <div class="hero-inner">
        <h1 class="hero-heading">Explore the National Gallery Collection</h1>
        <p class="hero-subtitle">
          Search paintings currently on display by artist, title, or inventory number, inspect IIIF plates, and pin up to ${MAX_TRAIL_ITEMS} works into your personal gallery trail.
        </p>

        <form class="search-form" role="search">
          <svg class="search-icon" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <circle cx="9" cy="9" r="6" />
            <path d="M13.5 13.5L17.5 17.5" stroke-linecap="round" />
          </svg>
          <input
            type="search"
            class="search-input"
            name="q"
            placeholder="Search artist, title, or inventory number (e.g. Titian, Sunflowers, NG3863)…"
            autocomplete="off"
            aria-label="Search on-display artworks by artist, title, or inventory number"
          />
          <button type="button" class="search-clear-btn" aria-label="Clear search" hidden>
            <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M4 4l8 8M12 4L4 12" stroke-linecap="round" />
            </svg>
          </button>
          <button type="submit" class="search-submit-btn">Search</button>
        </form>

        <div class="quick-queries" aria-label="Suggested searches">
          <span class="quick-label">Try:</span>
          ${SUGGESTED_QUERIES.map(
            (term) => `<button type="button" class="quick-chip" data-query="${term}">${term}</button>`
          ).join('')}
        </div>
      </div>
    </section>

    <main class="gallery-main">
      <div class="results-toolbar">
        <div class="results-heading-group">
          <h2 class="results-title">Collection Highlights</h2>
          <p class="results-count" aria-live="polite">Loading artworks…</p>
        </div>

        <span class="display-status-indicator">
          <span class="status-dot" aria-hidden="true"></span>
          <span>On display in the Gallery</span>
        </span>
      </div>

      <section class="gallery-stage" aria-label="Artworks grid"></section>
      <div class="pagination-bar" hidden>
        <button type="button" class="btn-secondary load-more-btn">Load more artworks</button>
      </div>
    </main>

    <footer class="site-footer">
      Collection data &amp; IIIF imagery served live from
      <a href="https://data.ng.ac.uk/" target="_blank" rel="noopener noreferrer">data.ng.ac.uk</a>
      (National Gallery, London · CC0 structured metadata).
    </footer>

    <div class="toast" role="status" aria-live="polite"></div>
  `;

  const brandBtn = root.querySelector('.brand-btn');
  const mapTriggerBtn = root.querySelector('.map-trigger-btn');
  const trailTriggerBtn = root.querySelector('.trail-trigger-btn');
  const trailBadge = root.querySelector('.trail-badge');
  const searchForm = root.querySelector('.search-form');
  const searchInput = root.querySelector('.search-input');
  const clearBtn = root.querySelector('.search-clear-btn');
  const quickChips = root.querySelectorAll('.quick-chip');
  const resultsTitle = root.querySelector('.results-title');
  const resultsCount = root.querySelector('.results-count');
  const galleryStage = root.querySelector('.gallery-stage');
  const paginationBar = root.querySelector('.pagination-bar');
  const loadMoreBtn = root.querySelector('.load-more-btn');
  const toastEl = root.querySelector('.toast');

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 3000);
  }

  function handleTogglePin(artwork) {
    const result = trailStore.toggle(artwork);
    if (result.status === 'added') {
      showToast(`Pinned “${artwork.title}” to My Trail (${trailStore.getItems().length}/${MAX_TRAIL_ITEMS}).`);
    } else if (result.status === 'removed') {
      showToast(`Removed “${artwork.title}” from My Trail.`);
    } else if (result.status === 'not_level_2') {
      showToast('Only paintings on Level 2 can be added to My Trail.');
    } else if (result.status === 'full') {
      showToast(`My Trail holds up to ${MAX_TRAIL_ITEMS} Level 2 artworks. Remove one to pin another.`);
    }
  }

  const detailModal = createDetailModal({
    onTogglePin: handleTogglePin,
    isPinned: (uid) => trailStore.has(uid),
  });

  const floorplanModal = createFloorplanModal({
    onSelectArtwork: (artwork) => detailModal.open(artwork),
    onOptimizeRoute: () => {
      trailStore.sortByRoom();
      showToast('Ordered My Trail in West-to-East walking route.');
    },
    onTogglePin: handleTogglePin,
    onRemovePin: (uid) => {
      trailStore.remove(uid);
      showToast('Removed artwork from My Trail.');
    },
    isPinned: (uid) => trailStore.has(uid),
  });

  const trailDrawer = createTrailDrawer({
    onSelect: (artwork) => detailModal.open(artwork),
    onRemove: (uid) => {
      trailStore.remove(uid);
      showToast('Removed artwork from My Trail.');
    },
    onSortByRoom: () => {
      trailStore.sortByRoom();
      showToast('Ordered My Trail in West-to-East walking route.');
    },
    onClear: () => {
      trailStore.clear();
      showToast('Cleared My Trail.');
    },
    onOpenMap: () => floorplanModal.open(),
  });

  document.body.append(detailModal.element, trailDrawer.element, floorplanModal.element);

  function syncTrailUI(items) {
    trailBadge.textContent = `${items.length} / ${MAX_TRAIL_ITEMS}`;
    trailDrawer.render(items);
    floorplanModal.updateTrail(items);
    detailModal.refreshPinState();

    // Update pin states on rendered gallery cards without re-fetching images
    galleryStage.querySelectorAll('.artwork-card[data-uid]').forEach((card) => {
      const uid = card.dataset.uid;
      const btn = card.querySelector('.card-pin-btn');
      if (!btn || btn.classList.contains('is-ineligible')) return;
      const pinned = trailStore.has(uid);
      btn.classList.toggle('is-pinned', pinned);
      btn.setAttribute('aria-pressed', String(pinned));
      btn.title = pinned ? 'Remove from My Trail' : 'Pin to My Trail';
      const svg = btn.querySelector('svg');
      const label = btn.querySelector('span');
      if (svg) svg.setAttribute('fill', pinned ? 'currentColor' : 'none');
      if (label) label.textContent = pinned ? 'Pinned' : 'Pin';
    });
  }

  trailStore.subscribe(syncTrailUI);
  syncTrailUI(trailStore.getItems());

  function renderGallery() {
    clearBtn.hidden = !searchInput.value.trim();

    if (state.loading) {
      resultsTitle.textContent = state.query
        ? `Searching “${state.query}”`
        : 'Collection Highlights';
      resultsCount.textContent = 'Querying National Gallery public index…';
      paginationBar.hidden = true;

      const grid = document.createElement('div');
      grid.className = 'gallery-grid';
      for (let i = 0; i < 8; i += 1) {
        grid.appendChild(createSkeletonCard());
      }
      galleryStage.innerHTML = '';
      galleryStage.appendChild(grid);
      return;
    }

    if (state.error) {
      resultsTitle.textContent = 'Unable to load artworks';
      resultsCount.textContent = 'Connection error';
      paginationBar.hidden = true;
      galleryStage.innerHTML = `
        <div class="status-banner" role="alert">
          <h3>Could not reach the National Gallery API</h3>
          <p>${state.error}</p>
          <button type="button" class="btn-primary retry-btn">Try again</button>
        </div>
      `;
      galleryStage.querySelector('.retry-btn').addEventListener('click', () => runSearch());
      return;
    }

    if (state.artworks.length === 0) {
      resultsTitle.textContent = state.query ? `No on-display results for “${state.query}”` : 'No artworks found';
      resultsCount.textContent = '0 artworks currently on display matched';
      paginationBar.hidden = true;
      galleryStage.innerHTML = `
        <div class="status-banner">
          <h3>No on-display artworks matched</h3>
          <p>Only paintings currently on view at the National Gallery are shown. Try an artist name (“Titian”, “Van Gogh”, “Rembrandt”), a title (“Sunflowers”), or an on-display inventory number (“NG3863”).</p>
          <button type="button" class="btn-primary reset-btn">Show Collection Highlights</button>
        </div>
      `;
      galleryStage.querySelector('.reset-btn').addEventListener('click', resetToHighlights);
      return;
    }

    const suffix = state.totalRelation === 'gte' ? '+' : '';
    const plural = state.total === 1 ? 'painting' : 'paintings';

    if (state.isCurated) {
      resultsTitle.textContent = 'Collection Highlights';
      resultsCount.textContent = `Showing ${state.artworks.length} iconic works currently on display`;
    } else if (state.matchMode === 'artist') {
      resultsTitle.textContent = `Paintings by “${state.query}”`;
      resultsCount.textContent = `Showing ${state.artworks.length} of ${state.total.toLocaleString()}${suffix} on-display ${plural} by this artist`;
    } else {
      resultsTitle.textContent = `Results for “${state.query}”`;
      resultsCount.textContent = `Showing ${state.artworks.length} of ${state.total.toLocaleString()}${suffix} on-display ${plural}`;
    }

    const grid = document.createElement('div');
    grid.className = 'gallery-grid';

    state.artworks.forEach((artwork) => {
      const card = createArtworkCard(artwork, {
        isPinned: trailStore.has(artwork.uid),
        onSelect: (selected) => detailModal.open(selected),
        onTogglePin: handleTogglePin,
      });
      grid.appendChild(card);
    });

    galleryStage.innerHTML = '';
    galleryStage.appendChild(grid);

    const hasMore = !state.isCurated && state.artworks.length < state.total;
    paginationBar.hidden = !hasMore;
    loadMoreBtn.disabled = state.loadingMore;
    loadMoreBtn.textContent = state.loadingMore ? 'Loading more…' : 'Load more artworks';
  }

  async function runSearch({ append = false } = {}) {
    if (state.abortController) {
      state.abortController.abort();
    }
    const controller = new AbortController();
    state.abortController = controller;

    if (append) {
      state.loadingMore = true;
      loadMoreBtn.disabled = true;
      loadMoreBtn.textContent = 'Loading more…';
    } else {
      state.loading = true;
      state.error = null;
      renderGallery();
    }

    try {
      const from = append ? state.artworks.length : 0;
      const response = await searchArtworks({
        query: state.query,
        from,
        size: PAGE_SIZE,
        matchMode: append ? state.matchMode : null,
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;

      state.artworks = append
        ? [...state.artworks, ...response.artworks]
        : response.artworks;
      state.total = response.total;
      state.totalRelation = response.totalRelation;
      state.isCurated = response.isCurated;
      state.matchMode = response.matchMode;
      state.error = null;
    } catch (err) {
      if (err?.name === 'AbortError') return;
      state.error = err?.message || 'An unexpected error occurred while fetching artworks.';
    } finally {
      if (!controller.signal.aborted) {
        state.loading = false;
        state.loadingMore = false;
        renderGallery();
      }
    }
  }

  function resetToHighlights() {
    state.query = '';
    searchInput.value = '';
    runSearch();
  }

  // Event bindings
  brandBtn.addEventListener('click', resetToHighlights);
  mapTriggerBtn.addEventListener('click', () => floorplanModal.open());
  trailTriggerBtn.addEventListener('click', () => trailDrawer.open());

  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    state.query = searchInput.value.trim();
    runSearch();
  });

  searchInput.addEventListener('input', () => {
    clearBtn.hidden = !searchInput.value.trim();
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    state.query = '';
    clearBtn.hidden = true;
    searchInput.focus();
    runSearch();
  });

  quickChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const term = chip.dataset.query || '';
      searchInput.value = term;
      state.query = term;
      runSearch();
    });
  });

  loadMoreBtn.addEventListener('click', () => {
    if (!state.loadingMore) {
      runSearch({ append: true });
    }
  });

  // Initial load
  runSearch();
}

mountApp();
