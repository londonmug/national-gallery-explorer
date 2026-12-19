/**
 * Architectural floorplan room coordinates and metadata for the National Gallery, London
 * (Trafalgar Square — Level 2 Main Floor & Level 0 Ground Floor).
 *
 * ViewBox coordinate system: 1120 × 500 (South / Trafalgar Square at bottom, West / Sainsbury Wing at left).
 */

export const MAP_VIEWBOX = { width: 1120, height: 500 };

export const WINGS = {
  sainsbury: {
    id: 'sainsbury',
    name: 'Sainsbury Wing',
    era: '1260–1550 · Early Renaissance',
    fill: '#efe3d1',
    stroke: '#cfb897',
    accent: '#9c6632',
  },
  west: {
    id: 'west',
    name: 'West Wing',
    era: '1500–1600 · High Renaissance',
    fill: '#ece0e3',
    stroke: '#c9b0b6',
    accent: '#7f3f52',
  },
  central: {
    id: 'central',
    name: 'North & Central',
    era: '1600–1700 · Baroque',
    fill: '#dfe5ec',
    stroke: '#b4c2d1',
    accent: '#375878',
  },
  east: {
    id: 'east',
    name: 'East Wing',
    era: '1700–1900+ · Rococo to Modernism',
    fill: '#e2eadf',
    stroke: '#b7c8b2',
    accent: '#396142',
  },
  ground: {
    id: 'ground',
    name: 'Ground Level',
    era: 'Special Displays & Entrances',
    fill: '#eae3d6',
    stroke: '#c9beaa',
    accent: '#7a5c34',
  },
};

