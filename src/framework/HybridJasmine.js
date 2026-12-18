// src/framework/HybridJasmine.js
const { performance } = require('perf_hooks');

class HybridJasmine {
  constructor() {
    this.modules = new Map();
    this.spies = [];
  }

  registerModule(name, factoryFn) {
    this.modules.set(name, factoryFn);
  }

  resolveIntegration(moduleNames) {
    const context = {};
    for (const name of moduleNames) {
      if (!this.modules.has(name)) {
        throw new Error(`Módulo de integración no registrado: ${name}`);
      }
      context[name] = this.modules.get(name)(context);
    }
    return context;
  }

  createAdvancedSpy(name, implementation = (...args) => args, options = {}) {
    const history = [];
    const spyFn = (...args) => {
      const t0 = performance.now();
      if (options.failOnCall && history.length + 1 === options.failOnCall) {
        const err = new Error(options.errorMessage || `Fallo simulado en API Steam (${name})`);
        history.push({ args, error: err.message, durationMs: performance.now() - t0 });
        throw err;
      }
      const output = implementation(...args);
      history.push({ args, output, durationMs: performance.now() - t0 });
      return output;
    };

    spyFn.callCount = () => history.length;
    spyFn.callsLog = () => history;
    spyFn.avgLatencyMs = () =>
      history.length ? history.reduce((sum, item) => sum + item.durationMs, 0) / history.length : 0;

    this.spies.push({ name, spyFn });
    return spyFn;
  }

  generateCasesFromSchema(schema) {
    const validInput = {};
    for (const [field, spec] of Object.entries(schema)) {
      if (spec.type === 'steamCatalog') {
        validInput[field] = [
          { appId: 10, title: 'Counter-Strike', price: 9.99 },
          { appId: 570, title: 'Dota 2', price: 0 },
          { appId: 730, title: 'Counter-Strike 2', price: 0 }
        ];
      } else if (spec.type === 'positiveInt') {
        validInput[field] = 570;
      } else if (spec.type === 'string') {
        validInput[field] = 'FPS';
      }
    }

    const generated = [
      { description: 'Caso válido generado automáticamente por esquema de tipos', input: validInput, expectError: false }
    ];

    for (const [field, spec] of Object.entries(schema)) {
      generated.push({
        description: `Fallo esperado por valor null en parámetro '${field}'`,
        input: { ...validInput, [field]: null },
        expectError: true
      });

      if (spec.type === 'steamCatalog') {
        generated.push({
          description: `Caso frontera con catálogo vacío en '${field}'`,
          input: { ...validInput, [field]: [] },
          expectError: false
        });
      }
      if (spec.type === 'positiveInt') {
        generated.push({
          description: `Fallo esperado por AppID negativo o decimal en '${field}'`,
          input: { ...validInput, [field]: -15.5 },
          expectError: true
        });
      }
    }
    return generated;
  }
}

module.exports = { HybridJasmine };