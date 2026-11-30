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

## Current status (2026-11-30)

- **P0 to P6 done.** All 15 audit findings have an evidence-backed disposition; seven follow-up findings
  (CAC-F1 to F7) found while building the fixtures are fixed. Every component family has a conformance
  status. `AGENTS.md` is version 4.0.
- **P7 done:** all release gates closed; CI green; recommendation and owner-review items in [RELEASE-READINESS.md](RELEASE-READINESS.md).
- Work is on `feat/component-architecture-consistency` (draft PR #104), committed in slices.

## Where the evidence lives

- Real-Razor browser fixtures: `src/RizzyUI.Docs/Components/IntegrationTests/CompositionHarness.razor`
  (`/_tests/composition`), additions to `OverlayEventsHarness.razor` and `CodeBehindHarness.razor`;
  specs in `src/RizzyUI.Docs/tests/integration/composition*.ts`, `overlay-events.ts`, `codebehind.ts`
  (each runs in the `chromium` and `chromium-csp` projects).
- JS unit tests: `packages/rizzyui/tests/codeBehindLifecycle.test.mjs`,
  `packages/rizzyui/src/js/runtime/__tests__/lazyEvents.test.mjs`, `packages/rizzyui/tests/rzTabs.test.mjs`.
- .NET: `src/RizzyUI.Tests/Components/PublicEventConstantsTests.cs`.
