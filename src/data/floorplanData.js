/**
 * Exact room hotspot coordinates mapped to the official National Gallery Level 2 Floorplan
 * image at /floorplan-level2.jpg (1368 × 925 px).
 */

export const FLOORPLAN_IMAGE_URL = '/floorplan-level2.jpg';
export const MAP_VIEWBOX = { width: 1368, height: 925 };

export const WINGS = {
  sainsbury: {
    id: 'sainsbury',
    name: 'Sainsbury Wing',
    era: '1260–1550 · Early Renaissance',
    color: '#c25224',
  },
  west: {
    id: 'west',
    name: 'West & Central Galleries',
    era: '1500–1600 · High Renaissance',
    color: '#8f1f66',
  },
  north: {
    id: 'north',
    name: 'North Wing & Rausing Room',
    era: '1600–1700 · Baroque',
    color: '#514796',
  },
  central: {
    id: 'central',
    name: 'Central Hall & Blavatnik Rooms',
    era: '1700–1800 · Rococo & British',
    color: '#0e6369',
  },
  east: {
    id: 'east',
    name: 'East Wing & Wohl Galleries',
    era: '1800–1900+ · Impressionism & Modern',
    color: '#2e6b2e',
  },
  room1: {
    id: 'room1',
    name: 'Room 1',
    era: 'Special Displays',
    color: '#d4b830',
  },
};

/**
 * All Level 2 gallery rooms mapped pixel-accurately onto /floorplan-level2.jpg (1368 × 925).
 */
