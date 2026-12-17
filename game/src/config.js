// The Paired Plates — catalogue: 12 illustrated plates (scenes), 4 modes,
// 3 difficulty tiers, journal stamps, 8 achievements and 6 rival spotters.
// Every plate is drawn procedurally twice at 96 details a plate; the right
// plate carries the differences (recolour / vanish / grow / shrink / shift / badge).

export const DIFFS = [
  { id: 'gentle', name: 'Gentle', count: 5, seconds: 240, hints: 5, points: 100, blurb: '5 diffs · 4:00 · 5 hints' },
  { id: 'classic', name: 'Classic', count: 8, seconds: 210, hints: 3, points: 160, blurb: '8 diffs · 3:30 · 3 hints' },
  { id: 'expert', name: 'Expert', count: 12, seconds: 180, hints: 2, points: 240, blurb: '12 diffs · 3:00 · 2 hints' },
];

export const MODES = [
  { id: 'tour', name: 'Atlas Tour', blurb: 'All 12 plates in order, with stamps' },
  { id: 'daily', name: 'Daily Seed', blurb: 'One seeded plate, same for all today' },
  { id: 'endless', name: 'Endless Pairs', blurb: 'Plate after plate, timer carries over' },
  { id: 'sprint', name: 'Timed Sprint', blurb: '90 seconds, as many finds as you can' },
];

// sky: [top, bottom], far/near: hill bands, ground, accents for elements.
export const SCENES = [
  {
    name: 'Lantern Harbour', place: 'Plate I · the quay at dusk',
    sky: ['#2b4a7a', '#f2a65a'], far: '#35507a', near: '#274058', ground: '#1d3a4a', water: true,
    pool: ['house', 'lamp', 'boat', 'cloud', 'bird', 'sign', 'tower', 'star'],
    accents: ['#e4572e', '#f2c14e', '#7fb069', '#e8e3d9', '#c7519c', '#4ea5d9'],
  },
  {
    name: 'Mushroom Hollow', place: 'Plate II · under the fern canopy',
    sky: ['#173f35', '#7fb069'], far: '#1f5c46', near: '#17402f', ground: '#123325',
    pool: ['mushroom', 'tree', 'flower', 'rock', 'lamp', 'bird', 'tent', 'star'],
    accents: ['#e4572e', '#f2c14e', '#e8e3d9', '#c7519c', '#8ecae6', '#ffb703'],
  },
  {
    name: 'Balloon Fair', place: 'Plate III · festival morning',
    sky: ['#4ea5d9', '#cdeffd'], far: '#7fb069', near: '#5a9367', ground: '#3f7a4e',
    pool: ['balloon', 'tent', 'house', 'cloud', 'bird', 'sign', 'flower', 'tree'],
    accents: ['#e4572e', '#f2c14e', '#c7519c', '#4ea5d9', '#7fb069', '#ff8fa3'],
  },
  {
    name: 'Observatory Hill', place: 'Plate IV · first stars',
    sky: ['#141b3d', '#4a3a7a'], far: '#232a52', near: '#1a2044', ground: '#12162e',
    pool: ['tower', 'star', 'tree', 'lamp', 'house', 'rock', 'cloud', 'sign'],
    accents: ['#f2c14e', '#e8e3d9', '#8ecae6', '#c7519c', '#ffb703', '#7fb069'],
  },
  {
    name: 'Sirocco Market', place: 'Plate V · noon in the bazaar',
    sky: ['#f2a65a', '#f7d08a'], far: '#d98e4a', near: '#b56b32', ground: '#8a4f24',
    pool: ['tent', 'sign', 'house', 'lamp', 'flower', 'rock', 'bird', 'balloon'],
    accents: ['#c7519c', '#4ea5d9', '#e4572e', '#7fb069', '#f2c14e', '#e8e3d9'],
  },
  {
    name: 'Frostfall Village', place: 'Plate VI · snow before supper',
    sky: ['#8ecae6', '#eaf6fb'], far: '#bcd9ea', near: '#e8f2f8', ground: '#f4fafc',
    pool: ['house', 'tree', 'lamp', 'sign', 'bird', 'rock', 'star', 'cloud'],
    accents: ['#e4572e', '#2b4a7a', '#7fb069', '#f2c14e', '#c7519c', '#4ea5d9'],
  },
  {
    name: 'Koi Garden', place: 'Plate VII · the still pond',
    sky: ['#a8d5ba', '#eaf7ee'], far: '#7fb069', near: '#5a9367', ground: '#2e6f6a', water: true,
    pool: ['flower', 'rock', 'lamp', 'tree', 'boat', 'bird', 'mushroom', 'sign'],
    accents: ['#ff8fa3', '#e4572e', '#f2c14e', '#e8e3d9', '#c7519c', '#ffb703'],
  },
  {
    name: 'Clocktower Square', place: 'Plate VIII · market day, 3 o’clock',
    sky: ['#5a7a9e', '#d9e6f2'], far: '#6b7f95', near: '#4a5a6a', ground: '#3d4a55',
    pool: ['tower', 'house', 'lamp', 'sign', 'bird', 'cloud', 'flower', 'tree'],
    accents: ['#e4572e', '#f2c14e', '#7fb069', '#e8e3d9', '#c7519c', '#4ea5d9'],
  },
  {
    name: 'Ember Caldera', place: 'Plate IX · the warm rim',
    sky: ['#3d1a1a', '#e4572e'], far: '#5c2a20', near: '#40201a', ground: '#2a1512',
    pool: ['rock', 'tent', 'lamp', 'star', 'sign', 'bird', 'mushroom', 'tower'],
    accents: ['#ffb703', '#f2c14e', '#e8e3d9', '#ff8fa3', '#8ecae6', '#7fb069'],
  },
  {
    name: 'Firefly Fen', place: 'Plate X · lights over the marsh',
    sky: ['#0f2e2a', '#2e6f6a'], far: '#17453f', near: '#10332d', ground: '#0b2622', water: true,
    pool: ['tree', 'mushroom', 'lamp', 'flower', 'rock', 'bird', 'star', 'boat'],
    accents: ['#f2c14e', '#ffb703', '#8ecae6', '#ff8fa3', '#e8e3d9', '#7fb069'],
  },
  {
    name: 'Orchard Rows', place: 'Plate XI · harvest week',
    sky: ['#7ec8e3', '#fdf3d8'], far: '#a8c686', near: '#7fb069', ground: '#5a9367',
    pool: ['tree', 'house', 'flower', 'sign', 'bird', 'cloud', 'rock', 'balloon'],
    accents: ['#e4572e', '#ffb703', '#c7519c', '#f2c14e', '#ff8fa3', '#4ea5d9'],
  },
  {
    name: 'Starless Deep', place: 'Plate XII · the last plate',
    sky: ['#0a0f2a', '#1d2a5a'], far: '#16204a', near: '#101838', ground: '#0a1028', water: true,
    pool: ['boat', 'tower', 'star', 'lamp', 'rock', 'bird', 'sign', 'cloud'],
    accents: ['#8ecae6', '#f2c14e', '#e8e3d9', '#c7519c', '#ffb703', '#7fb069'],
  },
];

