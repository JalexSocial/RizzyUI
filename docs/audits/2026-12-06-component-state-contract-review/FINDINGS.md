# Findings

| Field | Value |
|---|---|
| Audit | Component state contract review (focused) |
| Date | 2026-12-06 |
| Repository | https://github.com/JalexSocial/RizzyUI |
| Branch / commit | `main` @ `b679d75b227865efc46af6e328545dce4210e6e7` |
| Scope | Inventory of component state, verified synchronization behavior, and findings |
| Methodology | See [README](README.md) |
| Limitations | See [README](README.md) |

## 1. What counts as public today

`AGENTS.md` and `composability.md` §6 make two mechanisms the supported way for application code to
reach component state: `x-syncprop="parentPath -> componentProp"` and `Rizzy.$data(idOrElement)`
returning "the component's documented state and methods". `Rizzy.$data` is typed `any`
(`packages/rizzyui/types/rizzyui.d.ts:124`), so the only definition of "documented" is each component's
**Alpine API** docs section plus any docs example that names a property. This review treats a member
as public when one of those names it, and as internal otherwise.

`x-syncprop` assigns the component property directly (`sync-prop.js`, `setAtPath`). It never calls a
component method. A component property is therefore safe as a sync target only if the component reacts
to the assignment itself, in practice through `$watch` or through bindings derived from that property.

## 2. Inventory

Every factory was reviewed. Components that hold a value or a visibility state are listed below; the
rest are listed at the end of this section.

**Legend.** *Outside write* is what happens when the property is assigned from outside the component
(the `x-syncprop` application→component direction, or `Rizzy.$data(id).prop = x`). **R** = runtime-
verified in this review, **S** = source-verified.

### 2.1 Value-bearing

| Component (factory) | Primary state | Documented API | Outside write | Events | Notes |
|---|---|---|---|---|---|
| RzToggle (`rzToggle`) | `pressed` (boolean) | `toggle()`, `state()`; `pressed` is named only in the sync docs | **Works (R, standard + CSP).** `$watch('pressed')` updates `aria-pressed`, the hidden input and sends one `rz:toggle:change`; a no-op write sends nothing. | `rz:toggle:change` | Reference pattern. |
| RzSlider, RzInputSlider (`rzSlider`) | `values` (number[]) | "No public client API" (SliderInfo), yet the sync docs use `values` | **Broken (R, standard + CSP).** RZUI-063. | None | RZUI-069. RzInputSlider wraps RzSlider. |
| RzInputOTP (`rzInputOTP`) | `value` (string) | `value`, `length`, `activeIndex`, `slots[]`, `getValue()`, `setValue()` | **Plain write broken (R); `setValue()` works (R).** RZUI-064. | `rz:inputotp:oninput`, `rz:inputotp:onchange` | |
| RzCombobox (`rzCombobox`) | `value` (string or string[] by mode), `values`, `text`, `texts` | Listed as "Alpine State"; methods include internals; `tomSelect` exposed | **Broken (R).** RZUI-065. Only `tomSelect.setValue()` works. | `rz:combobox:change` | `value` changes type with `Multiple`. |
| RzColorPickerProvider (`rzColorPickerProvider`) | `colorPicker.value` | `colorPicker.value`, `setValue()`, `getValue()`, `updateConfiguration()` | Works (S): `$watch('colorPicker.value')` normalizes and writes the input. | `rz:colorpicker:onchange` | |
| RzColorSwatch (`rzColorSwatch`) | `value` | `getValue()`, `setValue()` | Works (S): `$watch('value')`. | None | `x-model` applied one way by design. |
| RzCalendarProvider (`rzCalendarProvider`) | `dates` (ISO string[]); accessors `date`, `startDate`, `endDate` | Methods `setToday`, `addDays`, `setDate`, `clear`, `toggleDate`, `syncToCalendar` | **Works (R).** `$watch('dates')` normalizes (bad and duplicate values dropped), drives Vanilla Calendar and rewrites the form fields (`rzCalendarProvider.js:147`). The `date` setter also works. | `change` (D-32), `rz:calendar:range-complete` | Reference pattern. Form fields not exercised at runtime. |
| RzDateEdit (`rzDateEdit`) | None reactive; Flatpickr owns the native input | "No public methods, raises no events" | Not applicable | None | Not a sync target; consistent with its docs. |
| RzFileInput (`rzFileInput`) | `files` (derived from the native input) | Not documented as state | Not applicable: file lists cannot be set by script | `rz:file-input:state-change` | Read-only by nature. |
| RzTabs (`rzTabs`) | `selectedTab` (tab value) | Lists `refreshTriggers`, `activateTrigger`, `onListKeydown` | **Partly broken (R).** RZUI-066. | `rz:tabs-change` | |
| RzAccordion (`rzAccordion`, `accordionItem`) | Per-item `open`; parent `selected` is the last toggled section id | "No public methods" | **Not a value (R).** Writing `selected` opens nothing; it only closes other items in single mode (`accordionItem.js:22`). Section ids are generated. | None | A value API would be a new feature. |
| RzProgress (`rzProgress`) | Progress value | `setProgress()`, `increment()`, `setIndeterminate()` | Method-based by design | None | Method-first contract that works. |

