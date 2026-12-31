'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ca-cpp-oas",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CA",
    "jurisdiction": "Canada (CRA & Service Canada)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Canada Revenue Agency (CRA) & Service Canada",
    "officialUrl": "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/canada-pension-plan-cpp/cpp-contribution-rates-maximums-exemptions.html",
    "checkedAt": "2026-12-31",
    "timeZone": "America/Toronto",
    "sources": [
      "Canada Revenue Agency (CRA) — CPP Contribution Rates, Maximums and Exemptions (2026): Basic Exemption C$3,500, YMPE C$74,600 (5.95% employee / 11.90% self-employed), YAMPE C$85,000 (4.00% employee / 8.00% self-employed).",
      "Government of Canada (Service Canada / CRA) — Old Age Security (OAS) Pension Recovery Tax: 15% of net world income exceeding C$95,323 (2026 income year) or C$93,454 (2025 income year)."
    ],
    "exclusions": [
      "Does not model Quebec Pension Plan (QPP / RRQ) rates, which differ from federal CPP.",
      "OAS recovery tax is capped in practice at the total annual OAS pension actually received; this calculator reports the statutory 15% excess-income recovery formula."
    ],
    "assumptions": [
      "All CAD amounts are computed in exact integer cents (1 CAD = 100 cents) with HALF_UP rounding to 2 decimal places.",
      "Assumes full-year CPP eligibility (ages 18–65, or 65–70 without CPT30 election) and standard non-Quebec employment or self-employment."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ca-cpp-oas-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ca2026"
    }
  ],
  "format": {
    "currency": "CAD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "pensionableEarningsCad",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "74600.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "netWorldIncomeCad",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "100000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "contributorType",
      "type": "enum",
      "options": [
        "employee",
        "self_employed"
      ],
      "default": "employee",
      "privacy": "private",
      "required": true
    },
    {
      "id": "oasThresholdYear",
      "type": "enum",
      "options": [
        "tax_year_2026",
        "tax_year_2025"
      ],
      "default": "tax_year_2026",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "ca2026": {
      "zero": "0",
      "one": "1",
      "twelve": "12",
      "fifteen": "15",
      "hundred": "100",
      "tenThousand": "10000",
      "basicExemptionCents": "350000",
      "ympe2026Cents": "7460000",
      "yampe2026Cents": "8500000",
      "validContributorTable": {
        "employee": "1",
        "self_employed": "1"
      },
      "isSelfEmployedTable": {
        "employee": "0",
        "self_employed": "1"
      },
      "cpp1RateBpsTable": {
        "employee": "595",
        "self_employed": "1190"
      },
      "cpp2RateBpsTable": {
        "employee": "400",
        "self_employed": "800"
      },
      "validOasYearTable": {
        "tax_year_2026": "1",
        "tax_year_2025": "1"
      },
      "oasThresholdCentsTable": {
        "tax_year_2026": "9532300",
        "tax_year_2025": "9345400"
      }
    }
  },
  "nodes": [
    {
      "id": "guardEarnings",
      "op": "round.clamp",
      "args": [
        "$in.pensionableEarningsCad"
      ],
      "hardMin": "0",
      "hardMax": "1000000000",
      "errorField": "pensionableEarningsCad"
    },
    {
      "id": "guardNetIncome",
      "op": "round.clamp",
      "args": [
        "$in.netWorldIncomeCad"
      ],
      "hardMin": "0",
      "hardMax": "1000000000",
      "errorField": "netWorldIncomeCad"
    },
    {
      "id": "contribValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validContributorTable",
        "$in.contributorType"
      ]
    },
    {
      "id": "guardContributor",
      "op": "round.clamp",
      "args": [
        "$n.contribValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "contributorType"
    },
    {
      "id": "oasYearValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validOasYearTable",
        "$in.oasThresholdYear"
      ]
    },
    {
      "id": "guardOasYear",
      "op": "round.clamp",
      "args": [
        "$n.oasYearValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "oasThresholdYear"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "isSelfEmpNum",
      "op": "lookup.exact",
      "args": [
        "$p.isSelfEmployedTable",
        "$in.contributorType"
      ],
      "requires": [
        "$n.guardContributor"
      ]
    },
    {
      "id": "isSelfEmployed",
      "op": "logic.eq",
      "args": [
        "$n.isSelfEmpNum",
        "$p.one"
      ]
    },
    {
      "id": "cpp1RateBps",
      "op": "lookup.exact",
      "args": [
        "$p.cpp1RateBpsTable",
        "$in.contributorType"
      ],
      "requires": [
        "$n.guardContributor"
      ]
    },
    {
      "id": "cpp2RateBps",
      "op": "lookup.exact",
      "args": [
        "$p.cpp2RateBpsTable",
        "$in.contributorType"
      ],
      "requires": [
        "$n.guardContributor"
      ]
    },
    {
      "id": "earningsCappedYmpe",
      "op": "math.min",
      "args": [
        "$in.pensionableEarningsCad",
        "$p.ympe2026Cents"
      ],
      "requires": [
        "$n.guardEarnings"
      ]
    },
    {
      "id": "cpp1MinusExemption",
      "op": "math.sub",
      "args": [
        "$n.earningsCappedYmpe",
        "$p.basicExemptionCents"
      ]
    },
    {
      "id": "cpp1PensionableCad",
      "op": "math.max",
      "args": [
        "$n.cpp1MinusExemption",
        "$p.zero"
      ]
    },
    {
      "id": "cpp1Cad",
      "op": "math.mulDivRound",
      "args": [
        "$n.cpp1PensionableCad",
        "$n.cpp1RateBps",
        "$p.tenThousand"
      ]
    },
    {
      "id": "earningsCappedYampe",
      "op": "math.min",
      "args": [
        "$in.pensionableEarningsCad",
        "$p.yampe2026Cents"
      ],
      "requires": [
        "$n.guardEarnings"
      ]
    },
    {
      "id": "cpp2MinusYmpe",
      "op": "math.sub",
      "args": [
        "$n.earningsCappedYampe",
        "$p.ympe2026Cents"
      ]
    },
    {
      "id": "cpp2PensionableCad",
      "op": "math.max",
      "args": [
        "$n.cpp2MinusYmpe",
        "$p.zero"
      ]
    },
    {
      "id": "cpp2Cad",
      "op": "math.mulDivRound",
      "args": [
        "$n.cpp2PensionableCad",
        "$n.cpp2RateBps",
        "$p.tenThousand"
      ]
    },
    {
      "id": "totalCppCad",
      "op": "math.add",
      "args": [
        "$n.cpp1Cad",
        "$n.cpp2Cad"
      ]
    },
    {
      "id": "employerCppMatchCad",
      "op": "logic.if",
      "args": [
        "$n.isSelfEmployed",
        "$n.zeroVal",
        "$n.totalCppCad"
      ]
    },
    {
      "id": "oasThresholdRaw",
      "op": "lookup.exact",
      "args": [
        "$p.oasThresholdCentsTable",
        "$in.oasThresholdYear"
      ],
      "requires": [
        "$n.guardOasYear"
      ]
    },
    {
      "id": "oasThresholdCad",
      "op": "math.add",
      "args": [
        "$n.oasThresholdRaw",
        "$p.zero"
      ]
    },
    {
      "id": "oasDiffRaw",
      "op": "math.sub",
      "args": [
        "$in.netWorldIncomeCad",
        "$n.oasThresholdCad"
      ],
      "requires": [
        "$n.guardNetIncome"
      ]
    },
    {
      "id": "oasExcessIncomeCad",
      "op": "math.max",
      "args": [
        "$n.oasDiffRaw",
        "$p.zero"
      ]
    },
    {
      "id": "oasClawbackCad",
      "op": "math.mulDivRound",
      "args": [
        "$n.oasExcessIncomeCad",
        "$p.fifteen",
        "$p.hundred"
      ]
    },
    {
      "id": "oasClawbackMonthlyCad",
      "op": "math.divRound",
      "args": [
        "$n.oasClawbackCad",
        "$p.twelve"
      ]
    },
    {
      "id": "combinedCppAndOasCad",
      "op": "math.add",
      "args": [
        "$n.totalCppCad",
        "$n.oasClawbackCad"
      ]
    },
    {
      "id": "isAtYmpeMax",
      "op": "logic.gte",
      "args": [
        "$in.pensionableEarningsCad",
        "$p.ympe2026Cents"
      ],
      "requires": [
        "$n.guardEarnings"
      ]
    },
    {
      "id": "isAtYampeMax",
      "op": "logic.gte",
      "args": [
        "$in.pensionableEarningsCad",
        "$p.yampe2026Cents"
      ],
      "requires": [
        "$n.guardEarnings"
      ]
    },
    {
      "id": "hasOasClawback",
      "op": "logic.gt",
      "args": [
        "$in.netWorldIncomeCad",
        "$n.oasThresholdCad"
      ],
      "requires": [
        "$n.guardNetIncome"
      ]
    }
  ],
  "outputs": [
    {
      "id": "cpp1PensionableCad",
      "ref": "$n.cpp1PensionableCad",
      "type": "money",
      "primary": false
    },
    {
      "id": "cpp2PensionableCad",
      "ref": "$n.cpp2PensionableCad",
      "type": "money",
      "primary": false
    },
    {
      "id": "cpp1Cad",
      "ref": "$n.cpp1Cad",
      "type": "money",
      "primary": false
    },
    {
      "id": "cpp2Cad",
      "ref": "$n.cpp2Cad",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalCppCad",
      "ref": "$n.totalCppCad",
      "type": "money",
      "primary": true
    },
    {
      "id": "employerCppMatchCad",
      "ref": "$n.employerCppMatchCad",
      "type": "money",
      "primary": false
    },
    {
      "id": "oasThresholdCad",
      "ref": "$n.oasThresholdCad",
      "type": "money",
      "primary": false
    },
    {
      "id": "oasExcessIncomeCad",
      "ref": "$n.oasExcessIncomeCad",
      "type": "money",
      "primary": false
    },
    {
      "id": "oasClawbackCad",
      "ref": "$n.oasClawbackCad",
      "type": "money",
      "primary": false
    },
    {
      "id": "oasClawbackMonthlyCad",
      "ref": "$n.oasClawbackMonthlyCad",
      "type": "money",
      "primary": false
    },
    {
      "id": "combinedCppAndOasCad",
      "ref": "$n.combinedCppAndOasCad",
      "type": "money",
      "primary": false
    },
    {
      "id": "isAtYmpeMax",
      "ref": "$n.isAtYmpeMax",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isAtYampeMax",
      "ref": "$n.isAtYampeMax",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "hasOasClawback",
      "ref": "$n.hasOasClawback",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
