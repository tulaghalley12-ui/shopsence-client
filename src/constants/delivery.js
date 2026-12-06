export const CAMPUS_ADDRESS = 'Gyalpozhing College of Information Technology';

export const HOSTEL_BLOCKS = [
  'Block A',
  'Block B',
  'Block C',
  'Block D',
  'Block E',
  'Block F',
  'Block G',
  'Block H',
  'Block I',
  'Block J',
  'Block K',
  'Block L',
  'Block M',
  'Block N',
  'Block O',
  'Block P'
];

const ROOM_BLOCK_LETTERS = ['A', 'B', 'C', 'D', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'];
const ROOM_NUMBERS = ['201', '202', '203', '204'];

export const ROOMS_BY_BLOCK = ROOM_BLOCK_LETTERS.reduce((acc, letter) => {
  acc[`Block ${letter}`] = ROOM_NUMBERS.map((num) => `${letter} - ${num}`);
  return acc;
}, {});

export const GENERAL_FLOOR_OPTIONS = ['Ground Floor', '1st Floor', '2nd Floor'];

export const ALL_HOSTEL_ROOMS = ROOM_BLOCK_LETTERS.flatMap((letter) =>
  ROOM_NUMBERS.map((num) => `${letter} - ${num}`)
);

/**
 * Return dropdown options for Room / Floor based on the chosen Building / Hostel.
 */
export function getRoomsForBlock(building) {
  if (building && ROOMS_BY_BLOCK[building]) {
    return ROOMS_BY_BLOCK[building];
  }
  if (building && HOSTEL_BLOCKS.includes(building)) {
    return GENERAL_FLOOR_OPTIONS;
  }
  return ALL_HOSTEL_ROOMS;
}

/**
 * Normalize legacy building values such as "Hostel Block B" to "Block B".
 */
export function normalizeBuilding(building) {
  if (!building) return '';
  const cleaned = building.replace(/^Hostel\s+/i, '').trim();
  return HOSTEL_BLOCKS.includes(cleaned) ? cleaned : building;
}

/**
 * Normalize legacy room values such as "B-204" to "B - 204".
 */
export function normalizeRoom(room) {
  if (!room) return '';
  const stripped = room.replace(/[()]/g, '').trim();
  const match = stripped.match(/^([A-P])\s*-\s*(\d+)$/i);
  if (match) {
    return `${match[1].toUpperCase()} - ${match[2]}`;
  }
  return stripped;
}
