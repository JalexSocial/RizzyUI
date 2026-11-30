# Component architecture consistency: implementation

Implementation records for the
[2026-11-24 component architecture, composability and consistency audit](../../audits/2026-11-24-component-architecture-consistency/README.md).
The audit is preserved unchanged as historical evidence; this directory records what has been done
with it.

**Objective.** RizzyUI components must compose reliably: several instances side by side, nested
instances of the same family, inside application Alpine scopes, through htmx insertion, replacement
and removal, across teleports, and under both the standard and CSP runtimes. The audit found the
places where two owners shared a DOM boundary, a document resource or an event name, or where a
callback finished after its owner was gone. This initiative fixes those, proves them with
failing-before regressions on real Razor markup, and updates the authoring guide so new components
do not reintroduce them. Alpine, htmx, Razor SSR, lazy loading and the existing AsChild, form and
code-behind contracts are kept.

## Baseline

| | |
|---|---|
| Audited revision | `main` @ `9e19d087a26c6b9e08f2bad693da747f808ef36c` (2026-11-24) |
| Implementation branch | `feat/component-architecture-consistency`, cut from `origin/main` @ `9e19d087` |
| Source drift since the audit | None. `origin/main` is the audited commit; the previously checked-out `fix/carousel-arrows` (`b445a9ca`) has an identical tree (the pre-squash commit of #102). |
| Baseline tests (before any change) | JS package 186/186; .NET (Debug) 749/749; Debug build of the solution clean. |
| Owner decisions | CAC-D1 to CAC-D6 approved 2026-11-24, recorded in [DECISIONS.md](DECISIONS.md). |

## Documents

| File | Contents |
|---|---|
| [DECISIONS.md](DECISIONS.md) | Owner decisions CAC-D1–D6, implementation interpretations, items needing owner review. |
| [IMPLEMENTATION-STATUS.md](IMPLEMENTATION-STATUS.md) | Work packages P0–P7: status, evidence, outstanding work, next step. |
| [FINDING-RESOLUTION.md](FINDING-RESOLUTION.md) | CAC-001 to CAC-015 one by one: applicability, changes, tests, docs, compatibility, residual risk. |
| [CONFORMANCE-STATUS.csv](CONFORMANCE-STATUS.csv) | Component-family conformance ledger derived from the audit's `family-conformance.csv`. |
| [RELEASE-READINESS.md](RELEASE-READINESS.md) | Release gates and the evidence for each, kept current during the work. |

## Current status (2026-11-24, end of session 1)

- **P0, P2 (a, b, c) and P3 (a–e) and P4d done**, with failing-before / passing-after regressions in
  both the standard and CSP browser projects. CAC-001 to CAC-007, CAC-014 and CAC-015 are resolved;
  CAC-012 is resolved for Calendar (browser-covered) and Combobox (guard applied, browser regression
  still to add).
- **P1 is partly done**: decisions recorded and interpreted; the authoring-guide corrections (CAC-009)
  have not started.
- **Next:** P1 guide corrections, then P4a (CAC-008), P4b (CAC-011), P4c family reconciliation, P5,
  P6, P7. See [IMPLEMENTATION-STATUS.md](IMPLEMENTATION-STATUS.md#next-session).
- Nothing is committed or pushed. All changes are in the working tree of the implementation branch.

## Where the evidence lives

- Real-Razor browser fixtures: `src/RizzyUI.Docs/Components/IntegrationTests/CompositionHarness.razor`
  (`/_tests/composition`), additions to `OverlayEventsHarness.razor` and `CodeBehindHarness.razor`;
  specs in `src/RizzyUI.Docs/tests/integration/composition*.ts`, `overlay-events.ts`, `codebehind.ts`
  (each runs in the `chromium` and `chromium-csp` projects).
- JS unit tests: `packages/rizzyui/tests/codeBehindLifecycle.test.mjs`,
  `packages/rizzyui/src/js/runtime/__tests__/lazyEvents.test.mjs`, `packages/rizzyui/tests/rzTabs.test.mjs`.
- .NET: `src/RizzyUI.Tests/Components/PublicEventConstantsTests.cs`.
