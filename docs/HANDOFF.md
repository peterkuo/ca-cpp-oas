# HANDOFF — ca-cpp-oas

- **Status**: `PUBLISHED_AND_UPDATED` (`v003` pushed to `origin/main`: `https://github.com/peterkuo/ca-cpp-oas`)
- **Updated**: `2026-12-31`
- **Version**: `v003` (`version.js` + `tools/test-profile.json` synced)
- **Shell**: `calculator-kit v1.2` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v003`)
- **Hard Gates**: All 8/8 gates PASS via `run-all-gates.mjs ca-cpp-oas` (34 independent hand-calculated Oracles, 9 R230 probes, 0 lint errors/warnings, all 5 CDP PNGs `validMetrics: true, overflow: false`)
- **Independent Jury 2.2 Audit**: **R1 PASS — 96 / 100** (`0 P0 / 0 P1 / 3 P2`)

## T1-URGENT #13 Remediation Summary
- Replaced legacy CPP age 60/65/70 payout breakeven logic with exact 2026 CRA **CPP1/CPP2 payroll contributions** (basic exemption `C$3,500`, YMPE `C$74,600` @ `5.95%` employee / `11.90%` self-employed, YAMPE `C$85,000` @ `4.00%` employee / `8.00%` self-employed) and **15% OAS Recovery Tax (Clawback)** above `C$95,323` (2026 income year) or `C$93,454` (2025 income year).
- Upgraded to single-source-of-truth `calculator-kit v1.2` (`tools/calculator-kit/descriptor.json` -> `calc-descriptor.js` + `calc.js`) with trilingual `en` / `fr` / `zh-TW` UI and standalone SHA-256 CSP `offline.html`.
