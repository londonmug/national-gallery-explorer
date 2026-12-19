import { getRoomWalkOrder, isLevel2Room } from '../data/floorplanData.js';

const STORAGE_KEY = 'ng-explorer-my-trail-v1';
export const MAX_TRAIL_ITEMS = 5;

function isEligibleForTrail(artwork) {
  return Boolean(
    artwork &&
      artwork.uid &&
      artwork.onDisplay !== false &&
      isLevel2Room(artwork.room)
  );
}

function loadInitialTrail() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Enforce Level 2-only rule on restored trail items
    return parsed.filter(isEligibleForTrail).slice(0, MAX_TRAIL_ITEMS);
  } catch {
    return [];
  }
}

function saveTrail(items) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function parseRoomSortKey(artwork) {
  if (!artwork.onDisplay || !artwork.room) return Number.MAX_SAFE_INTEGER;
  return getRoomWalkOrder(artwork.room);
}

export function createTrailStore() {
  let items = loadInitialTrail();
  const listeners = new Set();

  function notify() {
    saveTrail(items);
    const snapshot = [...items];
    listeners.forEach((fn) => fn(snapshot));
  }

  return {
    getItems() {
      return [...items];
    },

    has(uid) {
      return items.some((item) => item.uid === uid);
    },

    isFull() {
      return items.length >= MAX_TRAIL_ITEMS;
    },

    toggle(artwork) {
      if (!artwork?.uid) return { status: 'invalid' };
      const exists = items.some((item) => item.uid === artwork.uid);

      if (exists) {
        items = items.filter((item) => item.uid !== artwork.uid);
        notify();
        return { status: 'removed', artwork };
      }

      if (!isEligibleForTrail(artwork)) {
        return { status: 'not_level_2', artwork };
      }

      if (items.length >= MAX_TRAIL_ITEMS) {
        return { status: 'full', artwork };
      }

      items = [...items, artwork];
      notify();
      return { status: 'added', artwork };
    },

    remove(uid) {
      items = items.filter((item) => item.uid !== uid);
      notify();
    },

    sortByRoom() {
      items = [...items].sort((a, b) => {
        const diff = parseRoomSortKey(a) - parseRoomSortKey(b);
        if (diff !== 0) return diff;
        return (a.room || '').localeCompare(b.room || '');
      });
      notify();
    },

    clear() {
      items = [];
      notify();
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
