// Tests for the risk scoring and forecast logic in index.html.
// It loads the scoring functions straight from index.html, so the tests
// always match the app. Run:  node test_scoring.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const start = html.indexOf('/* ---- scoring ---- */');
const end = html.indexOf('window.__score=score;');
if (start < 0 || end < 0) throw new Error('Scoring block not found in index.html');
const score = new Function(html.slice(start, end) + '\nreturn score;')();

const normal = { hr: 76, sbp: 124, spo2: 97, temp: 36.8, glu: 110, rr: 16 };
let passed = 0;
function t(name, fn) {
  try { fn(); passed++; console.log('  ok  ' + name); }
  catch (e) { console.error('FAIL  ' + name + '\n      ' + e.message); process.exitCode = 1; }
}

t('normal vitals are stable with score 0', () => {
  const s = score(normal);
  assert.strictEqual(s.total, 0);
  assert.strictEqual(s.level, 'stable');
});

t('SpO2 bands: 96+ =0, 94-95 =1, 92-93 =2, below 92 =3', () => {
  assert.strictEqual(score({ ...normal, spo2: 96 }).parts.spo2, 0);
  assert.strictEqual(score({ ...normal, spo2: 94 }).parts.spo2, 1);
  assert.strictEqual(score({ ...normal, spo2: 92 }).parts.spo2, 2);
  assert.strictEqual(score({ ...normal, spo2: 91 }).parts.spo2, 3);
});

t('a single red (3) parameter makes the patient "medium"', () => {
  const s = score({ ...normal, spo2: 88 });
  assert.strictEqual(s.total, 3);
  assert.strictEqual(s.level, 'medium');
});

t('total of 5 or more is "medium"', () => {
  const s = score({ ...normal, hr: 115, temp: 38.5, spo2: 94, sbp: 105 });
  assert.ok(s.total >= 5 && s.total < 7, 'total was ' + s.total);
  assert.strictEqual(s.level, 'medium');
});

t('total of 7 or more is "high"', () => {
  const s = score({ hr: 132, sbp: 95, spo2: 90, temp: 39.5, glu: 120, rr: 26 });
  assert.ok(s.total >= 7, 'total was ' + s.total);
  assert.strictEqual(s.level, 'high');
});

t('missing respiratory rate scores 0 (patients without a device)', () => {
  assert.strictEqual(score({ ...normal, rr: null }).parts.rr, 0);
});

t('very low and very high glucose both raise the score', () => {
  assert.ok(score({ ...normal, glu: 50 }).parts.glu === 3);
  assert.ok(score({ ...normal, glu: 320 }).parts.glu === 3);
  assert.ok(score({ ...normal, glu: 90 }).parts.glu === 0);
});

t('score has one part per vital and total equals their sum', () => {
  const s = score({ hr: 120, sbp: 100, spo2: 93, temp: 38.4, glu: 260, rr: 22 });
  const sum = Object.values(s.parts).reduce((a, b) => a + b, 0);
  assert.deepStrictEqual(Object.keys(s.parts).sort(), ['glu', 'hr', 'rr', 'sbp', 'spo2', 'temp']);
  assert.strictEqual(s.total, sum);
});

console.log('\n' + passed + ' tests passed');
