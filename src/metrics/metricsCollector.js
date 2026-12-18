// src/metrics/metricsCollector.js
const acorn = require('acorn');
const { performance } = require('perf_hooks');

function calculateCyclomaticComplexity(fnSource) {
  const ast = acorn.parse(fnSource, { ecmaVersion: 2022 });
  let complexity = 1;
  const branchingNodes = new Set([
    'IfStatement', 'ForStatement', 'ForInStatement', 'ForOfStatement',
    'WhileStatement', 'DoWhileStatement', 'ConditionalExpression',
    'CatchClause', 'SwitchCase'
  ]);

  function traverse(node) {
    if (!node || typeof node !== 'object') return;
    if (branchingNodes.has(node.type)) complexity++;
    if (node.type === 'LogicalExpression' && (node.operator === '&&' || node.operator === '||')) {
      complexity++;
    }
    for (const key of Object.keys(node)) {
      const val = node[key];
      if (Array.isArray(val)) val.forEach(traverse);
      else traverse(val);
    }
  }
  traverse(ast);
  return complexity;
}

function analyzeTestSuiteStability(tests, runs = 10) {
  return tests.map((t) => {
    let passed = 0;
    const times = [];
    for (let i = 0; i < runs; i++) {
      const start = performance.now();
      try {
        t.fn();
        passed++;
      } catch (_) {}
      times.push(performance.now() - start);
    }
    const meanMs = times.reduce((a, b) => a + b, 0) / runs;
    const stdDevMs = Math.sqrt(times.reduce((a, b) => a + Math.pow(b - meanMs, 2), 0) / runs);
    const passRate = passed / runs;

    return {
      testName: t.name,
      cyclomaticComplexity: calculateCyclomaticComplexity(t.fn.toString()),
      passRate: Number(passRate.toFixed(2)),
      isFlaky: passRate > 0 && passRate < 1,
      meanExecutionMs: Number(meanMs.toFixed(4)),
      stdDevMs: Number(stdDevMs.toFixed(4))
    };
  });
}

function pearsonCorrelation(coverageArr, defectsArr) {
  const n = coverageArr.length;
  const meanX = coverageArr.reduce((a, b) => a + b, 0) / n;
  const meanY = defectsArr.reduce((a, b) => a + b, 0) / n;
  let num = 0, denX = 0, denY = 0;
  for (let i = 0; i < n; i++) {
    num += (coverageArr[i] - meanX) * (defectsArr[i] - meanY);
    denX += Math.pow(coverageArr[i] - meanX, 2);
    denY += Math.pow(defectsArr[i] - meanY, 2);
  }
  return Number((num / Math.sqrt(denX * denY)).toFixed(4));
}

module.exports = { calculateCyclomaticComplexity, analyzeTestSuiteStability, pearsonCorrelation };