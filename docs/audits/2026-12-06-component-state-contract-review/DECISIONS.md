# Decisions

| Field | Value |
|---|---|
| Audit | Component state contract review (focused) |
| Date | 2026-12-06 |
| Repository | https://github.com/JalexSocial/RizzyUI |
| Branch / commit | `main` @ `b679d75b227865efc46af6e328545dce4210e6e7` |
| Scope | Alternatives, proposed owner decisions, pre-1.0 readiness, implementation plan |
| Methodology | See [README](README.md); evidence in [FINDINGS](FINDINGS.md) |
| Limitations | See [README](README.md) |

**Status: approved by the owner on 2026-12-07, as proposed.** Governing decisions D-20 to D-32 and CAC-D1 to CAC-D6
remain in force. In particular CAC-D1 (cosmetic standardization is not a 1.0 blocker) and CAC-D6 (no
new shared abstraction without two concrete users; new public APIs need owner review) shape every
recommendation below.

## 1. Alternatives

| | A · Keep as is, fix bugs | B · Document the contract, fix bugs | C · Canonical `value` alias | D · Rename internal state | E · `x-syncprop` default path |
|---|---|---|---|---|---|
| Consumer experience | Unchanged; must guess what is writable | Clear: each component says what it accepts | Slightly shorter sync expressions; per-component docs still needed for the type | Same as C, with churn | Shorter markup; hidden convention |
| API consistency | Low | Consistent *rules*, domain names kept | Uniform name, non-uniform types | Uniform | Uniform at the directive only |
| Correctness | Fixes only the bugs found | Fixes the bugs and prevents new ones (writable ⇒ tested both ways) | Neutral: an alias over a broken property is still broken | Neutral | Neutral |
| Compatibility | Full | Full | Additive | Breaks documented `pressed`, `values`, `dates`, `colorPicker.value` | Additive |
| Maintenance cost | Low | Low: one docs table and one test per writable property | Two names per value to document and test | High | Couples the directive to components |
| Implementation | ~4 small fixes | Fixes plus docs and spec | Accessors across ~10 factories; new behavior for Accordion, DateEdit | Repository-wide | Directive change plus per-component metadata |
| Regression risk | Low | Low | Medium (accessors over arrays, proxy and `$watch` interplay) | High | Medium |
| CSP / htmx / third-party widgets | No effect | No effect | Accessors work under CSP but each widget adapter still needs its own path | Same as C | No effect |
| Long-term value | Low | High: defines what 1.0 promises | Moderate; can be added later | Low | Low |

**Recommendation: B.** It fixes the defects consumers will hit and decides what 1.0 promises. C can be
added later without breaking anything; D and E cost more than they return.

Why not C now. The proposal's strongest argument is that public names get expensive to change after
1.0. That applies to *renaming*. Adding `value` later is additive and fits a minor release; nothing in
this review requires a rename. What does get expensive after 1.0 is promising that a property is
writable, so that is what CSC-D1 and CSC-D2 settle now. C also does not shorten what consumers must
learn: `x-syncprop="x -> value"` on a Slider still needs the docs to say it is a `number[]`, on a Tabs a
tab value, on a Combobox a `string` or `string[]`.