### 2.2 Visibility-driven

| Component (factory) | State | Documented API | Outside write | Notes |
|---|---|---|---|---|
| RzDialog (`rzModal`) | `modalOpen` | `openModal()`, `closeModal()`, `handleClickOutside()` | Reacts (S, `$watch('modalOpen')`), but **skips the cancelable `rz:modal-before-open` / `rz:modal-before-close`**, which only the methods dispatch (`rzModal.js:173-190`). RZUI-070. | Must stay method-only. |
| RzSheet (`rzSheet`) | `open` | Documented methods and `rz:sheet:*` commands | Works (S, `$watch('open')`); RzSidebar relies on it: `x-syncprop.direct="openMobile -> open"` (`Sidebar.razor:22`). | Writable in practice. |
| RzPopover, RzDropdownMenu, RzTooltip | `open` | Methods per family | Reacts (S, `$watch('open')`). | Not documented as writable; dismissal layers apply. |
| RzCollapsible (`rzCollapsible`) | `isOpen` | `toggle()`, `state()` | Reacts (S): content uses `x-show="isOpen"`. | |
| RzSidebar (`rzSidebar`) | `open`, `openMobile` | Documented | Reacts (S, watchers). | |

### 2.3 Complex stateful

RzDataTable (versioned JSON state transport, D-31), RzCommand (`search`, `selectedValue`, watchers),
RzMenubar (`currentMenuValue`), RzNavigationMenu. Each has a domain API; none is a candidate for a
primary `value`. Not changed by this review.

### 2.4 No externally controllable state

rzAlert, rzAspectRatio, rzBackToTop, rzBrowser, rzCalendar (driven by its provider), rzCarousel, rzChart,
rzClipboard, rzCodeViewer, rzCommandGroup, rzCommandItem, rzCommandList, rzConfetti, rzDarkModeToggle,
rzEmbeddedPreview, rzEventViewer, rzFocusFirstInvalid, rzHeading, rzHighlighter, rzIndicator,
rzInputGroupAddon, rzMarkdown, rzNumberTicker, rzPrependInput, rzQuickReferenceContainer, rzScrollArea,
rzShineBorder, rzTypingAnimation. These must not gain `value` or `isOpen` members for conformance.

### 2.5 Corrections to the proposal's inventory

- **There is no RzColorPicker component.** `rzColorPicker` (`colorValue`) is exported from the
  `color-runtime` bundle but no Razor component uses it (RZUI-071). The `/components/color-picker` route
  serves the RzColorPickerProvider page.
- **RzAccordion's `selected` is not a value**, and **RzDateEdit has no reactive value**; neither can take
  a `value` alias without new behavior.
- **RzToggle's `pressed` and RzCalendarProvider's `dates` already behave as the proposal's
  "authoritative mutation path"**, without accessors.

## 3. Findings

### RZUI-063 · RzSlider ignores outside writes to `values`

| | |
|---|---|
| Category | Correctness, forms, accessibility |
| Severity | **P1 – High** (release blocker) |
| Subsystem | `packages/rizzyui/src/js/lib/components/rzSlider.js` |
| Verification | Runtime, standard and CSP builds (`/_tests/directives`) |
| Confidence | High |

