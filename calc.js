/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.caCppOasCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('ca-cpp-oas: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "ca-cpp-oas-2026",
    region: "CA",
    taxYear: 2026,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Canada Revenue Agency (CRA) & Service Canada",
    officialUrl: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/canada-pension-plan-cpp/cpp-contribution-rates-maximums-exemptions.html",
    currency: "CAD",
    timeZone: "America/Toronto"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'ca-cpp-oas-state-v2',
    mirrorV2: 'ca-cpp-oas-mirror-v2',
    optIn: 'ca-cpp-oas-optin-v2',
    optInGen: 'ca-cpp-oas-optingen-v2',
    lang: 'ca-cpp-oas-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "pensionableEarningsCad": "74600.00",
  "netWorldIncomeCad": "100000.00",
  "contributorType": "employee",
  "oasThresholdYear": "tax_year_2026"
});

  const PRESETS = Object.freeze({
  "ympe74600": {
    "pensionableEarningsCad": "74600.00",
    "netWorldIncomeCad": "100000.00",
    "contributorType": "employee",
    "oasThresholdYear": "tax_year_2026"
  },
  "yampe85000": {
    "pensionableEarningsCad": "85000.00",
    "netWorldIncomeCad": "115323.00",
    "contributorType": "employee",
    "oasThresholdYear": "tax_year_2026"
  },
  "selfEmp85k": {
    "pensionableEarningsCad": "85000.00",
    "netWorldIncomeCad": "90000.00",
    "contributorType": "self_employed",
    "oasThresholdYear": "tax_year_2026"
  },
  "retiree120k": {
    "pensionableEarningsCad": "0.00",
    "netWorldIncomeCad": "120000.00",
    "contributorType": "employee",
    "oasThresholdYear": "tax_year_2026"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeCaCppOas: evaluate,
    evaluateRuntimeWithDrafts
  });
});
