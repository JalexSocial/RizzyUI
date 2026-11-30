# Release readiness

Kept current during the initiative. A gate is closed only with a failing-before / passing-after
regression on the shipped path (both runtimes where applicable), the source change, and updated
documentation (CAC-D1). This is not a release decision: P7 makes the recommendation and the owner
decides. No release or tag is authorized by this document.

## Gates (CAC-D1)

| Gate | Finding | State | Evidence |
|---|---|---|---|
| Code-behind `ready()` never runs after destruction | CAC-003 | **Closed in source; awaiting full P7 run** | JS unit + `codebehind.ts` (both builds) |
| Closed-dialog disposal keeps another dialog's scroll lock | CAC-002 | **Closed in source; awaiting full P7 run** | `overlay-events.ts` ×3 (both builds) |
| Targeted early Sheet command reaches its target | CAC-007 | **Closed in source; awaiting full P7 run** | JS unit + `overlay-events.ts` ×3 (both builds) |
| Nested Tabs keyboard ownership | CAC-001 | **Closed in source; awaiting full P7 run** | `composition.ts` (both builds) + unit |
| No widget construction after Carousel removal | CAC-004 | **Closed in source; awaiting full P7 run** | `composition.ts` with real Embla (both builds) |
| Latest Command query wins | CAC-005 | **Closed in source; awaiting full P7 run** | `composition.ts` (both builds) |
| Independent nested CalendarProviders | CAC-006 | **Closed in source for inline calendars**; popover-inner variant untested | `composition.ts` incl. native POST (both builds) |
| Dropdown honors a vetoed dismissal | CAC-014 | **Closed in source; awaiting full P7 run** | `composition.ts` (both builds) |
| Dialog C# lifecycle constants match the runtime | CAC-015 | **Closed in source; awaiting full P7 run** | `overlay-events.ts` (both builds) + `PublicEventConstantsTests` |
| Authoring guide corrections | CAC-009 | **Open** | Factual corrections started (manifest name, DataTable event name, primitives label, guarded async example). v4.0 not started. |
| Published package, consumer smoke, template, Summit | all | **Not run this session** | Run at P7 (CI or `eng/consumer-smoke-test.sh`, template workflow, Summit job). |

## Test runs this session

| Suite | Before changes | Latest |
|---|---|---|
| JS package (`npm test`, packages/rizzyui) | 186 / 186 | 200 / 200 |
| .NET (`dotnet test src/RizzyUI.Tests`, Debug) | 749 / 749 | 778 / 778 (29 new contract cases) |
| New and changed browser specs (overlay-events, codebehind, composition; both projects) | 12 + 10 new specs failed against unfixed assets | 52 / 52 passed; composition run 3× consecutively without failure |
| Full integration suite (both projects, `npm run test:integration`) | not run before | **204 / 204** (clean run). An earlier run had 2 CSP failures (a CAC-007 guard spec and the navigation-menu Escape spec) while I rebuilt `wwwroot` assets mid-run; both specs then passed 3× in targeted runs and in the clean full run. |
| Accessibility fixture suite (`npm run test:a11y`) | 63 passed, 2 skipped (audit's figure) | 63 passed, 2 skipped (the two homepage cases, as before) |

Environment: Windows 11, .NET SDK 10.0.115, Node 26.13.1, Chrome (system install) for Playwright.
Browser-backed checks use real CDN vendor assets (Embla, VanillaCalendarPro), so they need network.

## Compatibility notes for the release

- `Constants.Events.Dialog*` values changed to `rz:modal-*` (consumers must rebuild; CHANGELOG
  Breaking). Package validation impact to confirm with `dotnet pack` at P7.
- `Constants.CalendarEvents.ChangeView` / `SelectDate` are `[Obsolete]` (owner review pending).
- Superseded `RzCommand` remote requests are aborted.
- After the last dialog closes, `--page-scrollbar-width` is restored to the page's own value
  (removed if it had none) instead of `0px`.

## Open risks

- CAC-008, CAC-011 not yet investigated; CAC-010 documentation pending.
- 94 component families not yet evaluated against the conformance requirements (P4c).
- CAC-012 removal regressions for Calendar and Combobox not yet written.
- Manual assistive-technology review not performed for the Tabs and Dropdown changes (keyboard and focus
  behavior covered by automated tests only).
