import {
  FLOORPLAN_ROOMS,
  MAP_VIEWBOX,
  WINGS,
  findRoomOnFloorplan,
  getRoomCenter,
} from '../data/floorplanData.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

/**
 * Interactive National Gallery Floorplan Modal plotting "My Trail" artworks
 * directly onto their physical rooms with walking-route paths and floor switching.
 */
export function createFloorplanModal({ onSelectArtwork, onOptimizeRoute, onRemovePin }) {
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
          <p class="floorplan-eyebrow">Trafalgar Square · Interactive Walking Guide</p>
          <h2 id="floorplan-modal-title" class="floorplan-title">Gallery Floorplan &amp; My Trail</h2>
        </div>

        <div class="floorplan-controls">
          <div class="floor-tabs" role="tablist" aria-label="Gallery floors">
            <button type="button" class="floor-tab is-active" role="tab" data-floor="main" aria-selected="true">
              <span>Main Floor (Level 2)</span>
              <span class="floor-tab-count" data-count-floor="main">0</span>
            </button>
            <button type="button" class="floor-tab" role="tab" data-floor="ground" aria-selected="false">
              <span>Ground Floor (Level 0)</span>
              <span class="floor-tab-count" data-count-floor="ground">0</span>
            </button>
          </div>

          <button type="button" class="btn-secondary floorplan-optimize-btn" title="Sort your trail in West-to-East walking order">
            Optimize Route
          </button>

          <button type="button" class="floorplan-close-btn" aria-label="Close Gallery Floorplan">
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
              <svg
                class="floorplan-svg"
                viewBox="0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}"
                preserveAspectRatio="xMidYMid meet"
                role="img"
                aria-label="National Gallery room floorplan"
              ></svg>
              <div class="floorplan-pins-layer" aria-label="Pinned artworks on map"></div>
            </div>
          </div>

          <div class="floorplan-legend-bar">
            <div class="wing-legend"></div>
            <div class="room-inspector-pill" aria-live="polite">
              Click any room or pinned painting to inspect
            </div>
          </div>
        </div>

        <aside class="floorplan-sidebar" aria-label="Trail stops">
          <div class="sidebar-head">
            <h3 class="sidebar-title">Trail Stops</h3>
            <span class="sidebar-subtitle"></span>
          </div>

          <div class="floorplan-active-card" hidden></div>
          <ol class="floorplan-stops-list"></ol>

          <div class="floorplan-empty-state" hidden>
            <svg viewBox="0 0 40 40" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">
              <path d="M20 5.5c-5.8 0-10.5 4.7-10.5 10.5 0 7.6 10.5 18.5 10.5 18.5S30.5 23.6 30.5 16c0-5.8-4.7-10.5-10.5-10.5Z" />
              <circle cx="20" cy="16" r="3.5" />
            </svg>
            <h4>No paintings pinned yet</h4>
            <p>Pin up to 5 paintings from the collection to plot their rooms and walking route on the floorplan.</p>
          </div>
        </aside>
      </div>
    </div>
  `;

  const closeBtn = backdrop.querySelector('.floorplan-close-btn');
  const optimizeBtn = backdrop.querySelector('.floorplan-optimize-btn');
  const floorTabs = backdrop.querySelectorAll('.floor-tab');
  const mainCountEl = backdrop.querySelector('[data-count-floor="main"]');
  const groundCountEl = backdrop.querySelector('[data-count-floor="ground"]');
  const svg = backdrop.querySelector('.floorplan-svg');
  const pinsLayer = backdrop.querySelector('.floorplan-pins-layer');
  const wingLegend = backdrop.querySelector('.wing-legend');
  const roomInspector = backdrop.querySelector('.room-inspector-pill');
  const sidebarSubtitle = backdrop.querySelector('.sidebar-subtitle');
  const activeCardEl = backdrop.querySelector('.floorplan-active-card');
  const stopsListEl = backdrop.querySelector('.floorplan-stops-list');
  const emptyStateEl = backdrop.querySelector('.floorplan-empty-state');

  let trailItems = [];
  let activeFloor = 'main';
  let selectedUid = null;
  let selectedRoomId = null;
  let lastFocused = null;

  function resolveStops() {
    return trailItems.map((artwork, index) => {
      const room = findRoomOnFloorplan(artwork.room);
      return {
        step: index + 1,
        artwork,
        room,
        floor: room ? room.floor : 'main',
      };
    });
  }

  function renderLegend() {
    if (activeFloor === 'ground') {
      wingLegend.innerHTML = `
        <span class="legend-chip">
          <span class="legend-swatch" style="background:${WINGS.sainsbury.fill};border-color:${WINGS.sainsbury.stroke}"></span>
          <span class="legend-name">Sainsbury Wing</span>
          <span class="legend-era">Lower Exhibition Space</span>
        </span>
        <span class="legend-chip">
          <span class="legend-swatch" style="background:${WINGS.ground.fill};border-color:${WINGS.ground.stroke}"></span>
          <span class="legend-name">Ground Level (Level 0)</span>
          <span class="legend-era">Galleries C–G, Annenberg Court &amp; Entrances</span>
        </span>
      `;
      return;
    }

    const wingKeys = ['sainsbury', 'west', 'central', 'east'];
    wingLegend.innerHTML = wingKeys
      .map((key) => {
        const w = WINGS[key];
        return `
          <span class="legend-chip">
            <span class="legend-swatch" style="background:${w.fill};border-color:${w.stroke}"></span>
            <span class="legend-name">${w.name}</span>
            <span class="legend-era">${w.era}</span>
          </span>
        `;
      })
      .join('');
  }

  function renderFloorplanSvg(stops) {
    svg.innerHTML = '';

    // Defs for arrow markers and soft architectural shadows
    const defs = svgEl('defs');
    const marker = svgEl('marker', {
      id: 'route-arrow',
      viewBox: '0 0 10 10',
      refX: '7',
      refY: '5',
      markerWidth: '6',
      markerHeight: '6',
      orient: 'auto-start-reverse',
    });
    marker.appendChild(
      svgEl('path', { d: 'M 0 1.5 L 8.5 5 L 0 8.5 z', fill: '#9a7740' })
    );
    defs.appendChild(marker);
    svg.appendChild(defs);

    // Subtle paper background & architectural framing
    svg.appendChild(
      svgEl('rect', {
        x: 0,
        y: 0,
        width: MAP_VIEWBOX.width,
        height: MAP_VIEWBOX.height,
        fill: '#f7f3ea',
      })
    );

    if (activeFloor === 'main') {
      // Architectural wing silhouettes
      svg.appendChild(
        svgEl('rect', {
          x: 22,
          y: 58,
          width: 238,
          height: 352,
          rx: 8,
          fill: '#f2eadc',
          stroke: '#d6cbb8',
          'stroke-width': 1.5,
        })
      );

      // Iconic Sainsbury Wing Bridge connecting Room 51 -> Room 2
      svg.appendChild(
        svgEl('rect', {
          x: 256,
          y: 332,
          width: 32,
          height: 36,
          fill: '#eae1d0',
          stroke: '#c6b89e',
          'stroke-width': 1.5,
        })
      );
      const bridgeText = svgEl('text', {
        x: 272,
        y: 354,
        'text-anchor': 'middle',
        class: 'map-micro-label',
      });
      bridgeText.textContent = 'Bridge';
      svg.appendChild(bridgeText);

      // Main Wilkins Building outer footprint
      svg.appendChild(
        svgEl('rect', {
          x: 284,
          y: 58,
          width: 816,
          height: 352,
          rx: 8,
          fill: '#f2ece2',
          stroke: '#d6cbb8',
          'stroke-width': 1.5,
        })
      );

      // Wing header labels along top architectural cornice
      const headers = [
        { x: 141, text: 'SAINSBURY WING · 1260–1550', color: WINGS.sainsbury.accent },
        { x: 418, text: 'WEST WING · 1500–1600', color: WINGS.west.accent },
        { x: 684, text: 'NORTH & CENTRAL · 1600–1700', color: WINGS.central.accent },
        { x: 958, text: 'EAST WING · 1700–1900+', color: WINGS.east.accent },
      ];
      headers.forEach((h) => {
        const t = svgEl('text', {
          x: h.x,
          y: 44,
          'text-anchor': 'middle',
          fill: h.color,
          class: 'map-wing-heading',
        });
        t.textContent = h.text;
        svg.appendChild(t);
      });

      // Trafalgar Square frontage bar at bottom (South)
      svg.appendChild(
        svgEl('line', {
          x1: 24,
          y1: 440,
          x2: 1098,
          y2: 440,
          stroke: '#cfc4b1',
          'stroke-width': 1.5,
          'stroke-dasharray': '4 4',
        })
      );

      const landmarks = [
        { x: 140, y: 468, text: '▲ Sainsbury Wing Entrance' },
        { x: 630, y: 468, text: '▲ Trafalgar Square · Main Portico' },
        { x: 955, y: 468, text: '▲ Getty Entrance (East)' },
      ];
      landmarks.forEach((lm) => {
        const t = svgEl('text', {
          x: lm.x,
          y: lm.y,
          'text-anchor': 'middle',
          class: 'map-landmark-label',
        });
        t.textContent = lm.text;
        svg.appendChild(t);
      });
    } else {
      // Ground Floor (Level 0) architectural footprint
      svg.appendChild(
        svgEl('rect', {
          x: 24,
          y: 66,
          width: 246,
          height: 310,
          rx: 8,
          fill: '#f2eadc',
          stroke: '#d6cbb8',
          'stroke-width': 1.5,
        })
      );
      svg.appendChild(
        svgEl('rect', {
          x: 284,
          y: 66,
          width: 808,
          height: 352,
          rx: 8,
          fill: '#f2ece2',
          stroke: '#d6cbb8',
          'stroke-width': 1.5,
        })
      );

      const groundHeaders = [
        { x: 147, text: 'SAINSBURY WING · LOWER LEVEL', color: WINGS.sainsbury.accent },
        { x: 688, text: 'GROUND FLOOR · GALLERIES C–G & ENTRANCES', color: WINGS.ground.accent },
      ];
      groundHeaders.forEach((h) => {
        const t = svgEl('text', {
          x: h.x,
          y: 48,
          'text-anchor': 'middle',
          fill: h.color,
          class: 'map-wing-heading',
        });
        t.textContent = h.text;
        svg.appendChild(t);
      });

      const southLabel = svgEl('text', {
        x: 688,
        y: 458,
        'text-anchor': 'middle',
        class: 'map-landmark-label',
      });
      southLabel.textContent = '▲ Trafalgar Square · Street Level Access & Stairs to Level 2';
      svg.appendChild(southLabel);
    }

    // Determine which rooms have pinned trail works on this floor
    const floorStops = stops.filter((s) => s.room && s.floor === activeFloor);
    const pinnedRoomIds = new Set(floorStops.map((s) => s.room.id));

    // Render rooms for the active floor
    const rooms = FLOORPLAN_ROOMS.filter((r) => r.floor === activeFloor);
    rooms.forEach((room) => {
      const wing = WINGS[room.wing] || WINGS.ground;
      const hasPin = pinnedRoomIds.has(room.id);
      const isSelected = selectedRoomId === room.id;

      const group = svgEl('g', {
        class: `map-room${hasPin ? ' has-pin' : ''}${isSelected ? ' is-selected' : ''}`,
        'data-room-id': room.id,
        tabindex: '0',
        role: 'button',
        'aria-label': `${room.id}, ${wing.name}`,
      });

      const rect = svgEl('rect', {
        x: room.x,
        y: room.y,
        width: room.w,
        height: room.h,
        rx: 4,
        fill: hasPin ? '#fff7e6' : wing.fill,
        stroke: isSelected ? '#1a1917' : hasPin ? '#9a7740' : wing.stroke,
        'stroke-width': isSelected ? 2.6 : hasPin ? 2.2 : 1.2,
      });
      group.appendChild(rect);

      // Put room number label near top-left or center (moves slightly up/corner when pinned so picture doesn't cover it)
      const label = svgEl('text', {
        x: hasPin ? room.x + 6 : room.x + room.w / 2,
        y: hasPin ? room.y + 14 : room.y + room.h / 2 + 4,
        'text-anchor': hasPin ? 'start' : 'middle',
        class: `map-room-label${hasPin ? ' is-corner' : ''}${room.short.length > 5 ? ' is-small' : ''}`,
      });
      label.textContent = room.short;
      group.appendChild(label);

      const handleRoomActivate = () => {
        selectedRoomId = room.id;
        const roomStops = floorStops.filter((s) => s.room.id === room.id);
        if (roomStops.length > 0) {
          selectedUid = roomStops[0].artwork.uid;
        }
        updateRoomInspector(room, roomStops);
        renderAll();
      };

      group.addEventListener('click', handleRoomActivate);
      group.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleRoomActivate();
        }
      });

      svg.appendChild(group);
    });

    // Draw dashed gilt-bronze walking path connecting pinned rooms on the active floor
    const orderedPoints = [];
    for (const stop of floorStops) {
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
        // Subtle quadratic arc so overlapping horizontal/vertical segments remain readable
        const mx = (a.cx + b.cx) / 2;
        const my = (a.cy + b.cy) / 2 - 14;
        const pathD = `M ${a.cx} ${a.cy} Q ${mx} ${my} ${b.cx} ${b.cy}`;

        // Outer parchment halo for crisp legibility over room lines
        routeGroup.appendChild(
          svgEl('path', {
            d: pathD,
            fill: 'none',
            stroke: 'rgba(252, 250, 245, 0.9)',
            'stroke-width': 6,
            'stroke-linecap': 'round',
          })
        );

        // Dashed bronze walking line
        routeGroup.appendChild(
          svgEl('path', {
            d: pathD,
            fill: 'none',
            stroke: '#9a7740',
            'stroke-width': 2.6,
            'stroke-dasharray': '7 5',
            'stroke-linecap': 'round',
            'marker-end': 'url(#route-arrow)',
          })
        );
      }

      svg.appendChild(routeGroup);
    }

    // Compass rose in top-right corner
    const compass = svgEl('g', { transform: 'translate(1078, 32)', class: 'map-compass' });
    compass.appendChild(svgEl('circle', { r: 12, fill: '#fcfaf5', stroke: '#cfc4b1', 'stroke-width': 1 }));
    compass.appendChild(svgEl('path', { d: 'M 0 -8 L 3 2 L 0 0 L -3 2 Z', fill: '#9a7740' }));
    const nLabel = svgEl('text', { y: 9, 'text-anchor': 'middle', class: 'map-compass-n' });
    nLabel.textContent = 'N';
    compass.appendChild(nLabel);
    svg.appendChild(compass);
  }

  function renderPicturePins(stops) {
    pinsLayer.innerHTML = '';

    const floorStops = stops.filter((s) => s.room && s.floor === activeFloor);
    // Group by room so multiple artworks in the same room fan out cleanly
    const byRoom = new Map();
    for (const stop of floorStops) {
      const list = byRoom.get(stop.room.id) || [];
      list.push(stop);
      byRoom.set(stop.room.id, list);
    }

    for (const [, roomStops] of byRoom.entries()) {
      const count = roomStops.length;
      roomStops.forEach((stop, localIdx) => {
        const { cx, cy } = getRoomCenter(stop.room);
        // Fan out slightly horizontally if multiple stops share one room
        const spreadPx = count > 1 ? (localIdx - (count - 1) / 2) * 38 : 0;
        const leftPct = ((cx + spreadPx) / MAP_VIEWBOX.width) * 100;
        const topPct = ((cy + 5) / MAP_VIEWBOX.height) * 100;

        const isSelected = selectedUid === stop.artwork.uid;
        const pinBtn = document.createElement('button');
        pinBtn.type = 'button';
        pinBtn.className = `map-picture-pin${isSelected ? ' is-selected' : ''}`;
        pinBtn.style.left = `${Math.max(4, Math.min(96, leftPct))}%`;
        pinBtn.style.top = `${Math.max(8, Math.min(92, topPct))}%`;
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
          updateRoomInspector(stop.room, roomStops);
          renderAll();
        });

        pinsLayer.appendChild(pinBtn);
      });
    }
  }

  function updateRoomInspector(room, roomStops = []) {
    if (!room) {
      roomInspector.textContent = 'Click any room or pinned painting to inspect';
      return;
    }
    const wing = WINGS[room.wing] || WINGS.ground;
    if (roomStops.length > 0) {
      const titles = roomStops.map((s) => `#${s.step} ${s.artwork.title}`).join(' · ');
      roomInspector.textContent = `${room.id} (${wing.name}) — ${titles}`;
    } else {
      roomInspector.textContent = `${room.id} · ${wing.name} (${wing.era})`;
    }
  }

  function renderSidebar(stops) {
    const hasStops = stops.length > 0;
    emptyStateEl.hidden = hasStops;
    stopsListEl.hidden = !hasStops;
    optimizeBtn.disabled = stops.length < 2;

    sidebarSubtitle.textContent = hasStops
      ? `${stops.length} ${stops.length === 1 ? 'stop' : 'stops'} plotted`
      : '0 of 5 pinned';

    if (!hasStops) {
      activeCardEl.hidden = true;
      stopsListEl.innerHTML = '';
      return;
    }

    // Ensure a valid selected stop
    let activeStop = stops.find((s) => s.artwork.uid === selectedUid) || stops[0];
    selectedUid = activeStop.artwork.uid;

    // Render highlighted active stop walking card
    const wing = activeStop.room ? WINGS[activeStop.room.wing] : null;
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
        <button type="button" class="btn-primary active-inspect-btn">View Painting Details</button>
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
      ? `${wing.name} (${activeStop.floor === 'ground' ? 'Ground Floor · Level 0' : 'Main Floor · Level 2'})`
      : activeStop.artwork.room;

    activeCardEl.querySelector('.active-inspect-btn').addEventListener('click', () => {
      close();
      onSelectArtwork(activeStop.artwork);
    });

    activeCardEl.querySelector('.step-prev-btn').addEventListener('click', () => {
      if (!hasPrev) return;
      focusStop(stops[activeIndex - 1]);
    });

    activeCardEl.querySelector('.step-next-btn').addEventListener('click', () => {
      if (!hasNext) return;
      focusStop(stops[activeIndex + 1]);
    });

    // Render compact numbered stop list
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
      const floorTag = stop.floor === 'ground' ? 'Level 0' : 'Level 2';
      subSpan.textContent = `${stop.artwork.room} · ${floorTag}`;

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

  function focusStop(stop) {
    selectedUid = stop.artwork.uid;
    selectedRoomId = stop.room ? stop.room.id : null;
    if (stop.room && stop.floor !== activeFloor) {
      activeFloor = stop.floor;
    }
    updateRoomInspector(stop.room, [stop]);
    renderAll();
  }

  function renderAll() {
    const stops = resolveStops();
    const mainCount = stops.filter((s) => s.room && s.floor === 'main').length;
    const groundCount = stops.filter((s) => s.room && s.floor === 'ground').length;

    mainCountEl.textContent = String(mainCount);
    groundCountEl.textContent = String(groundCount);

    floorTabs.forEach((tab) => {
      const isCurrent = tab.dataset.floor === activeFloor;
      tab.classList.toggle('is-active', isCurrent);
      tab.setAttribute('aria-selected', String(isCurrent));
    });

    renderLegend();
    renderFloorplanSvg(stops);
    renderPicturePins(stops);
    renderSidebar(stops);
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
        selectedRoomId = target.room ? target.room.id : null;
        if (target.room) activeFloor = target.floor;
      }
    } else if (stops.length > 0) {
      const firstMapped = stops.find((s) => s.room);
      if (firstMapped) {
        selectedUid = firstMapped.artwork.uid;
        selectedRoomId = firstMapped.room.id;
        activeFloor = firstMapped.floor;
      }
    } else {
      activeFloor = 'main';
      selectedUid = null;
      selectedRoomId = null;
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

  floorTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeFloor = tab.dataset.floor || 'main';
      selectedRoomId = null;
      updateRoomInspector(null);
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