**Evidence.** `values` (`rzSlider.js:12`) has no watcher. Thumb position and `aria-valuenow` are written
imperatively by `syncDom()` (`:136`) and the hidden inputs by `syncHiddenInputs()` (`:183-187`); both are
called only from `init()` and the pointer and keyboard handlers. Probe on the harness slider (initial 30):

| Write | `values` | `aria-valuenow` | thumb `left` | hidden input |
|---|---|---|---|---|
| App state `volume = [70]` (through `x-syncprop`) | `[70]` | 30 | 30% | 30 |
| App state `volume = [250]` | `[250]` (not clamped) | 30 | 30% | 30 |
| `Rizzy.$data('volume-slider').values = [10]` | `[10]` | 30 | 30% | 30 |

**Impact.** The docs page "Parent Property Synchronization" (`ParentPropertySyncInfo.razor:107`) shows
`<RzSlider x-syncprop.init-child="volume -> values">` in the code sample titled "Two-way sync with a component" (`:101`).
After the application changes `volume`, the form posts the old value and assistive technology announces
the old value. The next keyboard step starts from the new, possibly out-of-range value, so the thumb
jumps.

**Recommendation.** Add `$watch('values')` that applies `applyConstraints`, then `syncDom()` and
`syncHiddenInputs()`, guarded so the handlers' own writes do not run it twice. Add the
application→component test (RZUI-067).

### RZUI-064 · RzInputOTP: a plain write to `value` bypasses `setValue()`

| | |
|---|---|
| Category | Correctness, forms |
| Severity | P2 – Medium |
| Subsystem | `rzInputOTP.js` |
| Verification | Runtime, standard build (`/components/input-otp`) |
| Confidence | High |

**Evidence.** `setValue()` (`rzInputOTP.js:45`) sanitizes, calls `applyValueToInput()` (`:307`) and
`refreshSlots()` (`:462`) and dispatches both events. A plain assignment does none of that. Probe:
`value = '123456'` → native input `""`, slots empty, no events. `setValue('654321')` → native input,
slots and both events correct.

**Impact.** The docs list `value` as state without saying it is read-only, and `x-syncprop` can only
assign it. An application syncing a code into the OTP shows and submits nothing.

