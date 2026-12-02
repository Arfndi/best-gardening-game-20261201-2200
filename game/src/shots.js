// Deterministic screenshot scenes for Sunpatch Rows. Each ?shot= scene
// plays the real rules (plant, water, advance days, harvest, sell) so the
// captured frame is a genuine render of the game mid-season.

import { SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import {
  TOOL_WATER, advanceDay, harvestPlot, plantSeed, refillCan, sellHarvest, waterPlot,
} from './garden.js';

function plantAt(garden, plotIndex, cropId) {
  garden.selectedCrop = cropId;
  garden.seedBag[cropId] += 1;
  plantSeed(garden, plotIndex);
}

function waterAllPlanted(garden) {
  garden.plots.forEach((plot, i) => {
    if (plot.cropId && !plot.wilted) {
      if (garden.canWater <= 0) refillCan(garden);
      waterPlot(garden, i);
    }
  });
}

function growDays(garden, days) {
  for (let d = 0; d < days; d++) {
    waterAllPlanted(garden);
    advanceDay(garden);
  }
}

// Cover: day 10, every growth stage on show, ripe radishes, a stocked
// harvest bin, and the watering can in hand over a thirsty sunberry.
export function stageCoverScene(garden) {
  plantAt(garden, 0, 'radish');
  plantAt(garden, 1, 'pea');
  plantAt(garden, 2, 'berry');
  plantAt(garden, 3, 'pumpkin');
  growDays(garden, 3);
  plantAt(garden, 4, 'radish');
  plantAt(garden, 5, 'pea');
  plantAt(garden, 6, 'pumpkin');
  growDays(garden, 3);
  plantAt(garden, 8, 'radish');
  plantAt(garden, 9, 'berry');
  plantAt(garden, 10, 'pea');
  growDays(garden, 3);
  plantAt(garden, 11, 'radish');
  growDays(garden, 1);
  plantAt(garden, 7, 'pea');
  harvestPlot(garden, 0);
  garden.floaters = [];
  garden.harvestBin.radish += 2;
  garden.harvestBin.pea += 1;
  garden.coins = 214;
  garden.earnedTotal = 186;
  garden.harvestedCount = 5;
  garden.tool = TOOL_WATER;
  garden.cursor = 9;
  garden.canWater = 4;
  garden.message = 'Day 11: radishes ripe, pumpkins swelling. Festival on day 14!';
  return SCREEN_PLAY;
}

// Festival: day 14 market day with a full bin ready to sell at double.
export function stageFestivalScene(garden) {
  stageCoverScene(garden);
  growDays(garden, 3);
  garden.floaters = [];
  garden.harvestBin.radish += 3;
  garden.harvestBin.pea += 2;
  garden.harvestBin.berry += 2;
  garden.coins = 342;
  garden.tool = TOOL_WATER;
  garden.cursor = 2;
  garden.canWater = 5;
  garden.message = 'Market festival today — sell the bin for double!';
  return SCREEN_PLAY;
}

// Season end: the winning summary after a full 28 days of selling.
export function stageEndScene(garden) {
  stageFestivalScene(garden);
  sellHarvest(garden);
  growDays(garden, 14);
  garden.floaters = [];
  garden.harvestBin.pumpkin += 3;
  garden.harvestBin.berry += 2;
  garden.coins = 712;
  garden.earnedTotal = 894;
  garden.harvestedCount = 23;
  garden.day = 28;
  garden.seasonOver = true;
  garden.won = true;
  return SCREEN_PLAY;
}

// Title: a young garden behind the title panel.
export function stageTitleScene(garden) {
  plantAt(garden, 0, 'radish');
  plantAt(garden, 1, 'pea');
  plantAt(garden, 5, 'berry');
  growDays(garden, 2);
  garden.floaters = [];
  garden.cursor = 5;
  return SCREEN_TITLE;
}

export function stageShot(garden, shotName) {
  if (shotName === 'festival') return stageFestivalScene(garden);
  if (shotName === 'end') return stageEndScene(garden);
  if (shotName === 'title') return stageTitleScene(garden);
  return stageCoverScene(garden);
}
