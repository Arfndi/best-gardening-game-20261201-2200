// Headless self-test for Sunpatch Rows (?test=1). Exercises planting,
// watering, growth stages, wilting, harvest, selling, the calendar and
// the season end through the real rules, then reports via the page title.

import {
  advanceDay, applyTool, binValue, buySeeds, createGarden, harvestPlot,
  isRipe, plantSeed, plotStage, refillCan, sellHarvest, waterPlot,
} from './garden.js';

function check(results, name, condition) {
  results.push({ name, ok: Boolean(condition) });
}

export function runSelfTest() {
  const results = [];
  const garden = createGarden(7);

  check(results, 'starts day 1 with seeds', garden.day === 1 && garden.seedBag.radish > 0);

  garden.selectedCrop = 'radish';
  check(results, 'planting consumes a seed', plantSeed(garden, 0) && garden.seedBag.radish === 5);
  check(results, 'fresh planting is stage Seed', plotStage(garden.plots[0]) === 0);
  check(results, 'cannot plant over a crop', !plantSeed(garden, 0));

  const canBefore = garden.canWater;
  check(results, 'watering drains the can and wets soil',
    waterPlot(garden, 0) && garden.canWater === canBefore - 1 && garden.plots[0].moisture >= 2);

  advanceDay(garden);
  check(results, 'calendar advances and crop sprouts',
    garden.day === 2 && plotStage(garden.plots[0]) === 1);

  waterPlot(garden, 0);
  advanceDay(garden);
  waterPlot(garden, 0);
  advanceDay(garden);
  check(results, 'watered radish ripens in 3 days', isRipe(garden.plots[0]) && plotStage(garden.plots[0]) === 4);
  check(results, 'harvest fills the bin', harvestPlot(garden, 0) && garden.harvestBin.radish === 1);
  check(results, 'bin has market value', binValue(garden) === 11);

  const coinsBefore = garden.coins;
  check(results, 'selling pays coins', sellHarvest(garden) && garden.coins === coinsBefore + 11);
  check(results, 'buying a seed pack costs coins', buySeeds(garden, 'pea') && garden.seedBag.pea === 6);

  // A neglected crop wilts after two dry days.
  garden.selectedCrop = 'pea';
  plantSeed(garden, 1);
  garden.plots[1].moisture = 0;
  advanceDay(garden);
  advanceDay(garden);
  check(results, 'dry crop wilts', garden.plots[1].wilted === true);
  garden.tool = 'clear';
  check(results, 'clearing removes a wilted crop', applyTool(garden, 1) && garden.plots[1].cropId === null);

  check(results, 'pump refills the can', refillCan(garden) && garden.canWater === 6);

  // Run out the season: the calendar must end the game.
  let guard = 0;
  while (!garden.seasonOver && guard < 40) {
    advanceDay(garden);
    guard += 1;
  }
  check(results, 'season ends after day 28', garden.seasonOver && garden.day === 28);

  const failed = results.filter((r) => !r.ok);
  return { passed: failed.length === 0, results, failed };
}

export function showSelfTestResult(documentRef) {
  const outcome = runSelfTest();
  documentRef.title = outcome.passed ? 'TEST PASS' : `TEST FAIL ${outcome.failed.map((f) => f.name).join('; ')}`;
  return outcome;
}
