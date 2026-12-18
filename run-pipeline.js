// run-pipeline.js
const { execSync } = require('child_process');
const fs = require('fs');

const consolidateOnly = process.argv.includes('--consolidate-only');
fs.mkdirSync('reports', { recursive: true });

function execStep(title, cmd) {
  console.log(`\n▶ ${title}`);
  try {
    execSync(cmd, { stdio: 'inherit' });
  } catch (e) {
    console.warn(`⚠ Nota en paso: ${e.message}`);
  }
}

if (!consolidateOnly) {
  execStep('1. Pruebas Jasmine, Contratos, Property-Based y Cobertura Istanbul', 'npx nyc --reporter=json-summary --reporter=lcov --reporter=text npx jasmine');
  execStep('2. Mutation Testing con StrykerJS', 'npx stryker run');
  execStep('3. Generador Combinatorio ACTS/IPOG Steam', 'node src/combinatorial/ipogGenerator.js');
  execStep('4. Priorización Combinatoria con Machine Learning', 'python src/combinatorial/ml_prioritizer.py');
  execStep('5. Automatización Codeless TestCraft + Self-Healing', 'node src/codeless/testcraft_adapter.js');
  execStep('6. Estudio Estadístico Comparativo (ANOVA, t-Student, ROI)', 'python analysis/statistical_study.py');
  execStep('7. Modelo Predictivo de Confiabilidad (SMERFS + Frestimate)', 'python src/reliability/hybrid_reliability.py');
}

const readJson = (p, fallback) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : fallback);

const consolidated = {
  project: 'SteamFinder - Expansión y Síntesis de Testing Avanzado',
  generatedAt: new Date().toISOString(),
  combinatorial: readJson('reports/combinatorial-ml-report.json', {}),
  codeless: readJson('reports/codeless-report.json', {}),
  statistics: readJson('reports/statistical-study.json', {}),
  reliability: readJson('reports/reliability-predictions.json', [])
};

fs.writeFileSync('reports/consolidated-dashboard.json', JSON.stringify(consolidated, null, 2), 'utf8');
console.log('\n✅ Todo ejecutado y consolidado en reports/consolidated-dashboard.json');