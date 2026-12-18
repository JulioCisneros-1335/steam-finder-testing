// src/combinatorial/ipogGenerator.js
const fs = require('fs');
const path = require('path');

function exportActsModel(parameters, outputPath) {
  const lines = ['[System]', 'Name: SteamFinderSearch', '', '[Parameter]'];
  for (const [key, values] of Object.entries(parameters)) {
    lines.push(`${key} (enum) : ${values.join(', ')}`);
  }
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, lines.join('\n'), 'utf8');
}

function generatePairwiseSteam(parameters) {
  const keys = Object.keys(parameters);
  const pairsToCover = new Set();

  for (let i = 0; i < keys.length; i++) {
    for (let j = i + 1; j < keys.length; j++) {
      for (const v1 of parameters[keys[i]]) {
        for (const v2 of parameters[keys[j]]) {
          pairsToCover.add(`${keys[i]}=${v1}|${keys[j]}=${v2}`);
        }
      }
    }
  }

  const allCombinations = keys.reduce(
    (acc, k) => acc.flatMap((obj) => parameters[k].map((val) => ({ ...obj, [k]: val }))),
    [{}]
  );

  const selected = [];
  while (pairsToCover.size > 0) {
    let bestRow = null;
    let bestCovered = [];
    for (const row of allCombinations) {
      const covered = [];
      for (let i = 0; i < keys.length; i++) {
        for (let j = i + 1; j < keys.length; j++) {
          const tag = `${keys[i]}=${row[keys[i]]}|${keys[j]}=${row[keys[j]]}`;
          if (pairsToCover.has(tag)) covered.push(tag);
        }
      }
      if (covered.length > bestCovered.length) {
        bestCovered = covered;
        bestRow = row;
      }
    }
    if (!bestRow || bestCovered.length === 0) break;
    selected.push(bestRow);
    bestCovered.forEach((tag) => pairsToCover.delete(tag));
  }

  return {
    cartesianTotal: allCombinations.length,
    pairwiseCount: selected.length,
    reductionPct: Number((((allCombinations.length - selected.length) / allCombinations.length) * 100).toFixed(2)),
    cases: selected
  };
}

if (require.main === module) {
  const steamParams = {
    genre: ['FPS', 'RPG', 'MOBA', 'Indie'],
    os_platform: ['Windows', 'Linux', 'macOS'],
    price_tier: ['FreeToPlay', 'Under10', 'Standard', 'AAA_Discount'],
    search_mode: ['exact_appid', 'boundary_missing']
  };
  exportActsModel(steamParams, 'reports/steam-acts-model.txt');
  const out = generatePairwiseSteam(steamParams);
  fs.writeFileSync('reports/pairwise-raw.json', JSON.stringify(out, null, 2), 'utf8');
  console.log(`ACTS/IPOG Steam: ${out.cartesianTotal} combinaciones reducidas a ${out.pairwiseCount} (${out.reductionPct}% ahorro).`);
}

module.exports = { exportActsModel, generatePairwiseSteam };