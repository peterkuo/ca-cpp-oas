import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v004');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="en"[^>]*\bdata-region="CA"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msCppVal"/);
  assert.match(html, /id="msOasVal"/);
  assert.match(html, /id="msCombinedVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual en + fr + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const enKeys = Object.keys(messages.en).sort();
  const frKeys = Object.keys(messages.fr).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(frKeys, enKeys);
  assert.deepStrictEqual(zhKeys, enKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages.fr[field], `Missing fr.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.en[k] && messages.fr[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T1-URGENT statutory regression guards: 2026 CPP1 YMPE C$74,600, CPP2 YAMPE C$85,000, and OAS 15% clawback above C$95,323', () => {
  const c50k = calc.computeCaCppOas({ ...BASE_DEFAULTS, pensionableEarningsCad: '50000.00' }, { evaluationDate: '2026-06-01' });
  assert.equal(c50k.ok, true);
  assert.equal(c50k.cpp1Cad, 276675, 'C$50,000 earnings must yield CPP1 C$2,766.75');
  assert.equal(c50k.cpp2Cad, 0);

  const cYmpe = calc.computeCaCppOas({ ...BASE_DEFAULTS, pensionableEarningsCad: '74600.00' }, { evaluationDate: '2026-06-01' });
  assert.equal(cYmpe.ok, true);
  assert.equal(cYmpe.cpp1Cad, 423045, 'C$74,600 exact 2026 YMPE must yield CPP1 max C$4,230.45');
  assert.equal(cYmpe.cpp2Cad, 0);
  assert.equal(cYmpe.totalCppCad, 423045);

  const cYampe = calc.computeCaCppOas({ ...BASE_DEFAULTS, pensionableEarningsCad: '85000.00' }, { evaluationDate: '2026-06-01' });
  assert.equal(cYampe.ok, true);
  assert.equal(cYampe.cpp1Cad, 423045);
  assert.equal(cYampe.cpp2Cad, 41600, 'C$85,000 exact 2026 YAMPE must yield CPP2 max C$416.00');
  assert.equal(cYampe.totalCppCad, 464645);

  const cOasHigh = calc.computeCaCppOas({ ...BASE_DEFAULTS, netWorldIncomeCad: '115323.00' }, { evaluationDate: '2026-06-01' });
  assert.equal(cOasHigh.ok, true);
  assert.equal(cOasHigh.oasClawbackCad, 300000, 'C$115,323 net income must yield C$3,000.00 OAS clawback');

  const cOasZero = calc.computeCaCppOas({ ...BASE_DEFAULTS, netWorldIncomeCad: '90000.00' }, { evaluationDate: '2026-06-01' });
  assert.equal(cOasZero.ok, true);
  assert.equal(cOasZero.oasClawbackCad, 0, 'C$90,000 <= C$95,323 must yield C$0 OAS clawback');
});

test('All 34 independent-hand-calculation Oracles match BOTH computeCaCppOas AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeCaCppOas(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3-decimal CAD, negative values, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, pensionableEarningsCad: '' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, pensionableEarningsCad: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, pensionableEarningsCad: '10000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, pensionableEarningsCad: '74,600.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, pensionableEarningsCad: '50000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, netWorldIncomeCad: '' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, netWorldIncomeCad: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, netWorldIncomeCad: '10000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, netWorldIncomeCad: '100,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, netWorldIncomeCad: '95323.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, contributorType: 'employer' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, oasThresholdYear: 'tax_year_2024' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2025-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeCaCppOas(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('ca-cpp-oas', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/ca-cpp-oas/');
  assert.equal(shell.getCleanShareUrl('ca-cpp-oas', { protocol: 'https:', origin: 'https://example.test', pathname: '/ca-cpp-oas/' }), 'https://example.test/ca-cpp-oas/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, contributorType: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeCaCppOas(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
