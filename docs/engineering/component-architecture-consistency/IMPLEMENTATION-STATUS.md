# Implementation status

Work packages keep the audit's identifiers ([IMPLEMENTATION-PLAN](../../audits/2026-11-24-component-architecture-consistency/IMPLEMENTATION-PLAN.md)).

| Package | Findings | Status | Evidence | Outstanding |
|---|---|---|---|---|
| P0 · Baseline | all | **Done** | Branch `feat/component-architecture-consistency` from `origin/main` @ `9e19d087` (= audited commit, no drift). Baseline JS 186/186, .NET 749/749. Audit probes promoted to Razor fixtures for CAC-001–007, 014, 015. | — |
| P1 · Contracts | CAC-006–010, 013 | **Done** | Decisions and interpretations in [DECISIONS.md](DECISIONS.md); factual corrections landed with the v4.0 guide. | — |
| P2a · Stale ready | CAC-003 | **Done** | JS unit 5 tests; `codebehind.ts` CAC-003 spec both builds (failed before). | Docs page update (P6). |
| P2b · Body lock | CAC-002 | **Done** | `overlay-events.ts` 3 specs both builds (failed before). | — |
| P2c · Lazy commands | CAC-007 | **Done** | `lazyEvents.test.mjs` 8 new tests; `overlay-events.ts` 3 specs both builds (targeted-replay spec failed before; the two guard specs passed before and after, as intended). | Overlay/event-buffer docs (P6). |
| P3a · Tabs ownership | CAC-001 | **Done** | `composition.ts` spec both builds (failed before); unit test. | Tabs nesting docs (P6). |
| P3b · Late assets | CAC-004, 012 | **Done** | Carousel, Calendar, Combobox browser specs; `lateAssetConformance.test.mjs` across 8 adapters. | — |
| P3c · Remote results | CAC-005, 013 | **Done** | stale success, stale error, removal; CAC-013 characterized. | — |
| P3d · Provider ownership | CAC-006 | **Done** | inline and popover nested providers, FormData and POST. | — |
| P3e · Layered Escape | CAC-014 | **Done** | root and submenu veto, keyboard menu in dialog (CAC-F3, F4). | — |
| P4d · Event constants | CAC-015 | **Done** | values corrected; Calendar ChangeView/SelectDate removed (owner, 2026-11-30); pack passes with CP0002 suppressions. | — |
| P4a · Directive metadata | CAC-008 | **Done** | generator reads C#-built bindings; aliases handled on all paths. | — |
| P4b · Discovery | CAC-011 | **Done** | `$data` wrapper and unstarted-owner fixes; sync-prop characterized. | — |
| P4c · Families | CAC-009/010/012 | **Done** | All 104 families evaluated in [CONFORMANCE-STATUS.csv](CONFORMANCE-STATUS.csv); follow-up findings CAC-F1 to F9 fixed. | Exceptions recorded (internal building blocks); Tooltip Escape resolved in CAC-F9. |
| P5 · Automation | all | **Done** | Every fix has its regression in the existing CI suites; conformance tests added (late assets, static families, event constants, directive table with C# bindings). | — |
| P6 · Guide v4.0 | CAC-009/010 | **Done** | AGENTS.md v4.0 and all delegates; three new delegates; one checklist. | — |
| P7 · Release decision | all | **Done** (assessment) | [RELEASE-READINESS.md](RELEASE-READINESS.md): all gates closed; local and CI validation green; recommendation with four owner-review items. | Owner review; release not authorized. |

## Sequencing adjustments

- P4d (constants) ran with P2 because its browser regression lives in the same overlay harness and
  needed no further decision.
- The CAC-012 guards for Calendar and Combobox were applied with P3b: the defect class is the same as
  CAC-004 and the fix is the DateEdit reference pattern. Their removal regressions are deferred to P5,
  so those families are not yet marked verified.

## Next steps

1. Owner review of the four items in [RELEASE-READINESS.md](RELEASE-READINESS.md) §6.
2. No deferred items remain. Menubar and Sheet inside a modal Dialog (CAC-F8) and the Tooltip Escape
   exception (CAC-F9) were resolved on 2026-12-02.

## Branch state

All work is committed on `feat/component-architecture-consistency` and pushed (draft PR #104), one
slice per commit. The audit packet is committed unchanged under `docs/audits/`.
