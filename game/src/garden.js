// Sunpatch Rows rules: planting, watering, growth, harvest, market, days.

import { CAN_CAPACITY, CROPS, FESTIVAL_DAYS, GOAL_COINS, PLOT_COUNT, SEASON_DAYS, START_COINS } from './config.js';
import { rollSeasonWeather } from './random.js';

export const TOOL_PLANT = 'plant';
export const TOOL_WATER = 'water';
export const TOOL_HARVEST = 'harvest';
export const TOOL_CLEAR = 'clear';

export function cropById(cropId) {
  return CROPS.find((crop) => crop.id === cropId) || CROPS[0];
}

export function createGarden(seed = 7) {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) {
    plots.push({ cropId: null, growth: 0, moisture: 1, dryDays: 0, wilted: false });
  }
  return {
    seed,
    day: 1,
    coins: START_COINS,
    earnedTotal: 0,
    canWater: CAN_CAPACITY,
    tool: TOOL_PLANT,
    selectedCrop: 'radish',
    cursor: 0,
    plots,
    seedBag: { radish: 6, pea: 3, berry: 2, pumpkin: 1 },
    harvestBin: { radish: 0, pea: 0, berry: 0, pumpkin: 0 },
    weather: rollSeasonWeather(seed, SEASON_DAYS),
    message: 'Pick a seed, click a bed to plant. Water daily!',
    floaters: [],
    seasonOver: false,
    won: false,
    harvestedCount: 0,
  };
}

export function weatherToday(garden) {
  return garden.weather[Math.min(garden.day - 1, SEASON_DAYS - 1)];
}

export function weatherTomorrow(garden) {
  return garden.day < SEASON_DAYS ? garden.weather[garden.day] : null;
}

export function isFestivalDay(garden) {
  return FESTIVAL_DAYS.includes(garden.day);
}

// Growth stage 0..4 (Seed, Sprout, Leafy, Budding, Ripe) from growth points.
export function plotStage(plot) {
  if (!plot.cropId) return -1;
  const crop = cropById(plot.cropId);
  const ratio = plot.growth / crop.growDays;
  if (ratio >= 1) return 4;
  if (ratio >= 0.66) return 3;
  if (ratio >= 0.4) return 2;
  if (ratio > 0) return 1;
  return 0;
}

export function isRipe(plot) {
  return plotStage(plot) === 4;
}

function say(garden, text) {
  garden.message = text;
}

function addFloater(garden, plotIndex, text, color) {
  garden.floaters.push({ plotIndex, text, color, age: 0 });
}

export function plantSeed(garden, plotIndex) {
  const plot = garden.plots[plotIndex];
  if (garden.seasonOver) return false;
  if (plot.cropId) { say(garden, 'That plot is already planted.'); return false; }
  const crop = cropById(garden.selectedCrop);
  if (garden.seedBag[crop.id] <= 0) {
    say(garden, `No ${crop.name} seeds left — buy more below.`);
    return false;
  }
  garden.seedBag[crop.id] -= 1;
  plot.cropId = crop.id;
  plot.growth = 0;
  plot.dryDays = 0;
  plot.wilted = false;
  say(garden, `Planted ${crop.name}. Keep it watered!`);
  addFloater(garden, plotIndex, crop.name, '#2e7d32');
  return true;
}

export function waterPlot(garden, plotIndex) {
  const plot = garden.plots[plotIndex];
  if (garden.seasonOver) return false;
  if (garden.canWater <= 0) {
    say(garden, 'The can is empty — click the pump to refill.');
    return false;
  }
  garden.canWater -= 1;
  plot.moisture = Math.min(3, plot.moisture + 2);
  plot.dryDays = 0;
  say(garden, plot.cropId ? 'Watered. The soil darkens.' : 'Watered the empty bed.');
  addFloater(garden, plotIndex, '💧 +water', '#0288d1');
  return true;
}

export function refillCan(garden) {
  garden.canWater = CAN_CAPACITY;
  say(garden, 'Watering can refilled at the pump.');
  return true;
}

