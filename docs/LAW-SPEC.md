# LAW-SPEC: Canada 2026 CPP / CPP2 Contributions & OAS Recovery Tax (`ca-cpp-oas`)

## 1. Metadata & Effective Window
- **App Slug**: `ca-cpp-oas`
- **Jurisdiction**: Canada (CA — Canada Revenue Agency / CRA & Service Canada)
- **Statute / Scheme**: Canada Pension Plan (2026 YMPE C$74,600 @ 5.95% / YAMPE C$85,000 @ 4.0%, Max Monthly Benefit C$1,507.65) & Old Age Security Act (2026 Recovery Tax 15% Above C$95,323)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: CAD (C$); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Canada Revenue Agency (CRA) | CPP Contribution Rates, Maximums and Exemptions (2026 YMPE C$74,600, YAMPE C$85,000, CPP1 5.95%, CPP2 4.0%) | https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/canada-pension-plan-cpp/cpp-contribution-rates-maximums-exemptions.html |
| S2 | Government of Canada (Service Canada / CRA) | Old Age Security (OAS) Pension Recovery Tax (Clawback 15% — 2025 Threshold C$93,454 / 2026 Threshold C$95,323) | https://www.canada.ca/en/services/benefits/publicpensions/cpp/old-age-security/recovery-tax.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `pensionableEarningsCad` | number | `>= 0` | `74600` | Annual pensionable employment earnings in CAD. |
| `netWorldIncomeCad` | number | `>= 0` | `100000` | Annual net world income for OAS 15% recovery tax (clawback) calculation. |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **2026 CPP1 (Base + 1st Additional, S1)**:
   - Basic exemption = **`C$3,500`**; YMPE = **`C$74,600`**; Employee rate = **`5.95%`** -> max **`C$4,230.45`** (`(74600 - 3500) * 0.0595`).
2. **2026 CPP2 (2nd Additional, S1)**:
   - Applies to earnings between **`C$74,600`** and YAMPE **`C$85,000`** at **`4.00%`** -> max **`C$416.00`** (`10400 * 0.04`).
   - Max monthly CPP retirement pension at age 65 (Jan 2026) = **`C$1,507.65`**.
3. **2026 OAS Recovery Tax (Clawback, S2)**:
   - **`15%`** of `max(0, netWorldIncomeCad - 95323)` for 2026 income year (capped at total annual OAS received; `C$93,454` applies to 2025 income for July 2026–June 2027 recovery).

### 3.3 Exact Calculation Algorithm
```text
cpp1Cad = round2(max(0, min(pensionableEarningsCad, 74600) - 3500) * 0.0595)
cpp2Cad = round2(max(0, min(pensionableEarningsCad, 85000) - 74600) * 0.04)
totalCppCad = round2(cpp1Cad + cpp2Cad)
oasClawbackCad = round2(max(0, netWorldIncomeCad - 95323) * 0.15)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Earnings C$50,000 -> CPP1 (50k-3.5k) × 5.95% = C$2,766.75, CPP2 C$0)**: `pensionableEarningsCad=50000, cpp1Cad=2766.75, cpp2Cad=0, totalCppCad=2766.75` (S1).
2. **Case 2 (Earnings C$74,600 exact 2026 YMPE -> CPP1 max C$4,230.45, CPP2 C$0)**: `pensionableEarningsCad=74600, cpp1Cad=4230.45, cpp2Cad=0, totalCppCad=4230.45` (S1).
3. **Case 3 (Earnings C$85,000 exact 2026 YAMPE -> CPP1 C$4,230.45 + CPP2 C$416.00 = C$4,646.45)**: `pensionableEarningsCad=85000, cpp1Cad=4230.45, cpp2Cad=416, totalCppCad=4646.45` (S1).
4. **Case 4 (2026 OAS Clawback: Net income C$115,323 = +20k over C$95,323 -> 20k × 15% = C$3,000/yr)**: `netWorldIncomeCad=115323, oasClawbackCad=3000` (S2).
5. **Case 5 (Net income C$90,000 <= C$95,323 -> OAS clawback C$0)**: `netWorldIncomeCad=90000, oasClawbackCad=0` (S2).

## 5. Uncertainties & Open Questions
- Runtime audit (`MISMATCH`, `HIGH`): `app.js` (lines 9-13, 134-156) implements CPP age 60/65/70 payout breakeven (`$1,507.65`) instead of 2026 CPP1/CPP2 payroll contributions (`YMPE $74,600` at 5.95%, `YAMPE $85,000` at 4.0%), failing Cases 1-3; OAS 2026 15% clawback above `$95,323` matches Cases 4-5.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Canada 2026 CPP/CPP2 (YMPE $74,600, YAMPE $85,000, 5.95%/4%) and OAS 15% clawback ($95,323 for 2026) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (HIGH): app.js models CPP age 60/65/70 payout breakeven instead of 2026 CPP1/CPP2 payroll contributions (fails Cases 1-3); OAS 2026 clawback above $95,323 matches Cases 4-5. | S1, S2 |
