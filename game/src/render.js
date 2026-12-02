// Sunpatch Rows drawing: beds and crops, the watering can in hand, the
// season calendar, seed and harvest inventory, title and season-end screens.

import {
  BED_COLS, BED_GAP_Y, BED_ROWS, BED_X, BED_Y, CAN_CAPACITY, CROPS, FESTIVAL_DAYS,
  FONT_BIG, FONT_MID, FONT_SMALL, FONT_TINY, FONT_TITLE, GOAL_COINS, PALETTE,
  PANEL_W, PANEL_X, PLOT_GAP_X, PLOT_H, PLOT_W, SEASON_DAYS, STAGE_H, STAGE_NAMES, STAGE_W,
} from './config.js';
import { binValue, cropById, isFestivalDay, isRipe, plotStage, weatherToday, weatherTomorrow } from './garden.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

export function plotRect(index) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  return {
    x: BED_X + col * (PLOT_W + PLOT_GAP_X),
    y: BED_Y + row * (PLOT_H + BED_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function seedButtonRect(cropIndex) {
  return { x: PANEL_X + 16, y: 300 + cropIndex * 44, w: 252, h: 38 };
}

export function buyButtonRect(cropIndex) {
  return { x: PANEL_X + 276, y: 300 + cropIndex * 44, w: 140, h: 38 };
}

export function toolButtonRect(toolIndex) {
  return { x: PANEL_X + 16 + toolIndex * 104, y: 492, w: 96, h: 42 };
}

export function endDayButtonRect() {
  return { x: PANEL_X + 16, y: 546, w: 196, h: 46 };
}

export function sellButtonRect() {
  return { x: PANEL_X + 220, y: 546, w: 196, h: 46 };
}

export function pumpRect() {
  return { x: 36, y: 648, w: 220, h: 52 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSkyAndGrass(ctx, garden) {
  ctx.fillStyle = PALETTE.sky;
  ctx.fillRect(0, 0, STAGE_W, 96);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 96, STAGE_W, STAGE_H - 96);
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % STAGE_W;
    const y = 110 + ((i * 97) % 580);
    ctx.fillRect(x, y, 26, 5);
  }
  // Sun or rain cloud follows today's weather.
  const weather = weatherToday(garden);
  if (weather === 'rain') {
    ctx.fillStyle = '#90a4ae';
    ctx.beginPath(); ctx.ellipse(742, 42, 58, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.water; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(706 + i * 15, 62);
      ctx.lineTo(700 + i * 15, 80);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath(); ctx.arc(742, 46, 28, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffb300'; ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(742 + Math.cos(a) * 36, 46 + Math.sin(a) * 36);
      ctx.lineTo(742 + Math.cos(a) * 47, 46 + Math.sin(a) * 47);
      ctx.stroke();
    }
  }
}

function drawTopBar(ctx, garden) {
  ctx.fillStyle = PALETTE.ink;
  ctx.font = FONT_BIG;
  ctx.textAlign = 'left';
  ctx.fillText('Sunpatch Rows', 36, 52);
  ctx.font = FONT_MID;
  const weatherLabel = { sun: 'Sunny', cloud: 'Cloudy', rain: 'Rainy' }[weatherToday(garden)];
  const tomorrow = weatherTomorrow(garden);
  const tomorrowLabel = tomorrow ? { sun: 'sun', cloud: 'cloud', rain: 'rain' }[tomorrow] : '—';
  ctx.fillText(`Day ${garden.day} of ${SEASON_DAYS} · ${weatherLabel} (tomorrow: ${tomorrowLabel})`, 36, 82);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = FONT_BIG;
  ctx.fillText(`● ${garden.coins} coins`, 1010, 52);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = FONT_MID;
  ctx.fillText(`Goal ${GOAL_COINS} by day ${SEASON_DAYS}`, 1010, 82);
  ctx.textAlign = 'left';
}

function drawCropAtStage(ctx, crop, stage, cx, baseY, wilted) {
  const leaf = wilted ? '#8d6e63' : crop.leaf;
  const droop = wilted ? 10 : 0;
  ctx.strokeStyle = leaf;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  if (stage === 0) {
    ctx.fillStyle = '#5d4037';
    ctx.beginPath(); ctx.ellipse(cx, baseY - 4, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(cx, baseY - 10, 5, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const height = 22 + stage * 16;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - height + droop);
  ctx.stroke();
  ctx.fillStyle = leaf;
  const leafCount = stage + 1;
  for (let i = 0; i < leafCount; i++) {
    const ly = baseY - 12 - i * 13 + droop;
    const dir = i % 2 === 0 ? -1 : 1;
    ctx.beginPath();
    ctx.ellipse(cx + dir * 16, ly, 15, 7, dir * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 3) {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(cx, baseY - height - 4 + droop, stage === 4 ? 13 : 7, 0, Math.PI * 2); ctx.fill();
    if (stage === 4) {
      ctx.beginPath(); ctx.arc(cx - 16, baseY - height + 8 + droop, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 16, baseY - height + 8 + droop, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff8e1'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, baseY - height - 4 + droop, 16, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

function drawBedPlot(ctx, garden, index) {
  const plot = garden.plots[index];
  const r = plotRect(index);
  ctx.fillStyle = PALETTE.bedWood;
  roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 10); ctx.fill();
  ctx.fillStyle = plot.moisture >= 2 ? PALETTE.soilWet : PALETTE.soilDry;
  roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + i * 36);
    ctx.lineTo(r.x + r.w - 10, r.y + i * 36);
    ctx.stroke();
  }
  if (plot.cropId) {
    const crop = cropById(plot.cropId);
    const stage = plotStage(plot);
    for (let s = 0; s < 3; s++) {
      drawCropAtStage(ctx, crop, stage, r.x + 42 + s * 48, r.y + r.h - 34, plot.wilted);
    }
    ctx.fillStyle = '#fff8e1';
    ctx.font = FONT_TINY;
    ctx.textAlign = 'center';
    const label = plot.wilted ? `${crop.name} · WILTED` : `${crop.name} · ${STAGE_NAMES[stage]}`;
    ctx.fillText(label, r.x + r.w / 2, r.y + 20);
    ctx.textAlign = 'left';
    if (isRipe(plot) && !plot.wilted) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = FONT_MID;
      ctx.textAlign = 'center';
      ctx.fillText('RIPE!', r.x + r.w / 2, r.y + 42);
      ctx.textAlign = 'left';
    }
  } else {
    ctx.fillStyle = 'rgba(255,248,225,0.75)';
    ctx.font = FONT_SMALL;
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', r.x + r.w / 2, r.y + r.h / 2);
    ctx.textAlign = 'left';
  }
  // Moisture pips along the bottom edge.
  for (let m = 0; m < 3; m++) {
    ctx.fillStyle = m < plot.moisture ? PALETTE.water : 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(r.x + 18 + m * 16, r.y + r.h - 12, 5, 0, Math.PI * 2); ctx.fill();
  }
  if (garden.cursor === index) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    roundRect(ctx, r.x - 10, r.y - 10, r.w + 20, r.h + 20, 12); ctx.stroke();
  }
}

// The watering can in hand: drawn tilted over the cursor plot, droplets
// falling, with its remaining water shown beside it.
function drawWateringCanInHand(ctx, garden) {
  const r = plotRect(garden.cursor);
  const cx = r.x + r.w - 26;
  const cy = r.y + 6;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#26a69a';
  roundRect(ctx, -26, -16, 52, 36, 8); ctx.fill();
  ctx.fillStyle = '#00897b';
  ctx.beginPath();
  ctx.moveTo(-26, 2); ctx.lineTo(-52, 14); ctx.lineTo(-48, 22); ctx.lineTo(-26, 12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#00695c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(2, -20, 16, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = PALETTE.water;
  roundRect(ctx, -22, 6, 44, 8, 4); ctx.fill();
  ctx.restore();
  if (garden.tool === 'water') {
    ctx.fillStyle = PALETTE.water;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(cx - 44 + i * 9, cy + 34 + (i % 2) * 10, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = FONT_TINY;
  ctx.fillText(`can ${garden.canWater}/${CAN_CAPACITY}`, cx - 30, cy + 64);
}

function drawPump(ctx, garden) {
  const r = pumpRect();
  ctx.fillStyle = '#546e7a';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = FONT_MID;
  ctx.textAlign = 'center';
  ctx.fillText(`Pump — refill can (${garden.canWater}/${CAN_CAPACITY})`, r.x + r.w / 2, r.y + 33);
  ctx.textAlign = 'left';
}

function drawCalendar(ctx, garden) {
  const x = PANEL_X + 16;
  const y = 142;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = FONT_MID;
  ctx.fillText(`Season calendar — Day ${garden.day}/${SEASON_DAYS}`, x, y - 10);
  const cell = 27;
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const cx = x + ((d - 1) % 14) * (cell + 3);
    const cy = y + Math.floor((d - 1) / 14) * (cell + 5);
    const past = d < garden.day;
    const today = d === garden.day;
    ctx.fillStyle = today ? PALETTE.gold : past ? '#c8b28a' : '#ffffff';
    roundRect(ctx, cx, cy, cell, cell, 5); ctx.fill();
    ctx.strokeStyle = FESTIVAL_DAYS.includes(d) ? PALETTE.accent : '#bcaaa4';
    ctx.lineWidth = FESTIVAL_DAYS.includes(d) ? 3 : 1;
    roundRect(ctx, cx, cy, cell, cell, 5); ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = FONT_TINY;
    ctx.textAlign = 'center';
    ctx.fillText(String(d), cx + cell / 2, cy + 17);
    ctx.textAlign = 'left';
    const w = garden.weather[d - 1];
    ctx.fillStyle = w === 'rain' ? PALETTE.water : w === 'sun' ? '#ffb300' : '#90a4ae';
    ctx.beginPath(); ctx.arc(cx + cell - 6, cy + 6, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = FONT_TINY;
  ctx.fillText('Orange ring = market festival (sell x2). Dot = weather.', x, y + 78);
}

function drawInventory(ctx, garden) {
  const x = PANEL_X + 16;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = FONT_MID;
  ctx.fillText('Seed bag & harvest bin', x, 246);
  ctx.font = FONT_SMALL;
  const binTotal = CROPS.reduce((sum, crop) => sum + garden.harvestBin[crop.id], 0);
  ctx.fillText(`Harvest bin: ${binTotal} item(s), worth ${binValue(garden)} coins${isFestivalDay(garden) ? ' (festival x2!)' : ''}`, x, 270);
  CROPS.forEach((crop, i) => {
    const r = seedButtonRect(i);
    const selected = garden.selectedCrop === crop.id && garden.tool === 'plant';
    ctx.fillStyle = selected ? '#ffe082' : '#ffffff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = crop.fruit; ctx.lineWidth = 3;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(r.x + 20, r.y + 19, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = FONT_SMALL;
    ctx.fillText(`${crop.name} ×${garden.seedBag[crop.id]} seeds · bin ×${garden.harvestBin[crop.id]}`, r.x + 38, r.y + 17);
    ctx.font = FONT_TINY;
    ctx.fillText(`${crop.blurb} · sells ${crop.sellPrice}`, r.x + 38, r.y + 32);
    const b = buyButtonRect(i);
    ctx.fillStyle = '#a5d6a7';
    roundRect(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = FONT_SMALL;
    ctx.textAlign = 'center';
    ctx.fillText(`Buy 3 · ${crop.seedCost * 3}`, b.x + b.w / 2, b.y + 24);
    ctx.textAlign = 'left';
  });
}

function drawToolsAndActions(ctx, garden) {
  const tools = [
    ['plant', 'Plant'], ['water', 'Water'], ['harvest', 'Harvest'], ['clear', 'Clear'],
  ];
  tools.forEach(([tool, label], i) => {
    const r = toolButtonRect(i);
    ctx.fillStyle = garden.tool === tool ? PALETTE.gold : '#ffffff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = FONT_SMALL;
    ctx.textAlign = 'center';
    ctx.fillText(label, r.x + r.w / 2, r.y + 26);
    ctx.textAlign = 'left';
  });
  const end = endDayButtonRect();
  ctx.fillStyle = '#5e35b1';
  roundRect(ctx, end.x, end.y, end.w, end.h, 10); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = FONT_MID;
  ctx.textAlign = 'center';
  ctx.fillText('End day →', end.x + end.w / 2, end.y + 30);
  const sell = sellButtonRect();
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 10); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Sell harvest · ${binValue(garden)}`, sell.x + sell.w / 2, sell.y + 30);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = FONT_SMALL;
  ctx.fillText(garden.message, PANEL_X + 16, 626);
  ctx.font = FONT_TINY;
  ctx.fillText('Keys: 1-4 seed · W water · H harvest · arrows + Enter · N end day', PANEL_X + 16, 652);
}

function drawFloaters(ctx, garden) {
  ctx.font = FONT_MID;
  ctx.textAlign = 'center';
  for (const floater of garden.floaters) {
    const r = plotRect(floater.plotIndex);
    ctx.globalAlpha = Math.max(0, 1 - floater.age / 1.6);
    ctx.fillStyle = floater.color;
    ctx.fillText(floater.text, r.x + r.w / 2, r.y + 86 - floater.age * 22);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function drawGarden(ctx, garden) {
  drawSkyAndGrass(ctx, garden);
  drawTopBar(ctx, garden);
  for (let i = 0; i < BED_ROWS * BED_COLS; i++) drawBedPlot(ctx, garden, i);
  drawWateringCanInHand(ctx, garden);
  drawPump(ctx, garden);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, PANEL_X, 104, PANEL_W, 600, 14); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 3;
  roundRect(ctx, PANEL_X, 104, PANEL_W, 600, 14); ctx.stroke();
  drawCalendar(ctx, garden);
  drawInventory(ctx, garden);
  drawToolsAndActions(ctx, garden);
  drawFloaters(ctx, garden);
  if (garden.seasonOver) drawSeasonEnd(ctx, garden);
}

export function drawTitle(ctx, garden) {
  drawGarden(ctx, garden);
  ctx.fillStyle = 'rgba(29,43,26,0.72)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = '#fff8e1';
  ctx.font = FONT_TITLE;
  ctx.textAlign = 'center';
  ctx.fillText('Sunpatch Rows', STAGE_W / 2, 250);
  ctx.font = FONT_BIG;
  ctx.fillText('Grow a fortune in one 28-day season', STAGE_W / 2, 300);
  ctx.font = FONT_MID;
  ctx.fillText('Plant seeds, water daily, harvest when RIPE, sell at the market.', STAGE_W / 2, 352);
  ctx.fillText('Fast radishes pay soon; slow pumpkins pay big. Festival days pay double!', STAGE_W / 2, 384);
  ctx.fillText(`Reach ${GOAL_COINS} coins by day ${SEASON_DAYS} to win.`, STAGE_W / 2, 416);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = FONT_BIG;
  ctx.fillText('Click or press Enter to start gardening', STAGE_W / 2, 490);
  ctx.textAlign = 'left';
}

export function drawSeasonEnd(ctx, garden) {
  ctx.fillStyle = 'rgba(29,43,26,0.78)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = '#fff8e1';
  ctx.font = FONT_TITLE;
  ctx.textAlign = 'center';
  ctx.fillText(garden.won ? 'Season Won!' : 'Season Over', STAGE_W / 2, 260);
  ctx.font = FONT_BIG;
  const finalWorth = garden.coins + binValue(garden);
  ctx.fillText(`Final worth: ${finalWorth} coins (goal ${GOAL_COINS})`, STAGE_W / 2, 330);
  ctx.font = FONT_MID;
  ctx.fillText(`Harvested ${garden.harvestedCount} crops · earned ${garden.earnedTotal} coins selling`, STAGE_W / 2, 376);
  ctx.fillText(garden.won ? 'The rows glow gold. Fine gardening!' : 'The beds rest. Try faster crops early next season.', STAGE_W / 2, 414);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = FONT_BIG;
  ctx.fillText('Click or press Enter to garden again', STAGE_W / 2, 490);
  ctx.textAlign = 'left';
}

export function drawScreen(ctx, garden, screen) {
  if (screen === SCREEN_TITLE) drawTitle(ctx, garden);
  else drawGarden(ctx, garden);
}