Why not getters and setters as the mechanism. `x-syncprop` assigns the property, so a setter would see
replacement but not in-place mutation (`values.push(…)`). `$watch` sees both, and it is already the
pattern in RzToggle, RzCalendarProvider, RzColorPickerProvider and RzColorSwatch, which all pass. A
setter is still allowed where it helps (RzCalendarProvider's `date`), but it is not required.

## 2. Decisions

| ID | Decision | Classification |
|---|---|---|
| CSC-D1 | **Public state contract.** Each interactive component's Alpine API section lists its public state in one table with a *Writable* column, and its public methods separately. A member not listed is internal and may change without notice. Docs and sync examples name only listed members. Internal methods (for example `onListKeydown`, `syncSelectedState`, `initTomSelect`) leave the API tables. | Adopt before 1.0 (with modifications to the proposal) |
| CSC-D2 | **Writable means convergent.** A property marked writable must, when assigned from outside, update everything the component owns (rendered state, ARIA, native form fields, third-party widget) through the same path the user's own interaction takes, normalize or reject invalid values, and dispatch the component's change event once. Implement with `$watch` on the property (or the documented method it routes to); accessors are optional. A component may instead offer only a method (RzProgress, RzDialog) and list the property as read-only. Each writable property has an application→component browser test, including the posted value where the component posts one, in the standard and CSP projects. No shared base, wrapper or mutation framework (CAC-D6). | Adopt before 1.0; fix confirmed defects (RZUI-063–066) |
| CSC-D3 | **Change-event semantics.** A component's existing change event fires once for every effective change, whatever caused it (user, method, `x-syncprop`, `Rizzy.$data`), and not for a no-op or for the server-rendered initial value. An `x-syncprop` initial sync that changes the value is an effective change. Existing event names and payloads are kept; no origin flag is added. This matches RzToggle, RzCalendarProvider and RzInputOTP's `setValue` today; RzTabs is aligned (RZUI-066). | Adopt before 1.0 |
| CSC-D4 | **Visibility stays method-first.** Open/close is driven through each family's documented methods and commands, which own cancelable before-events, dismissal layers and focus return. Open flags are documented as readable. A flag is documented as writable only where assigning it keeps every contract; today that is RzSheet `open` (RzSidebar relies on it) and RzCollapsible `isOpen`. RzDialog `modalOpen` is read-only (RZUI-070). No `isOpen`/`open()`/`close()` renaming. | Document existing behavior |
| CSC-D5 | **Canonical `value` alias deferred.** Do not add `value` aliases before 1.0. Revisit after 1.0 if consumers ask for it or a generic utility needs it; it is additive. Components with no single value (Accordion, DateEdit, FileInput, Command, DataTable, Menubar, NavigationMenu) do not get one. | Defer until after 1.0 |
| CSC-D6 | **Rejected:** renaming internal state (alternative D); a default component path in `x-syncprop` (alternative E); mandatory getters and setters; a shared state or mutation abstraction. | Reject |
| CSC-D7 | **Unused `rzColorPicker`.** Remove the factory and its bundle and manifest entries before 1.0, while it is undocumented; afterwards removal is a compatibility question. Owner to confirm no external use. | Owner choice; recommend remove before 1.0 |

### Owner choices

Resolved on 2026-12-07 as recommended: a bubbling `change` only for RzSlider, `setValue()` for
RzCombobox, and removal of `rzColorPicker`.

1. **RzSlider events (RZUI-069).** Recommended: dispatch a bubbling `change` from the slider when a value
   is committed, as D-32 does for RzCalendarProvider. Optional: a semantic `rz:slider:change`
   (`{ id, values }`), which is a new public event under CAC-D6.
2. **RzCombobox `setValue()` (RZUI-065).** Recommended: make `value`/`values` writable under CSC-D2 *and*
   add a documented `setValue(value)` so application code does not have to reach into Tom Select. New
   public method under CAC-D6.
3. **CSC-D7**, as above.

## 3. Pre-1.0 readiness

| | |
|---|---|
| Release blockers | RZUI-063 (RzSlider): a documented, supported example posts a stale value. RZUI-067: the test that would have caught it. |
| Fix before 1.0 | RZUI-064 (InputOTP), RZUI-065 (Combobox), RZUI-066 (Tabs), RZUI-069 (Slider events), RZUI-068 (docs, via CSC-D1). |
| Decide before 1.0 | CSC-D1 to CSC-D4 (they define what 1.0 promises); the three owner choices above. |
| Standards without repository-wide remediation | CSC-D1 and CSC-D3 apply to components as they are touched; only the components in this table need changes now. |
| Components that keep their implementation | RzToggle, RzCalendarProvider, RzColorPickerProvider, RzColorSwatch, RzProgress, RzDateEdit, RzFileInput, the overlays, RzAccordion, RzDataTable, RzCommand, RzMenubar, RzNavigationMenu. Docs-only changes for some (CSC-D1, CSC-D4). |
| Disproportionate risk (avoid before 1.0) | `value` aliases across families; any internal rename; accessor-based rewrites of working components; changing overlay open semantics. |
| Estimated effort | About 3 days including tests and docs (see §4). |

## 4. Implementation plan

Each phase is independent unless noted. Tests run in the `chromium` and `chromium-csp` integration
projects.

| Phase | Change | Tests | Effort |
|---|---|---|---|
| P1 · RzSlider (RZUI-063, 069) | `$watch('values')`: constrain, `syncDom()`, `syncHiddenInputs()`; guard the handlers' own writes; committed-change event per owner choice 1. | Harness: app → slider updates thumb, `aria-valuenow`, hidden input and FormData; clamping and snapping; one event per commit, none on drag moves or no-op; existing slider → app test kept. | 0.5 day |
| P2 · RzInputOTP (RZUI-064) | `$watch('value')` routes outside writes through the `setValue()` path; guard internal writes. | App → OTP updates the native input, slots and events; sanitizing; no duplicate events from `setValue()`. | 0.25 day |
| P3 · RzCombobox (RZUI-065) | Watch `value`/`values`; apply through Tom Select (or the native select before it is ready); `setValue()` per owner choice 2; no feedback loop with `syncSelectedState()`. | Single and multiple: app → combobox updates Tom Select, native select, `text`/`texts`, FormData; one `rz:combobox:change`; write before Tom Select initializes. | 0.5–1 day |
| P4 · RzTabs (RZUI-066) | `$watch('selectedTab')`: reject values that are not an enabled trigger of this tab set; dispatch `rz:tabs-change` there; `activateTrigger()` only sets state. | App → tabs: event once; unknown and disabled values rejected; keyboard activation still sends exactly one event; nested tabs unaffected. | 0.25 day |
| P5 · Docs and spec (CSC-D1–D4, RZUI-068) | Alpine API tables with a Writable column for the components in FINDINGS §2.1–2.2; remove internals from API tables; Parent Property Synchronization page lists sync targets per component; a short *Public state* subsection in `docs/agents/alpine.md` referenced from `composability.md` §6; template line in `documentation.md`; test requirement in `testing.md`; one checklist line; AGENTS.md decision-table row; correct `RELEASE-READINESS.md:87` and the `composability.md` §9 row. | Docs build; docs scan suite. | 0.5 day |
| P6 · CSC-D7 | Remove `rzColorPicker` from the factory list, `color-runtime` bundle and manifest, and its entry in `tests/lateAssetConformance.test.mjs`. | JS package tests; bundle drift check. | 0.1 day |

**Acceptance criteria.** Every property documented as writable passes an application→component test
under both builds; the posted form value matches the component state after an outside write; each
change event fires once per effective change and never for a no-op or the initial render; existing
event names, payloads, parameters and keyboard behavior are unchanged; the JS package, .NET and
integration suites stay green.

**Regression risks.** Feedback loops between a watcher and the component's own handlers (mitigated by
the guards and the event-count assertions); RzCombobox timing before Tom Select loads; an extra change
event at startup if a watcher sees the initial value (asserted by the initial-render test; RzToggle
should be checked for this too, since `init()` assigns `pressed` after registering its watcher).

**Explicit exclusions.** No `value` aliases, renames, accessor rewrites, shared abstractions, overlay
open-state changes, RzDataTable changes or new components.
