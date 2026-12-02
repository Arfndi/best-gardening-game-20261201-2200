// Sunpatch Rows boot: screen flow, click and key handling, render loop.

import { soundCoins, soundHarvest, soundNewDay, soundPlant, soundWater } from './audio.js';
import {
  TOOL_HARVEST, TOOL_PLANT, TOOL_WATER, advanceDay, applyTool, buySeeds,
  createGarden, refillCan, sellHarvest, stepFloaters,
} from './garden.js';
import { attachInput, keyAction, panelActionAtPoint, plotAtPoint } from './input.js';
import { SCREEN_PLAY, SCREEN_TITLE, drawScreen } from './render.js';
import { showSelfTestResult } from './selftest.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('garden-canvas');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);

let garden = createGarden(7);
let screen = SCREEN_TITLE;

function startSeason() {
  garden = createGarden(7);
  screen = SCREEN_PLAY;
}

function soundForTool(tool) {
  if (tool === TOOL_PLANT) soundPlant();
  else if (tool === TOOL_WATER) soundWater();
  else if (tool === TOOL_HARVEST) soundHarvest();
}

function handleClick(x, y) {
  if (screen === SCREEN_TITLE) { startSeason(); return; }
  if (garden.seasonOver) { startSeason(); return; }
  const plotIndex = plotAtPoint(x, y);
  if (plotIndex >= 0) {
    if (applyTool(garden, plotIndex)) soundForTool(garden.tool);
    return;
  }
  const action = panelActionAtPoint(x, y);
  if (!action) return;
  if (action.kind === 'seed') {
    garden.selectedCrop = action.cropId;
    garden.tool = TOOL_PLANT;
  } else if (action.kind === 'buy') {
    if (buySeeds(garden, action.cropId)) soundCoins();
  } else if (action.kind === 'tool') {
    garden.tool = action.tool;
  } else if (action.kind === 'pump') {
    refillCan(garden);
    soundWater();
  } else if (action.kind === 'sell') {
    if (sellHarvest(garden)) soundCoins();
  } else if (action.kind === 'endDay') {
    if (advanceDay(garden)) soundNewDay();
  }
}

function handleKey(key) {
  if (screen === SCREEN_TITLE) {
    if (key === 'Enter' || key === ' ') startSeason();
    return;
  }
  if (garden.seasonOver) {
    if (key === 'Enter' || key === ' ') startSeason();
    return;
  }
  const action = keyAction(garden, key);
  if (action === 'apply') {
    if (applyTool(garden, garden.cursor)) soundForTool(garden.tool);
  } else if (action === 'endDay') {
    if (advanceDay(garden)) soundNewDay();
  } else if (action === 'sell') {
    if (sellHarvest(garden)) soundCoins();
  }
}

attachInput(canvas, { onClick: handleClick, onKey: handleKey });

if (params.has('test')) {
  showSelfTestResult(document);
  screen = SCREEN_PLAY;
} else if (params.has('shot')) {
  screen = stageShot(garden, params.get('shot'));
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  stepFloaters(garden, dt);
  drawScreen(ctx, garden, screen);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