export const LEVEL2_ROOMS = [
  // Sainsbury Wing (Orange — Rooms 51–66)
  { id: 'Room 61', short: '61', wing: 'sainsbury', x: 38, y: 470, w: 72, h: 82, walkOrder: 1 },
  { id: 'Room 60', short: '60', wing: 'sainsbury', x: 112, y: 470, w: 70, h: 90, walkOrder: 2 },
  { id: 'Room 51a', short: '51a', wing: 'sainsbury', x: 184, y: 458, w: 48, h: 32, walkOrder: 16 },
  { id: 'Room 51', short: '51', wing: 'sainsbury', x: 184, y: 492, w: 48, h: 72, walkOrder: 17 },
  { id: 'Room 62', short: '62', wing: 'sainsbury', x: 38, y: 554, w: 72, h: 64, walkOrder: 3 },
  { id: 'Room 59', short: '59', wing: 'sainsbury', x: 112, y: 562, w: 70, h: 98, walkOrder: 4 },
  { id: 'Room 52', short: '52', wing: 'sainsbury', x: 184, y: 566, w: 84, h: 48, walkOrder: 15 },
  { id: 'Room 63', short: '63', wing: 'sainsbury', x: 38, y: 620, w: 72, h: 72, walkOrder: 5 },
  { id: 'Room 53', short: '53', wing: 'sainsbury', x: 184, y: 616, w: 84, h: 52, walkOrder: 14 },
  { id: 'Room 64', short: '64', wing: 'sainsbury', x: 42, y: 694, w: 68, h: 44, walkOrder: 6 },
  { id: 'Room 58', short: '58', wing: 'sainsbury', x: 112, y: 662, w: 70, h: 68, walkOrder: 10 },
  { id: 'Room 54', short: '54', wing: 'sainsbury', x: 184, y: 670, w: 84, h: 60, walkOrder: 13 },
  { id: 'Room 65', short: '65', wing: 'sainsbury', x: 52, y: 740, w: 58, h: 42, walkOrder: 7 },
  { id: 'Room 57', short: '57', wing: 'sainsbury', x: 112, y: 732, w: 70, h: 98, walkOrder: 9 },
  { id: 'Room 55', short: '55', wing: 'sainsbury', x: 184, y: 732, w: 84, h: 52, walkOrder: 12 },
  { id: 'Room 66', short: '66', wing: 'sainsbury', x: 64, y: 784, w: 46, h: 34, walkOrder: 8 },
  { id: 'Room 56', short: '56', wing: 'sainsbury', x: 184, y: 786, w: 74, h: 42, walkOrder: 11 },
  { id: 'Sainsbury Wing Main Floor Lift', short: 'Lift', wing: 'sainsbury', x: 280, y: 478, w: 34, h: 34, walkOrder: 18 },

  // West / High Renaissance (Magenta — Rooms 2–14)
  { id: 'Room 9', short: '9', wing: 'west', x: 430, y: 444, w: 86, h: 196, walkOrder: 19 },
  { id: 'Room 10', short: '10', wing: 'west', x: 540, y: 506, w: 96, h: 68, walkOrder: 20 },
  { id: 'Room 11', short: '11', wing: 'west', x: 638, y: 506, w: 68, h: 68, walkOrder: 21 },
  { id: 'Room 14', short: '14', wing: 'west', x: 638, y: 430, w: 68, h: 74, walkOrder: 22 },
  { id: 'Room 12', short: '12', wing: 'west', x: 708, y: 506, w: 92, h: 68, walkOrder: 23 },
  { id: 'Room 5', short: '5', wing: 'west', x: 638, y: 576, w: 68, h: 76, walkOrder: 24 },
  { id: 'Room 6', short: '6', wing: 'west', x: 562, y: 654, w: 74, h: 112, walkOrder: 25 },
  { id: 'Room 4', short: '4', wing: 'west', x: 638, y: 654, w: 68, h: 112, walkOrder: 26 },
  { id: 'Room 2', short: '2', wing: 'west', x: 708, y: 654, w: 74, h: 112, walkOrder: 27 },

  // Room 1 (Yellow)
  { id: 'Room 1', short: '1', wing: 'room1', x: 782, y: 720, w: 80, h: 60, walkOrder: 28 },

  // North Wing & Rausing Room (Purple — Rooms 15–32)
  { id: 'Room 15a', short: '15a', wing: 'north', x: 454, y: 344, w: 36, h: 30, walkOrder: 29 },
  { id: 'Room 15', short: '15', wing: 'north', x: 472, y: 368, w: 56, h: 46, walkOrder: 30 },
  { id: 'Room 15 Stairs', short: '15 St', wing: 'north', x: 452, y: 310, w: 48, h: 32, walkOrder: 31 },
  { id: 'Room 19', short: '19', wing: 'north', x: 358, y: 254, w: 114, h: 54, walkOrder: 32 },
  { id: 'Room 20', short: '20', wing: 'north', x: 358, y: 198, w: 114, h: 54, walkOrder: 33 },
  { id: 'Room 21', short: '21', wing: 'north', x: 358, y: 138, w: 114, h: 58, walkOrder: 34 },
  { id: 'Room 18', short: '18', wing: 'north', x: 474, y: 138, w: 56, h: 170, walkOrder: 35 },
  { id: 'Room 22', short: '22', wing: 'north', x: 532, y: 138, w: 114, h: 58, walkOrder: 36 },
  { id: 'Room 23', short: '23', wing: 'north', x: 532, y: 198, w: 114, h: 54, walkOrder: 37 },
  { id: 'Room 24', short: '24', wing: 'north', x: 532, y: 254, w: 114, h: 54, walkOrder: 38 },
  { id: 'Room 25', short: '25', wing: 'north', x: 648, y: 254, w: 52, h: 54, walkOrder: 39 },
  { id: 'Room 26', short: '26', wing: 'north', x: 532, y: 310, w: 56, h: 34, walkOrder: 40 },
  { id: 'Room 27', short: '27', wing: 'north', x: 590, y: 310, w: 56, h: 34, walkOrder: 41 },
  { id: 'Room 28', short: '28', wing: 'north', x: 648, y: 310, w: 52, h: 34, walkOrder: 42 },
  { id: 'Room 29', short: '29', wing: 'north', x: 548, y: 346, w: 250, h: 80, walkOrder: 43 },
  { id: 'Room 32', short: '32', wing: 'north', x: 978, y: 346, w: 252, h: 80, walkOrder: 46 },

  // Central Hall & Teal Galleries (Rooms 33–37)
  { id: 'Room 13 Stairs', short: '13 St', wing: 'central', x: 802, y: 506, w: 36, h: 48, walkOrder: 44 },
  { id: 'Central Hall', short: 'Central Hall', wing: 'central', x: 842, y: 468, w: 94, h: 140, walkOrder: 45 },
  { id: 'Main Vestibule', short: 'Vestibule', wing: 'central', x: 842, y: 666, w: 94, h: 54, walkOrder: 45.5 },
  { id: 'Room 33', short: '33', wing: 'central', x: 1232, y: 346, w: 86, h: 80, walkOrder: 47 },
  { id: 'Room 34', short: '34', wing: 'central', x: 1232, y: 430, w: 86, h: 206, walkOrder: 48 },
  { id: 'Room 37', short: '37', wing: 'central', x: 1072, y: 430, w: 68, h: 66, walkOrder: 49 },
  { id: 'Room 36', short: '36', wing: 'central', x: 1058, y: 498, w: 94, h: 90, walkOrder: 50 },
  { id: 'Room 35', short: '35', wing: 'central', x: 1154, y: 508, w: 76, h: 66, walkOrder: 51 },

  // East Wing & Wohl Galleries (Green — Rooms 38–46)
  { id: 'Room 39', short: '39', wing: 'east', x: 938, y: 508, w: 38, h: 66, walkOrder: 52 },
  { id: 'Room 38', short: '38', wing: 'east', x: 978, y: 508, w: 78, h: 66, walkOrder: 53 },
  { id: 'Room 40', short: '40', wing: 'east', x: 1072, y: 590, w: 68, h: 62, walkOrder: 54 },
  { id: 'Room 46', short: '46', wing: 'east', x: 918, y: 720, w: 74, h: 58, walkOrder: 55 },
  { id: 'Room 45', short: '45', wing: 'east', x: 994, y: 654, w: 76, h: 108, walkOrder: 56 },
  { id: 'Room 44', short: '44', wing: 'east', x: 1072, y: 654, w: 68, h: 108, walkOrder: 57 },
  { id: 'Room 43', short: '43', wing: 'east', x: 1142, y: 654, w: 74, h: 108, walkOrder: 58 },
  { id: 'Room 42', short: '42', wing: 'east', x: 1218, y: 690, w: 46, h: 86, walkOrder: 59 },
  { id: 'Room 41', short: '41', wing: 'east', x: 1246, y: 636, w: 112, h: 98, walkOrder: 60 },
];

