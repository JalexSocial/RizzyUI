# RizzyUI component state contract review

**Reviewed December 6, 2026 · main · b679d75b227865efc46af6e328545dce4210e6e7**

| Field | Value |
|---|---|
| Audit | Component state contract review (focused) |
| Date | 2026-12-06 |
| Repository | https://github.com/JalexSocial/RizzyUI |
| Branch / commit | `main` @ `b679d75b227865efc46af6e328545dce4210e6e7` |
| Scope | How Alpine components expose, name and accept changes to their primary state through `x-syncprop` and `Rizzy.$data()`, and whether RizzyUI should standardize a public state contract (including a canonical `value` property) before 1.0. |
| Methodology | Source review of every factory in `packages/rizzyui/src/js/lib/components/`, `sync-prop.js`, the delegated authoring specs, the component docs' Alpine API sections and the integration tests. Runtime probes in Chromium against the Debug docs app (`Docs:EnableTestPages=true`), in the standard build and, for Slider and Toggle, the CSP build (`Docs:UseContentSecurityPolicy=true`, `rizzyui-csp.min.js`). Each probe wrote to the application scope or to `Rizzy.$data(id)` and read back component state, ARIA attributes, native form fields, third-party widget state and events. |
| Limitations | No htmx swap, lazy `x-load` or destroy/reinsert scenarios were exercised. RzColorPickerProvider, RzColorSwatch and the overlays were reviewed in source only. RzCalendarProvider's form fields were not exercised at runtime because no docs demo gives the provider a `Name`. Only Slider and Toggle were run under the CSP build. Nothing in the repository was changed by the probes. |

## Origin

An external reviewer proposed standardizing component state before 1.0: a canonical public `value`
(with `setValue`) on value-bearing components, `isOpen`/`open()`/`close()` on visibility-driven ones,
and a single authoritative mutation path per writable value. The proposal asked for an independent
evaluation that separates naming inconsistency from behavioral defects, and for a decision on what to
standardize before 1.0 and what to defer. This review answers it.

## Verdict

**The proposal identifies the right area but the wrong fix.** The problem that consumers will hit is
behavioral: four components accept an outside write to their state without updating what they render,
post or report. Naming is a smaller problem, and a `value` alias can be added after 1.0 without breaking
anything.

| Observation | Consequence | Priority |
|---|---|---|
| RzSlider: an outside write to `values` changes state only; the thumb, `aria-valuenow` and the posted hidden input keep the old value; out-of-range values are accepted. Standard and CSP builds. | The documented `x-syncprop` example posts a value different from the one the application shows. | **Release blocker** (RZUI-063) |
| RzInputOTP, RzCombobox: a plain write to `value` (what `x-syncprop` does) leaves the native field, the slots or Tom Select unchanged and sends no event. | Programmatic state and submitted value diverge silently. | Fix before 1.0 (RZUI-064, RZUI-065) |
| RzTabs: an outside write to `selectedTab` renders correctly but sends no `rz:tabs-change`, and an unknown id leaves no tab selected. | Listeners miss changes; a bad value strands the tab set. | Fix before 1.0 (RZUI-066) |
| The "Supported" `x-syncprop` composition is tested only from component to application. | The release-readiness claim overstates what is verified. | Fix before 1.0 (RZUI-067) |
| Docs do not say which Alpine members are public, or which are writable. | Consumers cannot tell a contract from an implementation detail. | Before 1.0 (RZUI-068) |
| RzToggle, RzCalendarProvider work in both directions (verified); RzColorPickerProvider, RzColorSwatch, overlays watch their state (source). | These are the pattern to follow. | None |

The recommendation is **Alternative B (documented public state contract) plus targeted fixes**, with
a canonical `value` alias deferred until after 1.0. See [DECISIONS](DECISIONS.md) for owner
decisions CSC-D1 to CSC-D7.

## Documents

| File | Contents |
|---|---|
| [FINDINGS.md](FINDINGS.md) | Component inventory, verified synchronization behavior, findings RZUI-063 to RZUI-074 with evidence. |
| [DECISIONS.md](DECISIONS.md) | Alternatives analysis, owner decisions, pre-1.0 readiness and the implementation plan. |

## Status

**Approved 2026-12-07.** The owner approved CSC-D1 to CSC-D7 as proposed, including the recommended
answer to each owner choice: RzSlider dispatches a bubbling `change` (no `rz:slider:change`), RzCombobox
gains a documented `setValue()`, and `rzColorPicker` is removed. Implemented on 2026-12-07 as planned
in DECISIONS §4; see [FINDINGS §4](FINDINGS.md#4-resolution-2026-12-07). The new browser tests found
three more change-event defects (RZUI-072 to RZUI-074), fixed in the same change.
