// Sunpatch Rows input: mouse clicks on beds, panel buttons and the pump;
// keyboard tools, cursor movement and day advance.

import { BED_COLS, CROPS, PLOT_COUNT } from './config.js';
import { TOOL_CLEAR, TOOL_HARVEST, TOOL_PLANT, TOOL_WATER } from './garden.js';
import { buyButtonRect, endDayButtonRect, plotRect, pumpRect, seedButtonRect, sellButtonRect, toolButtonRect } from './render.js';

const TOOL_ORDER = [TOOL_PLANT, TOOL_WATER, TOOL_HARVEST, TOOL_CLEAR];

function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function plotAtPoint(x, y) {
  for (let i = 0; i < PLOT_COUNT; i++) {
    if (inside(x, y, plotRect(i))) return i;
  }
  return -1;
}

export function panelActionAtPoint(x, y) {
  for (let i = 0; i < CROPS.length; i++) {
    if (inside(x, y, seedButtonRect(i))) return { kind: 'seed', cropId: CROPS[i].id };
    if (inside(x, y, buyButtonRect(i))) return { kind: 'buy', cropId: CROPS[i].id };
  }
  for (let i = 0; i < TOOL_ORDER.length; i++) {
    if (inside(x, y, toolButtonRect(i))) return { kind: 'tool', tool: TOOL_ORDER[i] };
  }
  if (inside(x, y, endDayButtonRect())) return { kind: 'endDay' };
  if (inside(x, y, sellButtonRect())) return { kind: 'sell' };
  if (inside(x, y, pumpRect())) return { kind: 'pump' };
  return null;
}

export function moveCursor(garden, dx, dy) {
  const col = garden.cursor % BED_COLS;
  const row = Math.floor(garden.cursor / BED_COLS);
  const nextCol = Math.min(BED_COLS - 1, Math.max(0, col + dx));
  const nextRow = Math.min(2, Math.max(0, row + dy));
  garden.cursor = nextRow * BED_COLS + nextCol;
}

export function keyAction(garden, key) {
  if (key >= '1' && key <= '4') {
    garden.selectedCrop = CROPS[Number(key) - 1].id;
    garden.tool = TOOL_PLANT;
    return 'tool';
  }
  if (key === 'w' || key === 'W') { garden.tool = TOOL_WATER; return 'tool'; }
  if (key === 'h' || key === 'H') { garden.tool = TOOL_HARVEST; return 'tool'; }
  if (key === 'c' || key === 'C') { garden.tool = TOOL_CLEAR; return 'tool'; }
  if (key === 'ArrowLeft' || key === 'a') { moveCursor(garden, -1, 0); return 'move'; }
  if (key === 'ArrowRight' || key === 'd') { moveCursor(garden, 1, 0); return 'move'; }
  if (key === 'ArrowUp') { moveCursor(garden, 0, -1); return 'move'; }
  if (key === 'ArrowDown') { moveCursor(garden, 0, 1); return 'move'; }
  if (key === 'Enter' || key === ' ') return 'apply';
  if (key === 'n' || key === 'N') return 'endDay';
  if (key === 's' || key === 'S') return 'sell';
  return null;
}

export function attachInput(canvas, handlers) {
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    handlers.onClick(x, y);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key.startsWith('Arrow')) event.preventDefault();
    handlers.onKey(event.key);
  });
}
