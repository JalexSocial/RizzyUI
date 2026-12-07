# Release readiness

Kept current during the initiative. A gate is closed only with a failing-before / passing-after
regression on the shipped path (both runtimes where applicable), the source change, and updated
documentation (CAC-D1). This document is the P7 assessment; it does not release anything. Publishing or
tagging needs separate owner authorization.

**Assessed revision:** branch `feat/component-architecture-consistency` (draft PR #104), 2026-11-30.

## 1. Gates (CAC-D1)

| Gate | Finding | State | Evidence |
|---|---|---|---|
| Code-behind `ready()` never runs after destruction | CAC-003 | **Closed** | `codeBehindLifecycle.test.mjs`; `codebehind.ts` (both builds) |
| Closed-dialog disposal keeps another dialog's scroll lock | CAC-002 | **Closed** | `overlay-events.ts` ×3 (both builds) |
| Targeted early command reaches its deferred target only | CAC-007 | **Closed** | `lazyEvents.test.mjs`; `overlay-events.ts` ×3 |
| Nested Tabs / Accordion keyboard ownership | CAC-001, CAC-F6 | **Closed** | `composition.ts`; unit tests |
| No widget construction after removal (all asset adapters) | CAC-004, CAC-012, CAC-F7 | **Closed** | `composition.ts` (Embla, VanillaCalendarPro, Tom Select); `lateAssetConformance.test.mjs` (8 adapters) |
| Latest Command query wins; removal stops work | CAC-005 | **Closed** | `composition.ts` stale success, stale error, removal |
| Independent nested CalendarProviders, native POST | CAC-006 | **Closed** | `composition.ts` inline and popover, `FormData` and echo POST |
| Dismissal veto honored (menu and submenu) | CAC-014, CAC-F4 | **Closed** | `composition.ts` |
| Menus and popovers usable in a modal dialog | CAC-F3 | **Closed** | `composition.ts` keyboard specs |
| Menubar and modal Sheet usable in a modal dialog | CAC-F8 | **Closed** | `composition.ts` menubar and sheet specs (both builds) |
| Escape closes a showing tooltip before a dialog | CAC-F9 | **Closed** | `composition.ts` tooltip spec (both builds); unit tests |
| Trigger in a form does not submit | CAC-F2 | **Closed** | `AsChildTriggerTypeTests`; `composition.ts` |
| Public event constants match the runtime | CAC-015 | **Closed** | `overlay-events.ts`; `PublicEventConstantsTests` |
| Computed bindings win in both spellings | CAC-008 | **Closed** | `ComputedBindingAliasTests` |
| `Rizzy.$data` never returns another component's data | CAC-011 | **Closed** | `alpineData.test.mjs` |
| Menubars with shared menu values | CAC-F5 | **Closed** | `composition.ts` |
| Authoring guide v4.0 | CAC-009, CAC-010 | **Closed** | AGENTS.md and `docs/agents/*`; path check |
| Every component family evaluated | P4c | **Closed** | [CONFORMANCE-STATUS.csv](CONFORMANCE-STATUS.csv): 19 remediated, 82 conformant, 3 exceptions |

## 2. Validation runs (local, Windows 11, .NET SDK 10.0.115, Node 26, system Chrome)

| Suite | Result |
|---|---|
| JS package tests (`npm test`) | **222 / 222** (baseline 186) |
| .NET tests (`dotnet test src/RizzyUI.Tests`) | **809 / 809** (baseline 749) |
| Docs integration, both projects (`npm run test:integration`) | **222 / 222** (204 at the end of session 1; the difference is new specs) |
| Accessibility fixtures (`npm run test:a11y`) | **63 passed, 2 skipped** (the two homepage cases, unchanged) |
| Package validation (`dotnet pack`, baseline 1.0.0-preview.3) | **Passes** with two CP0002 suppressions (removed Calendar constants) |
| Summit (`eng/summit-test.sh`, Package mode, standard and CSP) | see §3 |
| CI on PR #104 | see §3 |

## 3. Summit and CI

- **Summit, local Package mode** (`eng/summit-test.sh` against `RizzyUI 1.0.0-preview.4-local.1` and the
  packed npm tarball; published servers, standard and strict CSP, plus mobile): **177 passed, 32
  skipped**, `Summit passed`.
- **CI on PR #104.** Two intermediate heads failed one Summit spec ("menubar: new session…"), once in the
  CSP project and once in the standard project, while the same spec passed locally and on other heads.
  Cause: the spec pressed Enter as soon as the menu item was visible, but the menubar moves focus to it
  one animation frame later. Fixed in the spec (`toBeFocused()` before Enter); the component behavior is
  correct (a user cannot press twice within one frame).
- **CI head `ef681f95`:** JS/drift, .NET build/test/pack/consumer smoke/template, docs scan and Summit
  passed; the browser job failed one new CAC-015 spec in the standard project. The spec closed the dialog
  as soon as it was visible, before `rz:modal-after-open` (dispatched one tick later) arrived, so the
  recorded order varied. The spec now waits for after-open before closing (3/3 local runs). Note for the
  event docs: a close command that arrives within the same tick as an open produces
  before-open, before-close, after-open, after-close; listeners should not assume strict pairing in that
  case.
- **CI on the final head:** head `53784b66`: **all five jobs passed** (JS tests and drift check; .NET build, test, pack, consumer smoke and template; browser tests in both projects; docs scan; Summit). Between `fb778432` and this head, CI exposed a real race in the popover-in-dialog focus fix (a fixed 20 ms delay against Alpine's deferred trap activation); it is now a bounded retry, verified 60/60 in repeated runs.
- **Dependencies:** the five open Dependabot alerts were all `happy-dom` (test-only); upgraded to
  21.0.4; `npm audit` reports 0 vulnerabilities in `packages/rizzyui`.

## 4. Compatibility notes for the release

These are in `CHANGELOG.md` under Unreleased.

- **Breaking:** `Constants.Events.Dialog*` values are now the `rz:modal-*` names the components always
  raised (callers must rebuild); `Constants.CalendarEvents.ChangeView` and `SelectDate` are removed.
- **Behavior:** superseded `RzCommand` remote requests are aborted; an AsChild trigger's button child
  gets `type="button"`; DropdownMenu and Popover hold a nested focus trap while open in a modal dialog;
  after the last dialog closes, `--page-scrollbar-width` returns to the page's value (removed if it had
  none) instead of `0px`; `Rizzy.$data(wrapper)` returns the wrapped component's data.
- **Added:** Development warning for an interactive child inside a non-AsChild trigger.
- **User docs:** the Hugo site (`rizzy.docs`) adds a per-release section to
  `content/docs/reference/upgrading-rizzyui.md` and a release note at release time; the Breaking items
  above (and the Summit-remediation Breaking items already in Unreleased) belong there.

## 5. Exceptions and deferred items

| Item | Disposition |
|---|---|
| Tooltip handles Escape outside the layer stack (in a dialog, Escape closes the dialog while a tooltip shows) | Resolved (CAC-F9, 2026-12-02): the tooltip is a transient layer while open |
| Menubar or Sheet opened from inside a modal Dialog | Resolved (CAC-F8, 2026-12-02): a Menubar teleports its menus into one portal that holds the nested trap; a modal Sheet holds the trap on its panel. A non-modal Sheet inside a modal Dialog has no nested trap (documented in composability §5) |
| `x-syncprop` first-descendant fallback for non-component elements | Characterized, no defect on supported paths. The application→component direction on components was not covered then; the 2026-12-06 state contract review found RzSlider, RzInputOTP, RzCombobox and RzTabs ignoring or mishandling it (RZUI-063 to RZUI-066), fixed under CSC-D2 and pinned by `state-contract.ts` |
| Example components in `src/RizzyUI.Docs/Components/Examples` not rendered by any page | Resolved 2026-12-02: of the 52, 17 are rendered (16 on the home page, `TableDemo` on the Table page) and kept; the other 35 (component demos duplicating each component's own docs page, plus `RootComponents`, an unused copy of the home page grid) were removed |
| Dependabot alerts (5): all `happy-dom`, a test-only dev dependency | Resolved: upgraded to 21.0.4 |
| Manual screen-reader verification of the Tabs, Dropdown-in-dialog and Popover-in-dialog changes | Not performed; automated keyboard, focus and ARIA coverage only |

## 6. Recommendation

**Ready for the next 1.0 pre-release, subject to owner review of four items.** Every CAC-D1 release gate
is closed with failing-before / passing-after evidence in both runtimes. All 15 audit findings and seven
follow-up findings have dispositions, every component family has a conformance status, the authoring
guide is version 4.0, and the full local and CI validation (JS, .NET, real-app browser in standard and
CSP, accessibility fixtures, docs scan, package validation, consumer smoke, template, Summit) passes.

Owner review before tagging:

1. **Breaking changes** in Unreleased: the Dialog constant values and the removed Calendar constants
   (this initiative), plus the Summit-remediation breaks already listed.
2. **Exceptions** in §5: none left open. Menubar and Sheet inside a modal Dialog (CAC-F8) and the
   Tooltip Escape exception (CAC-F9) were resolved.
3. **Manual assistive-technology check** of the changed keyboard and focus patterns (nested Tabs,
   DropdownMenu and Popover inside a Dialog), which automated tests cannot replace.
4. **Release-time docs:** the upgrade section and release note in `rizzy.docs`.

No release, tag or merge was made; those need separate authorization.