export const KIND_LABEL = {
  recolour: 'changed colour',
  vanish: 'missing on the right',
  grow: 'grew larger',
  shrink: 'shrank smaller',
  shift: 'moved sideways',
  badge: 'gained a badge',
};

export const ACHIEVEMENTS = [
  { id: 'first', name: 'First Find', blurb: 'Spot your first difference' },
  { id: 'streak5', name: 'Sharp Eye ×5', blurb: 'Five finds in a row, no misses' },
  { id: 'nohint', name: 'Unaided', blurb: 'Clear a plate with no hints' },
  { id: 'swift', name: 'Swift Plate', blurb: 'Clear a plate with 60s to spare' },
  { id: 'tour6', name: 'Half the Atlas', blurb: 'Stamp six plates' },
  { id: 'tour12', name: 'Master of Plates', blurb: 'Stamp all twelve plates' },
  { id: 'expert', name: 'Expert Clear', blurb: 'Clear a plate on Expert' },
  { id: 'combo', name: 'Combo Keeper', blurb: 'Reach a ×4 combo multiplier' },
];

export const RIVALS = [
  { name: 'Mabel the Keen', score: 12480, plates: 11 },
  { name: 'Old Fenwick', score: 10930, plates: 10 },
  { name: 'Priya Prints', score: 9875, plates: 9 },
  { name: 'The Cartographer', score: 8640, plates: 8 },
  { name: 'You', score: 0, plates: 0 },
  { name: 'Young Tobin', score: 5210, plates: 5 },
];