export const FLOORPLAN_ROOMS = [
  // =========================================================================
  // MAIN FLOOR (Level 2) — SAINSBURY WING (Rooms 51–66)
  // =========================================================================
  { id: 'Room 62', short: '62', floor: 'main', wing: 'sainsbury', x: 32, y: 74, w: 52, h: 78, walkOrder: 12 },
  { id: 'Room 61', short: '61', floor: 'main', wing: 'sainsbury', x: 88, y: 74, w: 52, h: 78, walkOrder: 11 },
  { id: 'Room 60', short: '60', floor: 'main', wing: 'sainsbury', x: 144, y: 74, w: 52, h: 78, walkOrder: 10 },
  { id: 'Room 59', short: '59', floor: 'main', wing: 'sainsbury', x: 200, y: 74, w: 50, h: 78, walkOrder: 9 },

  { id: 'Room 63', short: '63', floor: 'main', wing: 'sainsbury', x: 32, y: 156, w: 52, h: 78, walkOrder: 13 },
  { id: 'Room 64', short: '64', floor: 'main', wing: 'sainsbury', x: 88, y: 156, w: 52, h: 78, walkOrder: 14 },
  { id: 'Room 58', short: '58', floor: 'main', wing: 'sainsbury', x: 144, y: 156, w: 52, h: 78, walkOrder: 8 },
  { id: 'Room 57', short: '57', floor: 'main', wing: 'sainsbury', x: 200, y: 156, w: 50, h: 78, walkOrder: 7 },

  { id: 'Room 65', short: '65', floor: 'main', wing: 'sainsbury', x: 32, y: 238, w: 52, h: 78, walkOrder: 15 },
  { id: 'Room 66', short: '66', floor: 'main', wing: 'sainsbury', x: 88, y: 238, w: 52, h: 78, walkOrder: 16 },
  { id: 'Room 56', short: '56', floor: 'main', wing: 'sainsbury', x: 144, y: 238, w: 52, h: 78, walkOrder: 6 },
  { id: 'Room 55', short: '55', floor: 'main', wing: 'sainsbury', x: 200, y: 238, w: 50, h: 78, walkOrder: 5 },

  { id: 'Sainsbury Wing Main Floor Lift', short: 'Lift', floor: 'main', wing: 'sainsbury', x: 32, y: 320, w: 42, h: 78, walkOrder: 1 },
  { id: 'Room 54', short: '54', floor: 'main', wing: 'sainsbury', x: 78, y: 320, w: 40, h: 78, walkOrder: 4 },
  { id: 'Room 53', short: '53', floor: 'main', wing: 'sainsbury', x: 122, y: 320, w: 40, h: 78, walkOrder: 3 },
  { id: 'Room 52', short: '52', floor: 'main', wing: 'sainsbury', x: 166, y: 320, w: 40, h: 78, walkOrder: 2 },
  { id: 'Room 51', short: '51', floor: 'main', wing: 'sainsbury', x: 210, y: 320, w: 40, h: 50, walkOrder: 17 },
  { id: 'Room 51a', short: '51a', floor: 'main', wing: 'sainsbury', x: 210, y: 374, w: 40, h: 24, walkOrder: 18 },

  // =========================================================================
  // MAIN FLOOR (Level 2) — WEST WING (Rooms 2–15a)
  // =========================================================================
  { id: 'Room 15a', short: '15a', floor: 'main', wing: 'west', x: 292, y: 74, w: 62, h: 86, walkOrder: 29 },
  { id: 'Room 15', short: '15', floor: 'main', wing: 'west', x: 358, y: 74, w: 62, h: 86, walkOrder: 28 },
  { id: 'Room 15 Stairs', short: '15 St', floor: 'main', wing: 'west', x: 424, y: 74, w: 48, h: 41, walkOrder: 30 },
  { id: 'Room 13 Stairs', short: '13 St', floor: 'main', wing: 'west', x: 424, y: 119, w: 48, h: 41, walkOrder: 27 },
  { id: 'Room 14', short: '14', floor: 'main', wing: 'west', x: 476, y: 74, w: 68, h: 86, walkOrder: 26 },

  { id: 'Room 12', short: '12', floor: 'main', wing: 'west', x: 292, y: 164, w: 80, h: 112, walkOrder: 25 },
  { id: 'Room 11', short: '11', floor: 'main', wing: 'west', x: 376, y: 164, w: 72, h: 112, walkOrder: 24 },
  { id: 'Room 10', short: '10', floor: 'main', wing: 'west', x: 452, y: 164, w: 92, h: 112, walkOrder: 23 },

  { id: 'Room 2', short: '2', floor: 'main', wing: 'west', x: 292, y: 280, w: 60, h: 118, walkOrder: 19 },
  { id: 'Room 4', short: '4', floor: 'main', wing: 'west', x: 356, y: 280, w: 60, h: 118, walkOrder: 20 },
  { id: 'Room 5', short: '5', floor: 'main', wing: 'west', x: 420, y: 280, w: 60, h: 118, walkOrder: 21 },
  { id: 'Room 6', short: '6', floor: 'main', wing: 'west', x: 484, y: 280, w: 60, h: 118, walkOrder: 22 },

  // =========================================================================
  // MAIN FLOOR (Level 2) — NORTH & CENTRAL GALLERIES (Rooms 18–32 & Central Hall)
  // =========================================================================
  { id: 'Room 22', short: '22', floor: 'main', wing: 'central', x: 552, y: 74, w: 74, h: 70, walkOrder: 36 },
  { id: 'Room 23', short: '23', floor: 'main', wing: 'central', x: 630, y: 74, w: 58, h: 70, walkOrder: 37 },
  { id: 'Room 24', short: '24', floor: 'main', wing: 'central', x: 692, y: 74, w: 58, h: 70, walkOrder: 38 },
  { id: 'Room 25', short: '25', floor: 'main', wing: 'central', x: 754, y: 74, w: 60, h: 70, walkOrder: 39 },

  { id: 'Room 21', short: '21', floor: 'main', wing: 'central', x: 552, y: 148, w: 62, h: 66, walkOrder: 35 },
  { id: 'Room 20', short: '20', floor: 'main', wing: 'central', x: 618, y: 148, w: 64, h: 66, walkOrder: 34 },
  { id: 'Room 26', short: '26', floor: 'main', wing: 'central', x: 686, y: 148, w: 62, h: 66, walkOrder: 40 },
  { id: 'Room 27', short: '27', floor: 'main', wing: 'central', x: 752, y: 148, w: 62, h: 66, walkOrder: 41 },

  { id: 'Room 19', short: '19', floor: 'main', wing: 'central', x: 552, y: 218, w: 58, h: 86, walkOrder: 33 },
  { id: 'Room 18', short: '18', floor: 'main', wing: 'central', x: 614, y: 218, w: 46, h: 86, walkOrder: 32 },
  { id: 'Central Hall', short: 'Central Hall', floor: 'main', wing: 'central', x: 664, y: 218, w: 78, h: 86, walkOrder: 42 },
  { id: 'Room 28', short: '28', floor: 'main', wing: 'central', x: 746, y: 218, w: 68, h: 41, walkOrder: 43 },
  { id: 'Room 29', short: '29', floor: 'main', wing: 'central', x: 746, y: 263, w: 68, h: 41, walkOrder: 44 },

  { id: 'Main Vestibule', short: 'Main Vestibule', floor: 'main', wing: 'central', x: 552, y: 308, w: 156, h: 90, walkOrder: 31 },
  { id: 'Room 32', short: '32', floor: 'main', wing: 'central', x: 712, y: 308, w: 102, h: 90, walkOrder: 45 },

  // =========================================================================
  // MAIN FLOOR (Level 2) — EAST WING (Rooms 33–46)
  // =========================================================================
  { id: 'Room 41', short: '41', floor: 'main', wing: 'east', x: 824, y: 74, w: 64, h: 98, walkOrder: 54 },
  { id: 'Room 42', short: '42', floor: 'main', wing: 'east', x: 892, y: 74, w: 64, h: 98, walkOrder: 55 },
  { id: 'Room 43', short: '43', floor: 'main', wing: 'east', x: 960, y: 74, w: 64, h: 98, walkOrder: 56 },
  { id: 'Room 44', short: '44', floor: 'main', wing: 'east', x: 1028, y: 74, w: 64, h: 98, walkOrder: 57 },

  { id: 'Room 39', short: '39', floor: 'main', wing: 'east', x: 824, y: 176, w: 64, h: 104, walkOrder: 52 },
  { id: 'Room 40', short: '40', floor: 'main', wing: 'east', x: 892, y: 176, w: 64, h: 104, walkOrder: 53 },
  { id: 'Room 45', short: '45', floor: 'main', wing: 'east', x: 960, y: 176, w: 64, h: 104, walkOrder: 58 },
  { id: 'Room 46', short: '46', floor: 'main', wing: 'east', x: 1028, y: 176, w: 64, h: 104, walkOrder: 59 },

  { id: 'Room 33', short: '33', floor: 'main', wing: 'east', x: 824, y: 284, w: 42, h: 114, walkOrder: 46 },
  { id: 'Room 34', short: '34', floor: 'main', wing: 'east', x: 870, y: 284, w: 44, h: 114, walkOrder: 47 },
  { id: 'Room 35', short: '35', floor: 'main', wing: 'east', x: 918, y: 284, w: 42, h: 114, walkOrder: 48 },
  { id: 'Room 36', short: '36', floor: 'main', wing: 'east', x: 964, y: 284, w: 40, h: 114, walkOrder: 49 },
  { id: 'Room 37', short: '37', floor: 'main', wing: 'east', x: 1008, y: 284, w: 40, h: 114, walkOrder: 50 },
  { id: 'Room 38', short: '38', floor: 'main', wing: 'east', x: 1052, y: 284, w: 40, h: 114, walkOrder: 51 },

  // =========================================================================
  // GROUND FLOOR (Level 0) — Galleries C–G, Annenberg Court & Entrances
  // =========================================================================
  { id: 'Sainsbury Wing Exhibition', short: 'Sainsbury Exhibitions', floor: 'ground', wing: 'sainsbury', x: 40, y: 90, w: 215, h: 265, walkOrder: 70 },
  { id: 'Gallery C', short: 'Gallery C', floor: 'ground', wing: 'ground', x: 300, y: 96, w: 125, h: 170, walkOrder: 71 },
  { id: 'Gallery E', short: 'Gallery E', floor: 'ground', wing: 'ground', x: 438, y: 96, w: 125, h: 170, walkOrder: 72 },
  { id: 'Annenberg Court', short: 'Annenberg Court', floor: 'ground', wing: 'ground', x: 578, y: 90, w: 205, h: 210, walkOrder: 73 },
  { id: 'Gallery F', short: 'Gallery F', floor: 'ground', wing: 'ground', x: 798, y: 96, w: 132, h: 170, walkOrder: 74 },
  { id: 'Gallery G', short: 'Gallery G', floor: 'ground', wing: 'ground', x: 944, y: 96, w: 132, h: 170, walkOrder: 75 },

  { id: 'Gallery Exterior: West Entrance', short: 'West Entrance', floor: 'ground', wing: 'ground', x: 300, y: 332, w: 170, h: 66, walkOrder: 76 },
  { id: 'Gallery Exterior: Central Portico', short: 'Central Portico', floor: 'ground', wing: 'ground', x: 515, y: 332, w: 210, h: 66, walkOrder: 77 },
  { id: 'Gallery Exterior: Getty Entrance', short: 'Getty Entrance', floor: 'ground', wing: 'ground', x: 765, y: 332, w: 150, h: 66, walkOrder: 78 },
  { id: 'Gallery Exterior: East Front', short: 'East Front', floor: 'ground', wing: 'ground', x: 930, y: 332, w: 146, h: 66, walkOrder: 79 },
];

