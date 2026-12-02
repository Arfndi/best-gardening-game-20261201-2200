// Seeded randomness so weather, shots and tests are repeatable.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function pickWeighted(rng, table) {
  const roll = rng();
  let acc = 0;
  for (const [value, weight] of table) {
    acc += weight;
    if (roll < acc) return value;
  }
  return table[table.length - 1][0];
}

// The whole season's weather is rolled once at planting time, so the
// calendar can honestly show tomorrow's forecast.
export function rollSeasonWeather(seed, days) {
  const rng = makeRng(seed * 7919 + 13);
  const weather = [];
  for (let day = 0; day < days; day++) {
    weather.push(pickWeighted(rng, [['sun', 0.55], ['cloud', 0.25], ['rain', 0.2]]));
  }
  return weather;
}