export function harvestPlot(garden, plotIndex) {
  const plot = garden.plots[plotIndex];
  if (garden.seasonOver) return false;
  if (!plot.cropId) { say(garden, 'Nothing growing there.'); return false; }
  if (plot.wilted) {
    say(garden, 'That crop wilted. Clear it and replant.');
    return false;
  }
  if (!isRipe(plot)) { say(garden, 'Not ripe yet — give it more days.'); return false; }
  const crop = cropById(plot.cropId);
  garden.harvestBin[crop.id] += 1;
  garden.harvestedCount += 1;
  plot.cropId = null;
  plot.growth = 0;
  plot.dryDays = 0;
  say(garden, `Harvested ${crop.name}! Sell it from the bin.`);
  addFloater(garden, plotIndex, `+1 ${crop.name}`, '#e65100');
  return true;
}

export function clearPlot(garden, plotIndex) {
  const plot = garden.plots[plotIndex];
  if (!plot.cropId) { say(garden, 'That plot is already clear.'); return false; }
  plot.cropId = null;
  plot.growth = 0;
  plot.wilted = false;
  plot.dryDays = 0;
  say(garden, 'Cleared the plot.');
  return true;
}

export function applyTool(garden, plotIndex) {
  garden.cursor = plotIndex;
  if (garden.tool === TOOL_PLANT) return plantSeed(garden, plotIndex);
  if (garden.tool === TOOL_WATER) return waterPlot(garden, plotIndex);
  if (garden.tool === TOOL_HARVEST) return harvestPlot(garden, plotIndex);
  return clearPlot(garden, plotIndex);
}

export function buySeeds(garden, cropId) {
  const crop = cropById(cropId);
  const packCost = crop.seedCost * 3;
  if (garden.coins < packCost) {
    say(garden, `A 3-pack of ${crop.name} costs ${packCost} coins.`);
    return false;
  }
  garden.coins -= packCost;
  garden.seedBag[crop.id] += 3;
  say(garden, `Bought 3 ${crop.name} seeds for ${packCost}.`);
  return true;
}

export function sellHarvest(garden) {
  const multiplier = isFestivalDay(garden) ? 2 : 1;
  let total = 0;
  for (const crop of CROPS) {
    total += garden.harvestBin[crop.id] * crop.sellPrice * multiplier;
    garden.harvestBin[crop.id] = 0;
  }
  if (total <= 0) { say(garden, 'The harvest bin is empty.'); return false; }
  garden.coins += total;
  garden.earnedTotal += total;
  say(garden, multiplier > 1 ? `Festival prices! Sold for ${total} coins.` : `Sold the harvest for ${total} coins.`);
  return true;
}

export function binValue(garden) {
  const multiplier = isFestivalDay(garden) ? 2 : 1;
  return CROPS.reduce((sum, crop) => sum + garden.harvestBin[crop.id] * crop.sellPrice * multiplier, 0);
}

// Night falls: crops drink, grow if moist, wilt if left dry; rain waters all.
export function advanceDay(garden) {
  if (garden.seasonOver) return false;
  const tonight = weatherToday(garden);
  for (const plot of garden.plots) {
    if (tonight === 'rain') plot.moisture = Math.min(3, plot.moisture + 2);
    if (!plot.cropId || plot.wilted) {
      plot.moisture = Math.max(0, plot.moisture - 1);
      continue;
    }
    const crop = cropById(plot.cropId);
    if (plot.moisture >= crop.thirst) {
      plot.growth += 1;
      plot.moisture -= crop.thirst;
      plot.dryDays = 0;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= 2) plot.wilted = true;
    }
  }
  garden.day += 1;
  if (garden.day > SEASON_DAYS) {
    garden.day = SEASON_DAYS;
    garden.seasonOver = true;
    garden.won = garden.coins + binValue(garden) >= GOAL_COINS;
    say(garden, garden.won ? 'Season complete — goal reached!' : 'Season over. The beds rest.');
  } else {
    const ripe = garden.plots.filter((plot) => isRipe(plot)).length;
    say(garden, ripe > 0 ? `Day ${garden.day}: ${ripe} crop(s) ripe for harvest!` : `Day ${garden.day} dawns over Sunpatch Rows.`);
  }
  return true;
}

export function stepFloaters(garden, dt) {
  for (const floater of garden.floaters) floater.age += dt;
  garden.floaters = garden.floaters.filter((floater) => floater.age < 1.6);
}
