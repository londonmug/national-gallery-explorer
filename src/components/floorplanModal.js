import {
  FLOORPLAN_IMAGE_URL,
  LEVEL2_ROOMS,
  MAP_VIEWBOX,
  WINGS,
  findRoomOnFloorplan,
  getRoomCenter,
} from '../data/floorplanData.js';
import { getArtworksByRoom } from '../api/ngApi.js';
import { MAX_TRAIL_ITEMS } from '../state/trailStore.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

/**
 * Interactive National Gallery Level 2 Floorplan Modal:
 * - Renders the official National Gallery Level 2 floorplan image (/floorplan-level2.jpg)
 * - Plots pinned Level 2 "My Trail" paintings directly onto their rooms with a walking route
 * - Clicking any room loads and displays all paintings currently hanging in that room
 */
export function createFloorplanModal({
  onSelectArtwork,
  onOptimizeRoute,
  onTogglePin,
  onRemovePin,
  isPinned,
}) {
  const backdrop = document.createElement('div');
  backdrop.className = 'floorplan-backdrop';
  backdrop.hidden = true;
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-labelledby', 'floorplan-modal-title');

  backdrop.innerHTML = `
    <div class="floorplan-shell">
      <header class="floorplan-header">
        <div class="floorplan-title-group">
          <p class="floorplan-eyebrow">National Gallery · Level 2 Floorplan</p>
          <h2 id="floorplan-modal-title" class="floorplan-title">Level 2 Gallery Map &amp; My Trail</h2>
        </div>

        <div class="floorplan-controls">
          <button type="button" class="btn-secondary floorplan-optimize-btn" title="Sort your Level 2 trail in West-to-East walking order">
            Optimize Route
          </button>

          <button type="button" class="floorplan-close-btn" aria-label="Close Level 2 Floorplan">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" />
            </svg>
          </button>
        </div>
      </header>

      <div class="floorplan-body">
        <div class="floorplan-map-column">
          <div class="floorplan-canvas-wrap">
            <div class="floorplan-stage">
              <img
                src="${FLOORPLAN_IMAGE_URL}"
                alt="National Gallery Level 2 Floorplan"
                class="floorplan-base-img"
                draggable="false"
              />
              <svg
                class="floorplan-svg"
                viewBox="0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}"
                preserveAspectRatio="xMidYMid meet"
                role="group"
                aria-label="Interactive Level 2 room hotspots and walking route"
              ></svg>
              <div class="floorplan-pins-layer" aria-label="Pinned artworks on Level 2 floorplan"></div>
            </div>
          </div>

          <div class="floorplan-legend-bar">
            <div class="wing-legend"></div>
            <div class="room-inspector-pill" aria-live="polite">
              Click any room to see all paintings inside it
            </div>
          </div>
        </div>

        <aside class="floorplan-sidebar" aria-label="Trail and room explorer">
          <div class="sidebar-tabs" role="tablist">
            <button type="button" class="sidebar-tab is-active" role="tab" data-tab="trail" aria-selected="true">
              My Trail <span class="sidebar-tab-badge trail-tab-count">0/${MAX_TRAIL_ITEMS}</span>
            </button>
            <button type="button" class="sidebar-tab" role="tab" data-tab="room" aria-selected="false">
              Room Paintings <span class="sidebar-tab-badge room-tab-label">—</span>
            </button>
          </div>

          <div class="sidebar-panel" data-panel="trail">
            <div class="floorplan-active-card" hidden></div>
            <ol class="floorplan-stops-list"></ol>
            <div class="floorplan-empty-state" hidden>
              <svg viewBox="0 0 40 40" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">
                <path d="M20 5.5c-5.8 0-10.5 4.7-10.5 10.5 0 7.6 10.5 18.5 10.5 18.5S30.5 23.6 30.5 16c0-5.8-4.7-10.5-10.5-10.5Z" />
                <circle cx="20" cy="16" r="3.5" />
              </svg>
              <h4>No Level 2 paintings pinned</h4>
              <p>Pin up to ${MAX_TRAIL_ITEMS} paintings on Level 2 — or click any room on the floorplan to browse and pin works directly.</p>
            </div>
          </div>

          <div class="sidebar-panel" data-panel="room" hidden>
            <div class="room-explorer-header" hidden>
              <div>
                <h3 class="room-explorer-title"></h3>
                <p class="room-explorer-subtitle"></p>
              </div>
            </div>
            <div class="room-explorer-content">
              <div class="room-explorer-placeholder">
                <p>Click any room on the Level 2 floorplan to list all paintings currently hanging there.</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `;

  const closeBtn = backdrop.querySelector('.floorplan-close-btn');
  const optimizeBtn = backdrop.querySelector('.floorplan-optimize-btn');
  const svg = backdrop.querySelector('.floorplan-svg');
  const pinsLayer = backdrop.querySelector('.floorplan-pins-layer');
  const wingLegend = backdrop.querySelector('.wing-legend');
  const roomInspector = backdrop.querySelector('.room-inspector-pill');

  const sidebarTabs = backdrop.querySelectorAll('.sidebar-tab');
  const trailTabCount = backdrop.querySelector('.trail-tab-count');
  const roomTabLabel = backdrop.querySelector('.room-tab-label');
  const trailPanel = backdrop.querySelector('[data-panel="trail"]');
  const roomPanel = backdrop.querySelector('[data-panel="room"]');

  const activeCardEl = backdrop.querySelector('.floorplan-active-card');
  const stopsListEl = backdrop.querySelector('.floorplan-stops-list');
  const emptyStateEl = backdrop.querySelector('.floorplan-empty-state');

  const roomHeaderEl = backdrop.querySelector('.room-explorer-header');
  const roomTitleEl = backdrop.querySelector('.room-explorer-title');
  const roomSubtitleEl = backdrop.querySelector('.room-explorer-subtitle');
  const roomContentEl = backdrop.querySelector('.room-explorer-content');

  let trailItems = [];
  let activeTab = 'trail';
  let selectedUid = null;
  let selectedRoomId = null;
  let roomLoading = false;
  let roomError = null;
  let roomArtworks = [];
  let roomAbortController = null;
  const roomCache = new Map();
  let lastFocused = null;

  function resolveStops() {
    return trailItems
      .map((artwork, index) => {
        const room = findRoomOnFloorplan(artwork.room);
        return {
          step: index + 1,
          artwork,
          room,
        };
      })
      .filter((stop) => Boolean(stop.room));
  }

  function renderLegend() {
    const keys = ['sainsbury', 'west', 'north', 'central', 'east'];
    wingLegend.innerHTML = keys
      .map((key) => {
        const w = WINGS[key];
        return `
          <span class="legend-chip">
            <span class="legend-swatch" style="background:${w.color};border-color:${w.color}"></span>
            <span class="legend-name">${w.name}</span>
          </span>
        `;
      })
      .join('');
  }

  async function inspectRoom(room) {
    if (!room) return;
    selectedRoomId = room.id;
    activeTab = 'room';

    const wing = WINGS[room.wing];
    roomInspector.textContent = `${room.id}${wing ? ` · ${wing.name} (${wing.era})` : ''}`;

    if (roomAbortController) {
      roomAbortController.abort();
    }

    if (roomCache.has(room.id)) {
      roomLoading = false;
      roomError = null;
      roomArtworks = roomCache.get(room.id);
      renderAll();
      return;
    }

    roomLoading = true;
    roomError = null;
    roomArtworks = [];
    renderAll();

    const controller = new AbortController();
    roomAbortController = controller;

    try {
      const result = await getArtworksByRoom(room.id, { signal: controller.signal });
      if (controller.signal.aborted) return;
      roomCache.set(room.id, result.artworks);
      roomArtworks = result.artworks;
      roomError = null;
    } catch (err) {
      if (err?.name === 'AbortError') return;
      roomError = err?.message || 'Could not load paintings for this room.';
    } finally {
      if (!controller.signal.aborted) {
        roomLoading = false;
        renderAll();
      }
    }
  }

  function renderOverlaySvg(stops) {
    svg.innerHTML = '';

    // Arrowhead marker for the walking path
    const defs = svgEl('defs');
    const marker = svgEl('marker', {
      id: 'level2-route-arrow',
      viewBox: '0 0 10 10',
      refX: '7',
      refY: '5',
      markerWidth: '6.5',
      markerHeight: '6.5',
      orient: 'auto-start-reverse',
    });
    marker.appendChild(svgEl('path', { d: 'M 0 1 L 9 5 L 0 9 z', fill: '#181614' }));
    defs.appendChild(marker);
    svg.appendChild(defs);

    const pinnedRoomIds = new Set(stops.map((s) => s.room.id));

    // Transparent clickable hotspots over every Level 2 room on the official map
    LEVEL2_ROOMS.forEach((room) => {
      const wing = WINGS[room.wing];
      const hasPin = pinnedRoomIds.has(room.id);
      const isSelected = selectedRoomId === room.id;

      const group = svgEl('g', {
        class: `map-hotspot${hasPin ? ' has-pin' : ''}${isSelected ? ' is-selected' : ''}`,
        'data-room-id': room.id,
        tabindex: '0',
        role: 'button',
        'aria-label': `Inspect paintings in ${room.id}${wing ? `, ${wing.name}` : ''}`,
      });

      const titleTag = svgEl('title');
      titleTag.textContent = `${room.id} — Click to see all paintings in this room`;
      group.appendChild(titleTag);

      const rect = svgEl('rect', {
        x: room.x,
        y: room.y,
        width: room.w,
        height: room.h,
        rx: 4,
      });
      group.appendChild(rect);

      group.addEventListener('click', () => inspectRoom(room));
      group.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          inspectRoom(room);
        }
      });

      svg.appendChild(group);
    });

    // Dashed walking-route line connecting pinned Level 2 rooms in trail order
    const orderedPoints = [];
    for (const stop of stops) {
      const center = getRoomCenter(stop.room);
      const prev = orderedPoints[orderedPoints.length - 1];
      if (!prev || prev.roomId !== stop.room.id) {
        orderedPoints.push({ ...center, roomId: stop.room.id });
      }
    }

    if (orderedPoints.length >= 2) {
      const routeGroup = svgEl('g', { class: 'map-route-layer', 'pointer-events': 'none' });

      for (let i = 0; i < orderedPoints.length - 1; i += 1) {
        const a = orderedPoints[i];
        const b = orderedPoints[i + 1];
        const mx = (a.cx + b.cx) / 2;
        const my = (a.cy + b.cy) / 2 - 22;
        const pathD = `M ${a.cx} ${a.cy} Q ${mx} ${my} ${b.cx} ${b.cy}`;

        routeGroup.appendChild(
          svgEl('path', {
            d: pathD,
            fill: 'none',
            stroke: 'rgba(255, 255, 255, 0.92)',
            'stroke-width': 9,
            'stroke-linecap': 'round',
          })
        );

        routeGroup.appendChild(
          svgEl('path', {
            d: pathD,
            fill: 'none',
            stroke: '#181614',
            'stroke-width': 4,
            'stroke-dasharray': '11 7',
            'stroke-linecap': 'round',
            'marker-end': 'url(#level2-route-arrow)',
          })
        );
      }

      svg.appendChild(routeGroup);
    }
  }

  function renderPicturePins(stops) {
    pinsLayer.innerHTML = '';

    const byRoom = new Map();
    for (const stop of stops) {
      const list = byRoom.get(stop.room.id) || [];
      list.push(stop);
      byRoom.set(stop.room.id, list);
    }

    for (const [, roomStops] of byRoom.entries()) {
      const count = roomStops.length;
      roomStops.forEach((stop, localIdx) => {
        const { cx, cy } = getRoomCenter(stop.room);
        const isTallRoom = stop.room.h > stop.room.w * 1.15;
        const offset = count > 1 ? localIdx - (count - 1) / 2 : 0;
        const spreadX = isTallRoom ? 0 : offset * 62;
        const spreadY = isTallRoom ? offset * 64 : 0;
        const leftPct = ((cx + spreadX) / MAP_VIEWBOX.width) * 100;
        const topPct = ((cy + spreadY) / MAP_VIEWBOX.height) * 100;

        const isSelected = selectedUid === stop.artwork.uid;
        const pinBtn = document.createElement('button');
        pinBtn.type = 'button';
        pinBtn.className = `map-picture-pin${isSelected ? ' is-selected' : ''}`;
        pinBtn.style.left = `${Math.max(4, Math.min(96, leftPct))}%`;
        pinBtn.style.top = `${Math.max(6, Math.min(94, topPct))}%`;
        pinBtn.setAttribute(
          'aria-label',
          `Stop ${stop.step}: ${stop.artwork.title} in ${stop.artwork.room}`
        );
        pinBtn.title = `Stop ${stop.step}: ${stop.artwork.title} (${stop.artwork.room})`;

        const frame = document.createElement('span');
        frame.className = 'pin-frame';

        if (stop.artwork.thumbnailUrl) {
          const img = document.createElement('img');
          img.src = stop.artwork.thumbnailUrl;
          img.alt = stop.artwork.title;
          img.loading = 'lazy';
          img.addEventListener('error', () => {
            img.remove();
            frame.classList.add('is-fallback');
            frame.textContent = stop.artwork.inventoryNumber;
          });
          frame.appendChild(img);
        } else {
          frame.classList.add('is-fallback');
          frame.textContent = stop.artwork.inventoryNumber;
        }

        const badge = document.createElement('span');
        badge.className = 'pin-step-badge';
        badge.textContent = String(stop.step);

        const caption = document.createElement('span');
        caption.className = 'pin-room-tag';
        caption.textContent = stop.room.short;

        pinBtn.append(frame, badge, caption);
        pinBtn.addEventListener('click', (event) => {
          event.stopPropagation();
          selectedUid = stop.artwork.uid;
          selectedRoomId = stop.room.id;
          activeTab = 'trail';
          const wing = WINGS[stop.room.wing];
          roomInspector.textContent = `Stop ${stop.step}: ${stop.artwork.title} · ${stop.room.id}${wing ? ` (${wing.name})` : ''}`;
          renderAll();
        });

        pinsLayer.appendChild(pinBtn);
      });
    }
  }

  function renderTrailTab(stops) {
    const hasStops = stops.length > 0;
    emptyStateEl.hidden = hasStops;
    stopsListEl.hidden = !hasStops;
    optimizeBtn.disabled = stops.length < 2;

    if (!hasStops) {
      activeCardEl.hidden = true;
      stopsListEl.innerHTML = '';
      return;
    }

    const activeStop = stops.find((s) => s.artwork.uid === selectedUid) || stops[0];
    selectedUid = activeStop.artwork.uid;
    const wing = WINGS[activeStop.room.wing];
    const activeIndex = stops.indexOf(activeStop);
    const hasPrev = activeIndex > 0;
    const hasNext = activeIndex < stops.length - 1;

    activeCardEl.hidden = false;
    activeCardEl.innerHTML = `
      <div class="active-stop-top">
        <span class="active-stop-pill">Stop ${activeStop.step} of ${stops.length}</span>
        <span class="room-pill is-on-display">${activeStop.artwork.room}</span>
      </div>
      <div class="active-stop-content">
        <div class="active-stop-thumb"></div>
        <div class="active-stop-meta">
          <h4 class="active-stop-title"></h4>
          <p class="active-stop-artist"></p>
          <p class="active-stop-wing"></p>
        </div>
      </div>
      <div class="active-stop-actions">
        <div class="active-primary-row">
          <button type="button" class="btn-primary active-inspect-btn">View Painting</button>
          <button type="button" class="btn-secondary active-room-btn">See All in Room</button>
        </div>
        <div class="active-step-nav">
          <button type="button" class="btn-secondary step-prev-btn" ${hasPrev ? '' : 'disabled'}>← Prev</button>
          <button type="button" class="btn-secondary step-next-btn" ${hasNext ? '' : 'disabled'}>Next →</button>
        </div>
      </div>
    `;

    const thumbBox = activeCardEl.querySelector('.active-stop-thumb');
    if (activeStop.artwork.thumbnailUrl) {
      const img = document.createElement('img');
      img.src = activeStop.artwork.thumbnailUrl;
      img.alt = activeStop.artwork.title;
      thumbBox.appendChild(img);
    } else {
      thumbBox.textContent = activeStop.artwork.inventoryNumber;
    }

    activeCardEl.querySelector('.active-stop-title').textContent = activeStop.artwork.title;
    activeCardEl.querySelector('.active-stop-artist').textContent = `${activeStop.artwork.artist} · ${activeStop.artwork.dateCreated}`;
    activeCardEl.querySelector('.active-stop-wing').textContent = wing
      ? `${wing.name} · Level 2`
      : 'Level 2';

    activeCardEl.querySelector('.active-inspect-btn').addEventListener('click', () => {
      close();
      onSelectArtwork(activeStop.artwork);
    });

    activeCardEl.querySelector('.active-room-btn').addEventListener('click', () => {
      inspectRoom(activeStop.room);
    });

    activeCardEl.querySelector('.step-prev-btn').addEventListener('click', () => {
      if (!hasPrev) return;
      focusStop(stops[activeIndex - 1]);
    });

    activeCardEl.querySelector('.step-next-btn').addEventListener('click', () => {
      if (!hasNext) return;
      focusStop(stops[activeIndex + 1]);
    });

    stopsListEl.innerHTML = '';
    stops.forEach((stop) => {
      const li = document.createElement('li');
      li.className = `floorplan-stop-row${stop.artwork.uid === selectedUid ? ' is-selected' : ''}`;

      const rowBtn = document.createElement('button');
      rowBtn.type = 'button';
      rowBtn.className = 'stop-row-btn';
      rowBtn.addEventListener('click', () => focusStop(stop));

      const num = document.createElement('span');
      num.className = 'stop-row-num';
      num.textContent = String(stop.step);

      const miniThumb = document.createElement('span');
      miniThumb.className = 'stop-row-thumb';
      if (stop.artwork.thumbnailUrl) {
        const img = document.createElement('img');
        img.src = stop.artwork.thumbnailUrl;
        img.alt = stop.artwork.title;
        miniThumb.appendChild(img);
      } else {
        miniThumb.textContent = stop.artwork.inventoryNumber;
      }

      const textCol = document.createElement('span');
      textCol.className = 'stop-row-text';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'stop-row-title';
      titleSpan.textContent = stop.artwork.title;

      const subSpan = document.createElement('span');
      subSpan.className = 'stop-row-sub';
      subSpan.textContent = `${stop.artwork.room} · ${stop.artwork.artist}`;

      textCol.append(titleSpan, subSpan);
      rowBtn.append(num, miniThumb, textCol);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'trail-remove-btn';
      removeBtn.setAttribute('aria-label', `Remove ${stop.artwork.title} from My Trail`);
      removeBtn.title = 'Remove from trail';
      removeBtn.innerHTML = `
        <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
          <path d="M4 4l8 8M12 4L4 12" stroke-linecap="round" />
        </svg>
      `;
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        onRemovePin(stop.artwork.uid);
      });

      li.append(rowBtn, removeBtn);
      stopsListEl.appendChild(li);
    });
  }

  function renderRoomTab() {
    const room = selectedRoomId ? findRoomOnFloorplan(selectedRoomId) : null;
    roomTabLabel.textContent = room ? room.short : '—';

    if (!room) {
      roomHeaderEl.hidden = true;
      roomContentEl.innerHTML = `
        <div class="room-explorer-placeholder">
          <p>Click any room on the Level 2 floorplan to see all paintings currently on display there.</p>
        </div>
      `;
      return;
    }

    const wing = WINGS[room.wing];
    roomHeaderEl.hidden = false;
    roomTitleEl.textContent = room.id;

    if (roomLoading) {
      roomSubtitleEl.textContent = wing ? `${wing.name} · Loading paintings…` : 'Loading paintings…';
      roomContentEl.innerHTML = `
        <div class="room-explorer-loading">Loading paintings in ${room.id}…</div>
      `;
      return;
    }

    if (roomError) {
      roomSubtitleEl.textContent = wing ? wing.name : 'Level 2';
      roomContentEl.innerHTML = `
        <div class="room-explorer-placeholder">
          <p>${roomError}</p>
        </div>
      `;
      return;
    }

    const countLabel = `${roomArtworks.length} ${roomArtworks.length === 1 ? 'painting' : 'paintings'}`;
    roomSubtitleEl.textContent = wing ? `${wing.name} · ${countLabel}` : countLabel;

    if (roomArtworks.length === 0) {
      roomContentEl.innerHTML = `
        <div class="room-explorer-placeholder">
          <p>No permanent collection paintings are currently listed in ${room.id} (it may be a special exhibition or temporary display space).</p>
        </div>
      `;
      return;
    }

    const list = document.createElement('ul');
    list.className = 'room-paintings-list';

    roomArtworks.forEach((artwork) => {
      const pinned = isPinned(artwork.uid);
      const li = document.createElement('li');
      li.className = `room-painting-item${pinned ? ' is-pinned' : ''}`;

      const thumbBtn = document.createElement('button');
      thumbBtn.type = 'button';
      thumbBtn.className = 'room-painting-thumb';
      thumbBtn.setAttribute('aria-label', `Inspect ${artwork.title}`);
      thumbBtn.addEventListener('click', () => {
        close();
        onSelectArtwork(artwork);
      });

      if (artwork.thumbnailUrl) {
        const img = document.createElement('img');
        img.src = artwork.thumbnailUrl;
        img.alt = artwork.title;
        img.loading = 'lazy';
        img.addEventListener('error', () => {
          img.remove();
          thumbBtn.classList.add('is-fallback');
          thumbBtn.textContent = artwork.inventoryNumber;
        });
        thumbBtn.appendChild(img);
      } else {
        thumbBtn.classList.add('is-fallback');
        thumbBtn.textContent = artwork.inventoryNumber;
      }

      const info = document.createElement('div');
      info.className = 'room-painting-info';

      const titleBtn = document.createElement('button');
      titleBtn.type = 'button';
      titleBtn.className = 'room-painting-title';
      titleBtn.textContent = artwork.title;
      titleBtn.addEventListener('click', () => {
        close();
        onSelectArtwork(artwork);
      });

      const artistP = document.createElement('p');
      artistP.className = 'room-painting-artist';
      artistP.textContent = `${artwork.artist} · ${artwork.dateCreated}`;

      const bottomRow = document.createElement('div');
      bottomRow.className = 'room-painting-actions';

      const invSpan = document.createElement('span');
      invSpan.className = 'room-painting-inv';
      invSpan.textContent = artwork.inventoryNumber;

      const pinBtn = document.createElement('button');
      pinBtn.type = 'button';
      pinBtn.className = `room-pin-btn${pinned ? ' is-pinned' : ''}`;
      pinBtn.setAttribute('aria-pressed', String(pinned));
      pinBtn.textContent = pinned ? 'Pinned ✓' : '+ Pin to Trail';
      pinBtn.addEventListener('click', () => {
        onTogglePin(artwork);
      });

      bottomRow.append(invSpan, pinBtn);
      info.append(titleBtn, artistP, bottomRow);
      li.append(thumbBtn, info);
      list.appendChild(li);
    });

    roomContentEl.innerHTML = '';
    roomContentEl.appendChild(list);
  }

  function focusStop(stop) {
    selectedUid = stop.artwork.uid;
    selectedRoomId = stop.room.id;
    activeTab = 'trail';
    const wing = WINGS[stop.room.wing];
    roomInspector.textContent = `Stop ${stop.step}: ${stop.artwork.title} · ${stop.room.id}${wing ? ` (${wing.name})` : ''}`;
    renderAll();
  }

  function renderAll() {
    const stops = resolveStops();
    trailTabCount.textContent = `${stops.length}/${MAX_TRAIL_ITEMS}`;

    sidebarTabs.forEach((tab) => {
      const current = tab.dataset.tab === activeTab;
      tab.classList.toggle('is-active', current);
      tab.setAttribute('aria-selected', String(current));
    });

    trailPanel.hidden = activeTab !== 'trail';
    roomPanel.hidden = activeTab !== 'room';

    renderLegend();
    renderOverlaySvg(stops);
    renderPicturePins(stops);
    renderTrailTab(stops);
    renderRoomTab();
  }

  function updateTrail(items) {
    trailItems = Array.isArray(items) ? items : [];
    if (!backdrop.hidden) {
      renderAll();
    }
  }

  function open(focusUid = null) {
    lastFocused = document.activeElement;
    const stops = resolveStops();

    if (focusUid) {
      const target = stops.find((s) => s.artwork.uid === focusUid);
      if (target) {
        selectedUid = target.artwork.uid;
        selectedRoomId = target.room.id;
        activeTab = 'trail';
      }
    } else if (stops.length > 0) {
      selectedUid = stops[0].artwork.uid;
      selectedRoomId = stops[0].room.id;
      activeTab = 'trail';
    } else {
      selectedUid = null;
      activeTab = 'trail';
    }

    renderAll();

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
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  sidebarTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeTab = tab.dataset.tab || 'trail';
      if (activeTab === 'room' && selectedRoomId && !roomCache.has(selectedRoomId) && !roomLoading) {
        const room = findRoomOnFloorplan(selectedRoomId);
        if (room) {
          inspectRoom(room);
          return;
        }
      }
      renderAll();
    });
  });

  optimizeBtn.addEventListener('click', () => onOptimizeRoute());
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) close();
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
    updateTrail,
    isOpen: () => !backdrop.hidden,
  };
}
