// spec/binarySearchSteam.spec.js
const fc = require('fast-check');
const { binarySearchSteam } = require('../src/algorithms/binarySearchSteam');
const { HybridJasmine } = require('../src/framework/HybridJasmine');

describe('Buscador Steam (binarySearchSteam): Contracts, Property-Based & Auto-Type', () => {
  const hybrid = new HybridJasmine();

  const autoCases = hybrid.generateCasesFromSchema({
    catalog: { type: 'steamCatalog' },
    targetAppId: { type: 'positiveInt' }
  });

  autoCases.forEach((tc) => {
    it(`[Auto-Type] ${tc.description}`, () => {
      if (tc.expectError) {
        expect(() => binarySearchSteam(tc.input.catalog, tc.input.targetAppId)).toThrow();
      } else {
        expect(() => binarySearchSteam(tc.input.catalog, tc.input.targetAppId)).not.toThrow();
      }
    });
  });

  it('[Contract] Debe rechazar un catálogo de Steam desordenado o con AppIDs duplicados', () => {
    const unsortedCatalog = [
      { appId: 730, title: 'Counter-Strike 2', price: 0 },
      { appId: 570, title: 'Dota 2', price: 0 }
    ];
    expect(() => binarySearchSteam(unsortedCatalog, 570)).toThrowError(/ordenado estrictamente/);
  });

  it('[Property-Based] Invariante: todo juego existente en catálogo ordenado se encuentra en su índice exacto', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(fc.integer({ min: 1, max: 1000000 }), { minLength: 1, maxLength: 80 }),
        fc.nat(),
        (ids, seed) => {
          const sortedIds = [...ids].sort((a, b) => a - b);
          const catalog = sortedIds.map((id) => ({ appId: id, title: `SteamGame_${id}`, price: 19.99 }));
          const targetId = sortedIds[seed % sortedIds.length];

          const idx = binarySearchSteam(catalog, targetId);
          return idx >= 0 && idx < catalog.length && catalog[idx].appId === targetId;
        }
      ),
      { numRuns: 500 }
    );
  });

  it('[Property-Based] Invariante: un AppID fuera de rango superior siempre devuelve -1', () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(fc.integer({ min: 1, max: 500000 }), { minLength: 0, maxLength: 50 }),
        fc.integer({ min: 500001, max: 999999 }),
        (ids, missingAppId) => {
          const catalog = [...ids]
            .sort((a, b) => a - b)
            .map((id) => ({ appId: id, title: `SteamGame_${id}`, price: 9.99 }));
          return binarySearchSteam(catalog, missingAppId) === -1;
        }
      ),
      { numRuns: 300 }
    );
  });
});