const ROOM_LOOKUP = new Map(
  FLOORPLAN_ROOMS.map((room) => [room.id.toLowerCase(), room])
);

/**
 * Resolve an artwork's room string (e.g. "Room 43", "Gallery C", "Central Hall")
 * to its architectural floorplan room definition.
 */
export function findRoomOnFloorplan(roomName) {
  if (!roomName) return null;
  const normalized = roomName.trim().toLowerCase();
  if (ROOM_LOOKUP.has(normalized)) {
    return ROOM_LOOKUP.get(normalized);
  }

  // Try matching room number fallback (e.g. "Room 43 (West Wall)" -> "room 43")
  const numMatch = normalized.match(/^room\s+(\d+[a-z]?)/);
  if (numMatch && ROOM_LOOKUP.has(`room ${numMatch[1]}`)) {
    return ROOM_LOOKUP.get(`room ${numMatch[1]}`);
  }

  // Try matching gallery letter fallback (e.g. "Gallery C")
  const galMatch = normalized.match(/^gallery\s+([a-z])/);
  if (galMatch && ROOM_LOOKUP.has(`gallery ${galMatch[1]}`)) {
    return ROOM_LOOKUP.get(`gallery ${galMatch[1]}`);
  }

  return null;
}

/**
 * Get the optimal walking-order sort key (Sainsbury Wing -> West -> Central -> East -> Ground).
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
