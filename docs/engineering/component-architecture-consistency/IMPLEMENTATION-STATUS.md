# Implementation status

Work packages keep the audit's identifiers ([IMPLEMENTATION-PLAN](../../audits/2026-11-24-component-architecture-consistency/IMPLEMENTATION-PLAN.md)).

| Package | Findings | Status | Evidence | Outstanding |
|---|---|---|---|---|
| P0 · Baseline | all | **Done** | Branch `feat/component-architecture-consistency` from `origin/main` @ `9e19d087` (= audited commit, no drift). Baseline JS 186/186, .NET 749/749. Audit probes promoted to Razor fixtures for CAC-001–007, 014, 015. | — |
| P1 · Contracts | CAC-006–010, 013 | **Partly done** | Owner decisions and interpretations in [DECISIONS.md](DECISIONS.md). First factual corrections: `package.json` manifest name (F-13, AGENTS.md and checklists.md), DataTable aggregate event `rz:datatable:state-changed` (AGENTS.md), a11y primitives README "Shipped primitives", and the guarded async setup rule and example in `docs/agents/alpine.md` (F-06, now verified by CAC-003/004/005). | Remaining report 07 dispositions (F-01–F-12, F-14–F-24) and the sync-prop comment drift. |
| P2a · Stale ready | CAC-003 | **Done** | JS unit 5 tests; `codebehind.ts` CAC-003 spec both builds (failed before). | Docs page update (P6). |
| P2b · Body lock | CAC-002 | **Done** | `overlay-events.ts` 3 specs both builds (failed before). | — |
| P2c · Lazy commands | CAC-007 | **Done** | `lazyEvents.test.mjs` 8 new tests; `overlay-events.ts` 3 specs both builds (targeted-replay spec failed before; the two guard specs passed before and after, as intended). | Overlay/event-buffer docs (P6). |
| P3a · Tabs ownership | CAC-001 | **Done** | `composition.ts` spec both builds (failed before); unit test. | Tabs nesting docs (P6). |
| P3b · Late assets | CAC-004, 012 | **Done for Carousel**; Calendar/Combobox guards applied | `composition.ts` carousel spec both builds with real Embla (failed before). | Remove-before-asset browser specs for Calendar and Combobox (P5). |
| P3c · Remote results | CAC-005, 013 | **Done** (CAC-005) | `composition.ts` spec both builds (failed before). | Stale-error and removal browser specs; CAC-013 failed-navigation characterization (P5). |
| P3d · Provider ownership | CAC-006 | **Done** (inline) | `composition.ts` spec both builds incl. native POST (failed before); SF-057 popover spec passes. | Nested provider with inner popover calendar spec (P5). |
| P3e · Layered Escape | CAC-014 | **Done** | `composition.ts` spec both builds (failed before); a11y fixture dropdown/overlay specs pass. | Submenu-in-dialog veto spec (P5). |
| P4d · Event constants | CAC-015 | **Done** | `overlay-events.ts` spec both builds (failed before); `PublicEventConstantsTests` (29 cases). | Confirm package-validation result at pack (P7). |
| P4a · Directive metadata | CAC-008 | Not started | — | Rendered bUnit tests for TabsTrigger computed bindings first. |
| P4b · Discovery | CAC-011 | Not started | — | Characterization fixtures (missing teleport target, inert wrapper, delayed child). |
| P4c · Families | CAC-009/010/012 | Not started | [CONFORMANCE-STATUS.csv](CONFORMANCE-STATUS.csv): 9 families remediated for their findings, 1 remediation required, 94 not evaluated. | Family-by-family evaluation; DataTable, Dropdown and Combobox pilots. |
| P5 · Automation | all | **Started** | Every fix above landed with its regression in the existing suites (no separate CI change needed: the new specs are picked up by the existing integration job and npm test). | Remaining specs listed above; out-of-band and history-restoration cases. |
| P6 · Guide v4.0 | CAC-009/010 | Not started | — | AGENTS.md + delegates + three new delegates + checklist + canonical examples. |
| P7 · Release decision | all | Not started | [RELEASE-READINESS.md](RELEASE-READINESS.md) kept current. | Full validation incl. pack, consumer smoke, template, Summit. |

## Sequencing adjustments

- P4d (constants) ran with P2 because its browser regression lives in the same overlay harness and
  needed no further decision.
- The CAC-012 guards for Calendar and Combobox were applied with P3b: the defect class is the same as
  CAC-004 and the fix is the DateEdit reference pattern. Their removal regressions are deferred to P5,
  so those families are not yet marked verified.

## Next session

1. Re-run the baseline (`npm test` in `packages/rizzyui`; `dotnet test src/RizzyUI.Tests`;
   `npm run test:integration` in `src/RizzyUI.Docs` after `dotnet build`) to confirm the tree is green.
2. **P1:** continue the report 07 factual corrections in AGENTS.md and `docs/agents/*` (scope
   ownership by layout F-02/F-11, D-24–D-27 directive and handler precedence F-01/F-04/F-19,
   LoadStrategy F-18, single checklist F-15).
3. **P5 gaps from this session:** Calendar and Combobox remove-before-asset specs; Command stale-error
   and removal specs; nested provider with inner popover; submenu-in-dialog veto.
4. **P4a**, **P4b**, then **P4c** family reconciliation using CONFORMANCE-STATUS.csv.

## Working-tree state

Uncommitted on `feat/component-architecture-consistency`: library JS fixes, rebuilt `dist` and
`src/RizzyUI/wwwroot` assets (generated, tracked), `Constants.cs`, new tests and harness pages,
CHANGELOG, and these records. The audit packet under `docs/audits/2026-11-24-component-architecture-consistency/`
is untracked and unchanged.
