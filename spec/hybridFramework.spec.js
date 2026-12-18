// spec/hybridFramework.spec.js
const { HybridJasmine } = require('../src/framework/HybridJasmine');
const { SteamCatalogService } = require('../src/services/SteamCatalogService');
const { analyzeTestSuiteStability, pearsonCorrelation } = require('../src/metrics/metricsCollector');

describe('Integración SteamFinder, Espías Avanzados y Métricas AST', () => {
  let framework;

  beforeEach(() => {
    framework = new HybridJasmine();
  });

  it('[Integración + Espías] Debe consultar juego con descuento e inyectar fallo en segunda petición API', () => {
    const steamApiSpy = framework.createAdvancedSpy(
      'fetchSortedCatalog',
      () => [
        { appId: 440, title: 'Team Fortress 2', price: 0, platform: 'Linux' },
        { appId: 1091500, title: 'Cyberpunk 2077', price: 60.0, platform: 'Windows' }
      ],
      { failOnCall: 2, errorMessage: 'HTTP 503: Steam Store API temporalmente no disponible' }
    );

    framework.registerModule('steamApi', () => ({ fetchSortedCatalog: steamApiSpy }));
    framework.registerModule('catalogService', (deps) => new SteamCatalogService(deps.steamApi));

    const { catalogService } = framework.resolveIntegration(['steamApi', 'catalogService']);

    const res = catalogService.findGameWithDiscount(1091500, 50, 'Windows');
    expect(res.found).toBeTrue();
    expect(res.game.finalPrice).toBe(30.0);
    expect(steamApiSpy.callCount()).toBe(1);

    expect(() => catalogService.findGameWithDiscount(440, 0)).toThrowError(/HTTP 503/);
  });

  it('[Métricas Calidad] Debe detectar flaky tests y calcular correlación cobertura/defectos', () => {
    let counter = 0;
    const suite = [
      {
        name: 'test_busqueda_determinista_steam',
        fn: () => {
          const svc = new SteamCatalogService({
            fetchSortedCatalog: () => [{ appId: 570, title: 'Dota 2', price: 0, platform: 'Linux' }]
          });
          if (!svc.findGameWithDiscount(570).found) throw new Error('No encontrado');
        }
      },
      {
        name: 'test_steam_wishlist_cache_flaky',
        fn: () => {
          counter++;
          if (counter % 4 === 0) throw new Error('Timeout intermitente en caché de Steam');
        }
      }
    ];

    const stability = analyzeTestSuiteStability(suite, 8);
    expect(stability[0].isFlaky).toBeFalse();
    expect(stability[1].isFlaky).toBeTrue();

    const r = pearsonCorrelation([60, 72, 84, 90, 95], [55, 69, 82, 88, 94]);
    expect(r).toBeGreaterThan(0.95);
  });
});