const ROOM_LOOKUP = new Map(
  LEVEL2_ROOMS.map((room) => [room.id.toLowerCase(), room])
);

/**
 * Resolve an artwork's room string (e.g. "Room 43", "Central Hall") to its
 * Level 2 floorplan room definition, or null if not on Level 2.
 */
export function findRoomOnFloorplan(roomName) {
  if (!roomName) return null;
  const normalized = roomName.trim().toLowerCase();
  if (ROOM_LOOKUP.has(normalized)) {
    return ROOM_LOOKUP.get(normalized);
  }

  // Fallback for room titles with extra detail (e.g. "Room 43 (West Wall)")
  const numMatch = normalized.match(/^room\s+(\d+[a-z]?)/);
  if (numMatch && ROOM_LOOKUP.has(`room ${numMatch[1]}`)) {
    return ROOM_LOOKUP.get(`room ${numMatch[1]}`);
  }

  return null;
}

/**
 * Returns true if the room name belongs to a Level 2 gallery on the floorplan.
 */
export function isLevel2Room(roomName) {
  return findRoomOnFloorplan(roomName) !== null;
}

/**
 * Get the optimal walking-order sort key across Level 2 (Sainsbury -> West -> North -> Central -> East).
 */
export function getRoomWalkOrder(roomName) {
  const room = findRoomOnFloorplan(roomName);
  if (room) return room.walkOrder;
  const match = (roomName || '').match(/(\d+)/);
  return match ? 100 + parseInt(match[1], 10) : 999;
}

export function getRoomCenter(room) {
  return {
    cx: room.x + room.w / 2,
    cy: room.y + room.h / 2,
  };
}
