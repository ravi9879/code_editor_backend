export function analyzeCode(code, language) {
  const lines = code.split('\n');
  const pythonLoopLines = language === 'python'
    ? [...code.matchAll(/^(\s*)(?:for\b.*\bin\b|while\b.*:)/gm)]
    : [];
  const nestedLoopMatch = language === 'python'
    ? pythonLoopLines.some((match, index) =>
      pythonLoopLines.slice(index + 1).some((nextMatch) =>
        nextMatch[1].length > match[1].length,
      ),
    )
    : code.match(/\b(for|while)\s*\([^)]*\)[^{]*\{[\s\S]{0,1200}?\b(for|while)\s*\(/);
  const loopCount = language === 'python'
    ? pythonLoopLines.length
    : (code.match(/\b(for|while)\s*\(/g) || []).length;
  const issues = [];

  if (nestedLoopMatch) {
    const offset = language === 'python'
      ? code.indexOf(pythonLoopLines[0][0])
      : code.indexOf(nestedLoopMatch[0]);
    issues.push({
      severity: 'high',
      title: 'Nested iteration detected',
      detail: 'The inner loop may run for each item in the outer loop, giving this section quadratic runtime.',
      line: code.slice(0, offset).split('\n').length,
    });
  }
  const consoleIndex = code.search(/\bconsole\.(log|debug)\s*\(/);
  if (consoleIndex >= 0) {
    issues.push({
      severity: 'low',
      title: 'Debug output in source',
      detail: 'Remove or replace console output before shipping production code.',
      line: code.slice(0, consoleIndex).split('\n').length,
    });
  }
  if (/\beval\s*\(/.test(code)) {
    const index = code.search(/\beval\s*\(/);
    issues.push({
      severity: 'high',
      title: 'Dynamic code evaluation',
      detail: 'Evaluating generated strings can introduce security and debugging risks.',
      line: code.slice(0, index).split('\n').length,
    });
  }
  if (/\.push\s*\(/.test(code) && nestedLoopMatch) {
    const index = code.search(/\.push\s*\(/);
    issues.push({
      severity: 'medium',
      title: 'Repeated results may be collected',
      detail: 'Check whether repeated matches should be deduplicated before adding them to the result.',
      line: code.slice(0, index).split('\n').length,
    });
  }
  if (!issues.length) {
    issues.push({ severity: 'good', title: 'No obvious issues found', detail: 'The current heuristic checks did not flag anything in this snippet.', line: 1 });
  }

  const time = nestedLoopMatch ? 'O(n²)' : loopCount ? 'O(n)' : 'O(1)';
  const space = /\[\]|new Set|new Map|new Array/.test(code) ? 'O(n)' : 'O(1)';
  const score = Math.min(96, Math.max(12, (nestedLoopMatch ? 62 : loopCount ? 34 : 13) + issues.filter((item) => item.severity === 'high').length * 10 + Math.max(0, lines.length - 20)));
  const suggestions = nestedLoopMatch
    ? [
        { title: 'Track seen values', body: 'A Set can detect repeated values in one pass, reducing the main operation from quadratic to linear time.', code: 'const seen = new Set();\nconst duplicates = new Set();\nfor (const value of values) {\n  if (seen.has(value)) duplicates.add(value);\n  seen.add(value);\n}' },
        { title: 'Skip reverse comparisons', body: 'When comparing pairs, begin the inner loop at i + 1 so each pair is visited only once.', code: 'for (let j = i + 1; j < values.length; j++) {' },
      ]
    : [
        { title: 'Test edge cases', body: 'Add a test for empty input and one-item input to make boundary behavior explicit.', code: 'if (values.length === 0) return [];'},
        { title: 'Document the contract', body: `Clarify expected input and output for this ${language} function.`, code: '/** Describe expected input and return value. */' },
      ];

  return {
    complexity: { time, space, score },
    issues,
    suggestions,
    disclaimer: 'Heuristic static analysis only; this is not generated AI advice or a formal complexity proof.',
  };
}
