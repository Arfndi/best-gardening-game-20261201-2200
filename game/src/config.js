// Sunpatch Rows tuning: stage size, bed layout, crop catalogue, palette.

export const STAGE_W = 1280;
export const STAGE_H = 720;
export const SEASON_DAYS = 28;
export const GOAL_COINS = 650;
export const START_COINS = 60;
export const CAN_CAPACITY = 6;
export const FESTIVAL_DAYS = [14, 28];

// Beds: three raised beds of four plots each, left of the side panel.
export const BED_X = 36;
export const BED_Y = 118;
export const PLOT_W = 178;
export const PLOT_H = 158;
export const PLOT_GAP_X = 16;
export const BED_GAP_Y = 22;
export const BED_COLS = 4;
export const BED_ROWS = 3;
export const PLOT_COUNT = BED_COLS * BED_ROWS;

// Side panel geometry (calendar, inventory, tools).
export const PANEL_X = 812;
export const PANEL_W = 432;

// Four crops on different schedules: a fast cheap root, a steady pea,
// a thirsty berry, and a slow heavy pumpkin that pays off late.
export const CROPS = [
  { id: 'radish', name: 'Cinder Radish', seedCost: 4, growDays: 3, sellPrice: 11, thirst: 1, leaf: '#4caf50', fruit: '#e5484d', blurb: 'Fast root, 3 days' },
  { id: 'pea', name: 'Pale Pea', seedCost: 7, growDays: 5, sellPrice: 22, thirst: 1, leaf: '#66bb6a', fruit: '#c5e1a5', blurb: 'Steady pod, 5 days' },
  { id: 'berry', name: 'Sunberry', seedCost: 10, growDays: 6, sellPrice: 38, thirst: 2, leaf: '#2e7d32', fruit: '#ffb300', blurb: 'Thirsty, 6 days' },
  { id: 'pumpkin', name: 'Velvet Pumpkin', seedCost: 16, growDays: 9, sellPrice: 78, thirst: 2, leaf: '#388e3c', fruit: '#fb8c00', blurb: 'Slow giant, 9 days' },
];

export const STAGE_NAMES = ['Seed', 'Sprout', 'Leafy', 'Budding', 'Ripe'];

export const PALETTE = {
  sky: '#aee3f5',
  grass: '#7fae56',
  grassDark: '#6b9a45',
  soilDry: '#9a6b43',
  soilWet: '#6b4630',
  bedWood: '#8d5a33',
  panel: '#fff8e7',
  panelEdge: '#5d4037',
  ink: '#2e2418',
  accent: '#e65100',
  water: '#29b6f6',
  gold: '#f9a825',
};

export const FONT_TITLE = 'bold 54px Georgia, serif';
export const FONT_BIG = 'bold 30px Georgia, serif';
export const FONT_MID = 'bold 20px Georgia, serif';
export const FONT_SMALL = '16px Georgia, serif';
export const FONT_TINY = '13px Georgia, serif';
