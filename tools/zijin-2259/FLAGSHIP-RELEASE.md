# ZGI institutional upgrade: release gates
Approved 9 December 2026. Incremental delivery, no production override.
## This change
- Operating economics and gold/AISC sensitivity: explicit assumptions, USD, local only.
- Reverse DCF consistent with existing five-year valuation engine.
- Pro valuation/award quote handling: validated daily feed only, clear prior price when source becomes unusable.
- Unit tests and existing release workflow.
## Remaining programme
1. Resolve PR #216 through current-main conflict review without copying stale code or silently persisting private data.
2. Test pinned Lightweight Charts and ECharts locally; preserve native charts, exact source timestamps, keyboard inspection, historical replay labels and reduced motion. Review Apache notice/TradingView attribution and bundle sizes before enabling.
3. Validate exchange session calendar against HKEX published holidays, half-days and exceptional closures; do not use weekday-only estimates or classify unavailable calendars as validated. COMEX requires its own calendar.
4. Evaluate Docling for offline extraction of permitted public filings with manual page/cell verification; record publication date, reporting period, currency, units, audit status and source URL before publication. Evaluate Zod at data boundaries and DuckDB-Wasm only if query volume warrants dependency.
5. Evaluate MapLibre with licensed map tiles and verified asset coordinates; no invented ESG metrics or comparable data.
6. Expand peer and mining asset valuation with audited and comparable inputs. Private award quantities remain client-side only.
7. Release only after passing source/unit/browser/geometry/Lighthouse checks and a verified preview. HKEX real-time display remains disabled absent written provider authorization and production credentials. No claims of audited future results or guaranteed settlement.
