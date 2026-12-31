# LAW-SPEC: Canada 2026 CPP / CPP2 Contributions & OAS Recovery Tax (`ca-cpp-oas`)

## 1. Metadata & Effective Window
- **App Slug**: `ca-cpp-oas`
- **Jurisdiction**: Canada (CA — Canada Revenue Agency / CRA & Service Canada)
- **Statute / Scheme**: Canada Pension Plan (2026 YMPE C$74,600 @ 5.95% / YAMPE C$85,000 @ 4.0%, Max Monthly Benefit C$1,507.65) & Old Age Security Act (2026 Recovery Tax 15% Above C$95,323)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: CAD (C$); exact integer cents with HALF_UP rounding to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Canada Revenue Agency (CRA) | CPP Contribution Rates, Maximums and Exemptions (2026 YMPE C$74,600, YAMPE C$85,000, CPP1 5.95%, CPP2 4.0%) | https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/canada-pension-plan-cpp/cpp-contribution-rates-maximums-exemptions.html |
| S2 | Government of Canada (Service Canada / CRA) | Old Age Security (OAS) Pension Recovery Tax (Clawback 15% — 2025 Threshold C$93,454 / 2026 Threshold C$95,323) | https://www.canada.ca/en/services/benefits/publicpensions/cpp/old-age-security/recovery-tax.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `pensionableEarningsCad` | money | `0.00` .. `10000000.00` | `74600.00` | Annual pensionable employment / self-employment earnings in CAD (ungrouped, ≤2 decimal places). |
| `netWorldIncomeCad` | money | `0.00` .. `10000000.00` | `100000.00` | Annual net world income (CRA Line 23400) for OAS 15% recovery tax (clawback) calculation. |
| `contributorType` | enum | `employee` \| `self_employed` | `employee` | Employee pays 5.95% CPP1 / 4.00% CPP2 (employer matches); self-employed pays 11.90% CPP1 / 8.00% CPP2. |
| `oasThresholdYear` | enum | `tax_year_2026` \| `tax_year_2025` | `tax_year_2026` | 2026 income year threshold `C$95,323` (Jul 2027–Jun 2028 recovery) or 2025 income year `C$93,454` (Jul 2026–Jun 2027 recovery). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **2026 CPP1 (Base + 1st Additional, S1)**:
   - Basic exemption = **`C$3,500.00`**; YMPE = **`C$74,600.00`**; Employee rate = **`5.95%`** -> max **`C$4,230.45`** (`(74600 - 3500) * 0.0595`).
   - Self-employed rate = **`11.90%`** (2× employee) -> max **`C$8,460.90`**.
2. **2026 CPP2 (2nd Additional, S1)**:
   - Applies to earnings between **`C$74,600.00`** and YAMPE **`C$85,000.00`** (band width `C$10,400.00`) at **`4.00%`** employee -> max **`C$416.00`** (`10400 * 0.04`), or **`8.00%`** self-employed -> max **`C$832.00`**.
   - Combined 2026 max employee CPP1 + CPP2 = **`C$4,646.45`**; self-employed = **`C$9,292.90`**.
   - Max monthly CPP retirement pension at age 65 (Jan 2026) = **`C$1,507.65`** (reference benchmark).
3. **2026 OAS Recovery Tax (Clawback, S2)**:
   - **`15%`** of `max(0, netWorldIncomeCad - 95323)` for 2026 income year (capped in practice at total annual OAS received; `C$93,454` applies to 2025 income for July 2026–June 2027 recovery).

### 3.3 Exact Calculation Algorithm
```text
cpp1PensionableCad = max(0, min(pensionableEarningsCad, 74600) - 3500)
cpp2PensionableCad = max(0, min(pensionableEarningsCad, 85000) - 74600)
cpp1Rate = (contributorType == "self_employed") ? 0.1190 : 0.0595
cpp2Rate = (contributorType == "self_employed") ? 0.0800 : 0.0400
cpp1Cad = round2(cpp1PensionableCad * cpp1Rate)
cpp2Cad = round2(cpp2PensionableCad * cpp2Rate)
totalCppCad = round2(cpp1Cad + cpp2Cad)
employerCppMatchCad = (contributorType == "self_employed") ? 0 : totalCppCad
oasThresholdCad = (oasThresholdYear == "tax_year_2025") ? 93454 : 95323
oasExcessIncomeCad = max(0, netWorldIncomeCad - oasThresholdCad)
oasClawbackCad = round2(oasExcessIncomeCad * 0.15)
oasClawbackMonthlyCad = round2(oasClawbackCad / 12)
combinedCppAndOasCad = round2(totalCppCad + oasClawbackCad)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Earnings C$50,000 -> CPP1 (50k-3.5k) × 5.95% = C$2,766.75, CPP2 C$0)**: `pensionableEarningsCad=50000, cpp1Cad=2766.75, cpp2Cad=0, totalCppCad=2766.75` (S1).
2. **Case 2 (Earnings C$74,600 exact 2026 YMPE -> CPP1 max C$4,230.45, CPP2 C$0)**: `pensionableEarningsCad=74600, cpp1Cad=4230.45, cpp2Cad=0, totalCppCad=4230.45` (S1).
3. **Case 3 (Earnings C$85,000 exact 2026 YAMPE -> CPP1 C$4,230.45 + CPP2 C$416.00 = C$4,646.45)**: `pensionableEarningsCad=85000, cpp1Cad=4230.45, cpp2Cad=416, totalCppCad=4646.45` (S1).
4. **Case 4 (2026 OAS Clawback: Net income C$115,323 = +20k over C$95,323 -> 20k × 15% = C$3,000/yr)**: `netWorldIncomeCad=115323, oasClawbackCad=3000` (S2).
5. **Case 5 (Net income C$90,000 <= C$95,323 -> OAS clawback C$0)**: `netWorldIncomeCad=90000, oasClawbackCad=0` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Canada 2026 CPP/CPP2 (YMPE $74,600, YAMPE $85,000, 5.95%/4%) and OAS 15% clawback ($95,323 for 2026) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (HIGH): app.js models CPP age 60/65/70 payout breakeven instead of 2026 CPP1/CPP2 payroll contributions (fails Cases 1-3); OAS 2026 clawback above $95,323 matches Cases 4-5. | S1, S2 |
| 2026-12-31 | calculator-kit-v1.2-remediation | `verified-enacted-in-force` | Fixed T1-URGENT discrepancy: replaced legacy CPP payout breakeven with exact 2026 CPP1/CPP2 payroll contributions (YMPE C$74,600 @ 5.95%/11.90%, YAMPE C$85,000 @ 4.00%/8.00%) and 15% OAS recovery tax (C$95,323 for 2026 / C$93,454 for 2025) on calculator-kit v1.2 single-source-of-truth engine with 34 independent hand-calculated Oracles. | S1, S2 |