**Recommendation.** Watch `value` and route external changes through the `setValue()` path (with a
guard for the component's own writes). Keep `getValue()` / `setValue()`.

### RZUI-065 · RzCombobox has no supported way to set its value

| | |
|---|---|
| Category | Correctness, public API |
| Severity | P2 – Medium |
| Subsystem | `rzCombobox.js` |
| Verification | Runtime, standard build (`/components/combobox`, first demo, single select) |
| Confidence | High |

**Evidence.** `value`, `values`, `text`, `texts` (`rzCombobox.js:11-14`) are outputs written by
`syncSelectedState()` (`:162`) from Tom Select. Probe: `value = 'Apple'` → state `Apple`, `text` `""`,
native `<select>` `""`, `tomSelect.getValue()` `""`, no `rz:combobox:change`.
`tomSelect.setValue('Apple')` → all four agree and one event fires.

**Impact.** Consumers must call the third-party instance to change the component, which ties
application code to Tom Select. Assigning the documented `value` silently diverges from the submitted
value. `value` also changes type with `Multiple` (`string` or `string[]`).

**Recommendation.** Watch `value`/`values` and apply them through Tom Select (or the native select
before Tom Select is ready), avoiding a feedback loop with `syncSelectedState()`. Decide whether to add
a documented `setValue()` (CSC-D2).

### RZUI-066 · RzTabs: outside writes skip `rz:tabs-change` and validation

| | |
|---|---|
| Category | Correctness, events, accessibility |
| Severity | P2 – Medium |
| Subsystem | `rzTabs.js` |
| Verification | Runtime, standard build (`/components/tabs`); roving tabindex from source |
| Confidence | High |

**Evidence.** Only `activateTrigger()` (`rzTabs.js:72-84`) validates the target and dispatches
`rz:tabs-change`. Rendering derives from `selectedTab`, so a valid outside write renders correctly
(`aria-selected` moves, one panel visible) but sends no event. `selectedTab = 'nope'` leaves every
trigger `aria-selected="false"` and every panel hidden; the roving tabindex (`:120`) then gives every
trigger `-1`, which removes the tab list from the Tab order.

**Recommendation.** Watch `selectedTab`: reject values that are not an enabled trigger of this tab set
(restore the previous value) and dispatch `rz:tabs-change` once per effective change, with
`activateTrigger()` setting state and letting the watcher dispatch.

### RZUI-067 · `x-syncprop` support is verified in one direction only

| | |
|---|---|
| Category | Testing, documentation accuracy |
| Severity | P2 – Medium |
| Subsystem | `src/RizzyUI.Docs/tests/integration/directives.ts`, `docs/agents/composability.md` §9 |
| Verification | Source |
| Confidence | High |

**Evidence.** `composability.md:322` marks "Component inside an application Alpine scope with
`x-syncprop`" as Supported, pinned by `directives.ts`. Both tests there (`directives.ts:73-91`) change
the component and assert the application value. Neither changes the application value.
`RELEASE-READINESS.md:87` records `x-syncprop` as "no defect on supported paths". RZUI-063 is on a
supported, documented path.

**Recommendation.** For every property documented as writable, test application→component, including
the posted form value, in the `chromium` and `chromium-csp` projects. Correct the readiness entry when
RZUI-063 is fixed.

### RZUI-068 · Alpine API docs do not separate public from internal, or writable from read-only

| | |
|---|---|
| Category | Documentation, public API |
| Severity | P3 – Low (P2 in effect before 1.0, because it defines what 1.0 promises) |
| Subsystem | `src/RizzyUI.Docs/Components/Pages/Components/*Info.razor`, `docs/agents/documentation.md` |
| Verification | Source |
| Confidence | High |

**Evidence.**

- RzToggle's Alpine API (`ToggleInfo.razor:281`) lists `toggle` and `state` but not `pressed`, the
  property the sync docs bind.
- RzSlider's docs (`SliderInfo.razor:161`) say no public client API is intended, while the sync docs use
  `values`.
- RzTabs documents `onListKeydown` (`TabsInfo.razor:411`); RzCombobox documents `initTomSelect` and
  `syncSelectedState` (`ComboboxInfo.razor:485-493`). These are internals.
- No component docs page says whether a listed property may be assigned.

**Recommendation.** CSC-D1.

### RZUI-069 · RzSlider sends no change event

| | |
|---|---|
| Category | Events, forms, htmx |
| Severity | P2 – Medium |
| Subsystem | `rzSlider.js` |
| Verification | Source (no `dispatchEvent` or `$dispatch` in the file) |
| Confidence | High |

**Evidence.** The slider writes its hidden inputs with `inputEl.value = ...` (`rzSlider.js:187`), which
fires no event, and dispatches nothing itself. A form or element with `hx-trigger="change"` never reacts
to the slider, and application code can only observe it through `x-syncprop`.

**Recommendation.** Follow the D-32 precedent (RzCalendarProvider): dispatch a bubbling `change` from
the slider when a value is committed (pointer up, key press, effective outside write), not on every
pointer move. Whether to add a semantic `rz:slider:change` as well is an owner decision (new public
event, CAC-D6).

### RZUI-070 · Writing RzDialog's `modalOpen` bypasses its cancelable before-events

| | |
|---|---|
| Category | Public API constraint |
| Severity | P3 – Low (no documented contract is broken) |
| Subsystem | `rzModal.js` |
| Verification | Source |
| Confidence | High |

**Evidence.** `rz:modal-before-open` and `rz:modal-before-close` are dispatched, and can veto, only in
`openModal()` / the close pipeline (`rzModal.js:173-190`). `$watch('modalOpen')` (`:69`) handles scroll
lock and after-events but not the veto. The docs document only the methods.

**Impact.** A generic writable `isOpen` (proposal §6.2) would let consumers bypass a documented
cancelation contract. This is why CSC-D4 keeps visibility method-first.

### RZUI-071 · `rzColorPicker` is shipped but unused

| | |
|---|---|
| Category | Maintenance, bundle size |
| Severity | P3 – Low |
| Subsystem | `rzColorPicker.js`, `bundles/color-runtime.js:1`, `componentBundleManifest.js:44` |
| Verification | Source (no Razor or code-behind reference) |
| Confidence | High |

Already noted as a runtime exception in the 2026-11-24 audit inventory
(`01-component-inventory.md:10`), which advised checking external use before deleting. It is
undocumented, so it is not part of the public contract. See CSC-D7.

### Found during implementation

The browser tests written for CSC-D2 and CSC-D3 (`state-contract.ts`) found three more defects in
components the review had listed as working. All three were fixed in the same change.

| ID | Component | Finding | Severity |
|---|---|---|---|
| RZUI-072 | RzToggle | A toggle that starts pressed (`DefaultPressed` or `Pressed`) sent `rz:toggle:change` on page load: `init()` registered its watcher before setting the initial state (`rzToggle.js`, the risk noted in DECISIONS §4). | P3 |
| RZUI-073 | RzCalendarProvider | Assigning `dates` the value they already had dispatched `change` again: `syncInputs(true)` announced every complete value, changed or not. | P3 |
| RZUI-074 | RzColorPickerProvider | Assigning `colorPicker.value` or calling `setValue()` updated the input but sent no `rz:colorpicker:onchange`; only a pick in Coloris did. The review's "Works (S)" was right about the input, not the event. | P2 |

## 4. Resolution (2026-12-07)

Approved decisions CSC-D1 to CSC-D7 were implemented in one change:

| Finding | Fix | Pinned by |
|---|---|---|
| RZUI-063, RZUI-069 | `rzSlider`: `$watch('values')` normalizes (one finite number per thumb, snapped, clamped, ordered, gap kept) and writes the normalized array back, then moves the thumbs and updates ARIA and the posted inputs. A bubbling `change` is sent once per committed change, compared with the last committed values. | `state-contract.ts` (both runtimes) |
| RZUI-064 | `rzInputOTP`: `$watch('value')` routes a write that differs from the native input through the `setValue()` path. | `state-contract.ts` |
| RZUI-065 | `rzCombobox`: `$watch` on `value` and `values`, and a documented `setValue()`; a pick-equivalent, non-silent Tom Select update, or the native select before Tom Select loads. Unknown or disabled values are rejected and the state restored. The server-rendered selection is readable from `init()`. | `state-contract.ts` (including a write before Tom Select loads) |
| RZUI-066 | `rzTabs`: `$watch('selectedTab')` rejects anything but an enabled tab of this set and sends `rz:tabs-change` once; activation by click or key commits first, so it is not sent twice. | `rzTabs.test.mjs`, `state-contract.ts` |
| RZUI-067 | Application→component tests for every property documented as writable: RzToggle, RzSlider, RzInputOTP, RzCombobox, RzTabs, RzCalendarProvider, RzColorPickerProvider, RzSheet, RzCollapsible. | `state-contract.ts` |
| RZUI-068 | Alpine state tables with a Writable column on 15 component pages (Toggle, Slider, InputOTP, Combobox, Tabs, CalendarProvider, ColorPickerProvider, ColorSwatch, Dialog, Sheet, Collapsible, Popover, Dropdown, Tooltip, Sidebar); Accordion, DateEdit and Progress say they have no writable state; the Parent Property Synchronization page lists the writable properties. RzFileInput has no Alpine API section and was left as is (its file list cannot be set by script). | Docs |
| RZUI-070 | RzDialog `modalOpen` documented as read-only. | Docs |
| RZUI-071 | `rzColorPicker` removed from the factories, the `color-runtime` bundle, the manifest and the late-asset test. | `npm test` |
| RZUI-072 to RZUI-074 | As described above. | `state-contract.ts` |

## 5. Probes run

All probes ran against the Debug docs app at `main` @ `b679d75b`, with the page served by the app and
the probe script run in the page (or the demo's iframe).

| Page | Build | Writes |
|---|---|---|
| `/_tests/directives` | Standard, CSP | App `volume` → slider; `Rizzy.$data('volume-slider').values`; app `bold` → toggle |
| `/components/input-otp` | Standard | `value =` vs `setValue()` |
| `/components/combobox` | Standard | `value =` vs `tomSelect.setValue()` |
| `/components/tabs` | Standard | `selectedTab` valid and unknown |
| `/components/accordion` | Standard | `selected` |
| `/components/calendar-provider` | Standard | `dates =`, `date =`, invalid and duplicate dates |
