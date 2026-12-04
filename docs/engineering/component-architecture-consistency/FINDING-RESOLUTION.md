# Finding resolution

One entry per audit finding ([FINDINGS](../../audits/2026-11-24-component-architecture-consistency/FINDINGS.md)).
"Both builds" means the `chromium` (standard runtime) and `chromium-csp` (rizzyui-csp.js under an
enforced CSP) projects of `src/RizzyUI.Docs/playwright.integration.config.ts`, run against the real
docs app with real RizzyUI Razor components.

**Applicability.** The implementation branch starts at the audited commit (no source drift), so every
finding applied as written at the start. Each "failing before" claim below was observed in this
session by running the new regression against assets built from the unfixed source.

| ID | Status | Release blocker (CAC-D1) |
|---|---|---|
| CAC-001 | Resolved, verified both builds | Yes |
| CAC-002 | Resolved, verified both builds | Yes |
| CAC-003 | Resolved, verified both builds + JS | Yes |
| CAC-004 | Resolved, verified both builds | Yes |
| CAC-005 | Resolved, verified both builds | Yes |
| CAC-006 | Resolved, verified both builds (inline calendars) | Yes |
| CAC-007 | Resolved, verified both builds + JS | Yes |
| CAC-008 | Resolved, rendered defect shown and fixed (.NET; browser directive suite passes) | Yes (rendered ARIA defect) |
| CAC-009 | Resolved: AGENTS.md v4.0 and delegates rewritten; checklist unified | Yes (guide corrections) |
| CAC-010 | Resolved by documentation: event catalog with browser-local fields and delivery counts | No |
| CAC-011 | Resolved: two wrong-owner results demonstrated and fixed; sync-prop fallback characterized, unchanged | Yes (wrong-owner results) |
| CAC-012 | Resolved: Calendar and Combobox guarded and browser-verified (remove-before-asset, both builds) | No (risk), fixed |
| CAC-013 | Characterized, intentional behavior kept | No |
| CAC-014 | Resolved, verified both builds | Yes |
| CAC-015 | Resolved, verified both builds + .NET | Yes |
| CAC-F1 | Resolved (Development warning + docs examples) | No |
| CAC-F2 | Resolved, verified both builds + .NET | Yes (form submission on a supported composition) |
| CAC-F3 | Resolved, verified both builds | Yes (keyboard and AT access in dialogs) |
| CAC-F4 | Resolved, verified both builds | Yes (CAC-014 class) |
| CAC-F5 | Resolved, verified both builds | Yes (multiple instances) |
| CAC-F6 | Resolved, verified both builds + JS | Yes (CAC-001 class) |
| CAC-F7 | Resolved, JS conformance (5 adapters failed before) | No (risk), fixed |

---

### CAC-001 · Outer Tabs selects an inner trigger

- **Applicability:** confirmed. Before the fix, End in the outer list of the real nested `RzTabs`
  fixture left "Outer two" unselected (both builds).
- **Change:** `rzTabs.js` captures its root in a closure and keeps only triggers whose nearest
  `[x-data="rzTabs"]` is that root; `onListKeydown` ignores keys from another tab list. (Alpine's
  `this.$el` inside a handler bound on the tab list is the list, so the root must be captured in `init`.)
- **Tests:** `composition.ts` "End in the outer tab list selects the last outer tab, not a nested one"
  (Home/End/arrows on outer and inner, panels, focus); `rzTabs.test.mjs` nested-set unit test;
  existing tabs unit and `phase3Regression` tests (mocks now model DOM ownership).
- **Docs:** CHANGELOG Fixed. Tabs nesting note in component docs: pending (P6).
- **Compatibility:** none; single tab sets behave as before (orientation, disabled skipping, mutation
  refresh, AsChild trigger IDs untouched).
- **Residual:** dynamic insertion of a nested set is covered by the existing MutationObserver refresh
  plus the ownership filter; no dedicated browser test yet.

### CAC-002 · Disposing an unrelated dialog releases the active scroll lock

- **Applicability:** confirmed in both builds (closed sibling removal, two open dialogs, vetoed close,
  pre-existing body styling all failed before).
- **Change:** new internal `runtime/documentScrollLock.js` (owner-counted acquire/release, restores
  the page's own class and `--page-scrollbar-width`); `rzModal.js` acquires on open, releases on close,
  close-internally and destroy.
- **Tests:** `overlay-events.ts` three CAC-002 specs.
- **Docs:** CHANGELOG Fixed; [DECISIONS I-2](DECISIONS.md#i-2--document-scroll-lock-cac-d6-cac-002).
- **Compatibility:** after the last dialog closes, `--page-scrollbar-width` is removed (or restored to
  the page's value) instead of being left at `0px`; the theme default is `0px`, so rendering is the same.
- **Residual:** a modal Sheet does not lock page scroll (unchanged, never did). Focus/dismiss stacks
  unchanged and covered by existing suites.

### CAC-003 · Code-behind `ready()` after destruction

- **Applicability:** confirmed in both builds (removed module still logged `ready`).
- **Change:** `codeBehindLifecycle.js` per-instance `disposed` flag set by a chained `destroy()`;
  checked after `init()`, between child polls and before `ready()`; `_rz_ready` still settles.
- **Tests:** `codeBehindLifecycle.test.mjs` (pending init, pending eager child with prompt settle and no
  timeout warning, same-id replacement runs once, rejected init still reported, live module unchanged);
  `codebehind.ts` "a component removed while init() is pending never runs ready()" using the new
  `HarnessSlowReady` code-behind component.
- **Docs:** CHANGELOG Fixed; JSDoc in `codeBehindLifecycle.js`. Code-behind lifecycle page update: P6.
- **Compatibility:** a module's `destroy()` runs as before. Modules gain a wrapper `destroy` property
  even if they did not define one (only for modules with `ready()`).
- **Residual:** teleported/deferred children during disposal covered by unit logic only.

### CAC-004 · Carousel constructs a widget on a detached viewport

- **Applicability:** confirmed in both builds (instrumented `EmblaCarousel` saw a detached viewport).
- **Change:** `rzCarousel.js` closure `destroyed` flag; skip construction after destroy or when a
  widget exists; viewport taken from its own `$refs` first; `emblaApi` cleared on destroy.
- **Tests:** `composition.ts` "a carousel removed while Embla loads never builds a widget; a live one
  builds one" (real Embla from the CDN, held by `page.route`, construction counted via a property setter).
- **Docs:** CHANGELOG Fixed. Widget authoring example: P6.
- **Compatibility:** none.

### CAC-005 · Older Command search results replace a newer response

- **Applicability:** confirmed in both builds (final list showed the slow, older query's result).
- **Change:** `rzCommand.js` closure request sequence and `AbortController`; stale success, error and
  `finally` are ignored; new `destroy()` clears the debounce timer and aborts.
- **Tests:** `composition.ts` "an older search that answers last does not replace newer results" with a
  delay-controlled endpoint `/_tests/composition/command-items`.
- **Docs:** CHANGELOG Fixed.
- **Compatibility:** a superseded request is aborted (servers see a cancelled request).
- **Residual:** stale-error and removal-while-pending have no dedicated browser spec yet (logic shared
  with the stale-success path).

### CAC-006 · Nested CalendarProvider adopts the inner selection

- **Applicability:** confirmed in both builds with real inline calendars (outer date became the inner
  selection).
- **Change:** `rzCalendar.js` marks its events with the owning provider; `rzCalendarProvider.js` acts
  only on its own events ([DECISIONS I-4](DECISIONS.md#i-4--calendar-provider-ownership-cac-d2-cac-006)).
- **Tests:** `composition.ts` "nested independent providers each keep their own date and form field"
  (visible dates, `FormData`, and a native POST to `/_tests/composition/echo`). Existing
  `calendar-popover` SF-057 spec passes (teleported delivery preserved).
- **Docs:** CHANGELOG Fixed. Forms guide and component docs statement of the guarantee: P6.
- **Compatibility:** event payloads unchanged; events still bubble to every ancestor.
- **Residual:** nested providers where the **inner** calendar is in a popover are not yet covered by a
  browser test (the mechanism is the same marker).

### CAC-007 · Early targeted Sheet command lost when a sibling shares the name

- **Applicability:** confirmed in both builds.
- **Change:** target-aware buffer in `lazyEvents.js` ([DECISIONS I-1](DECISIONS.md#i-1--targeted-replay-contract-cac-d3-cac-007));
  `rzSheet.js` and `rzModal.js` pass their identity when replaying.
- **Tests:** `lazyEvents.test.mjs` (sibling, live-handled, latest-wins per target, bound element
  removed, arrival after dispatch, expiry, Dialog non-consumption, untargeted SF-039);
  `overlay-events.ts` three CAC-007 specs (deferred target replay, wrong id not replayed plus live
  broadcast to both, removal before start). Existing SF-039 spec passes.
- **Docs:** CHANGELOG Fixed; JSDoc of `lazyEvents.js`. Overlay/event docs: P6.
- **Compatibility:** untargeted behavior unchanged.

### CAC-008 · Directive metadata omits computed C# bindings

- **Applicability:** confirmed as a rendered defect. A caller's `:aria-selected` on `TabsTrigger` survived
  beside the component's `x-bind:aria-selected` on all four paths (component, AsChild element, markup and
  component child); Alpine evaluates both, so the caller could override the tab's selected state. The
  `x-bind:` spelling was already handled (same dictionary key).
- **Change:** `eng/generate-directive-rules.py` also reads `["x-bind:attr"]` / `[":attr"]` entries in the
  companion `.razor.cs` (no general parser; one regex, mirrored in `DirectiveRulesTableTests`); the table
  grew from 44 to 52 rows. `RzAsChildComponent.CloneFragment` treats `x-bind:attr` and `:attr` as the same
  binding (`RzDirectiveRules.BindingAlias`) on the element, component and markup paths; the component's
  binding wins with the existing D-25 Development warning.
- **Tests:** `ComputedBindingAliasTests` (9; 4 failed before); `DirectiveRulesTableTests` with the C#
  source; `directives.ts` and `real-components.a11y.ts` browser suites pass in both builds.
- **Compatibility:** only drops a caller binding that targets an attribute the component computes (D-20/D-25).

### CAC-009 · Authoring guide contradictions

- **Change:** `AGENTS.md` rewritten as version 4.0 (architecture, rule levels, non-negotiables, decision
  register, routing, canonical examples, communication table, shared-infrastructure policy, governance).
  New delegates `docs/agents/composability.md`, `htmx-lifetime.md`, `forms.md`. `alpine.md` replaces the
  mandatory child container with state ownership by layout and adds code-behind and `Rizzy.$data`
  rules; `component-authoring.md` gains the attribute/directive/id table (§3) and the AsChild matrix
  (§4); `testing.md` states responsibilities, the capability matrix and harness patterns;
  `checklists.md` is the single sign-off checklist (the duplicate in AGENTS.md is gone, as are the
  "directives on their original elements" and universal `npm install` rules); `output.md` limits the
  XML block to copy/paste delivery; `accessibility.md` adds primitives by capability (§8.1) and layers in
  modals (§8.2) and corrects the localized-default pattern that contradicted component-authoring.
  Report 07 dispositions F-01 to F-24 are all addressed; the sync-prop intro comment now matches the
  implementation.
- **Verification:** every repository path the guides cite exists (script check; only illustrative
  `RzFancyThing` paths are hypothetical); every guarantee the guides state is pinned by a test named in
  the guide or in this ledger.

### CAC-010 · Browser-local payloads and dual delivery

- **Change (documentation):** `docs/agents/composability.md` §3 classifies events, states the
  conventions (CAC-D4), the documentation fields, the delivery counts for teleported dual dispatch
  (Menubar checked-change, Calendar events) and a catalog of every public event with target, bubbling,
  cancelation and browser-local fields; `documentation.md` §12.5 requires the same fields on component
  pages. No payload or delivery count changed.

### CAC-011 · Discovery and readiness for incomplete roots

- **Demonstrated (JS, happy-dom + Alpine):** `Rizzy.$data(wrapperElement)` for a component whose state is
  on an inner element (`id="X"` wrapper, `data-alpine-root="X"` inner root: Tabs, Calendar, Chart, ...)
  returned the **parent** scope's data even when started; an element inside an unstarted root also
  returned the parent's data; `waitForRoot` resolved immediately for an unstarted root (its check
  `Alpine.$data(root) !== undefined` is satisfied by the parent scope).
- **Change:** `alpineData.js` resolves a wrapper to its own inner root, reports "not started" for an
  element inside an unstarted root, and `waitForRoot` waits for the root to start (and uses `Date.now`).
  String-id lookup, proxies, plain descendants and the global fallback are unchanged.
- **Tests:** `packages/rizzyui/tests/alpineData.test.mjs` (4; 2 failed before, the waiter case hung on the
  old check); browser suites using `$data` (code-behind, overlay, composition) pass in both builds.
- **Characterized, not changed:** `sync-prop.js resolveStateElement` falls back to the first descendant
  `[data-alpine-root]`. An inventory shows all 46 component roots use `data-alpine-root="@Id"` inside a
  wrapper with `id="@Id"`, so the fallback is reachable only for non-component elements; no wrong-owner
  result on a supported path, so it is left as is (documented in the composability guide).

### CAC-012 · Widget asset-completion guards

- **Change:** Calendar and Combobox now carry the same guard as Carousel/DateEdit
  ([DECISIONS I-7](DECISIONS.md#i-7--asset-completion-guards-cac-012)). Chart left as is (audit
  negative control; existing `chart.ts` suite covers same-id replacement).
- **Tests:** full integration suite passes (calendar-popover, combobox via a11y fixtures). Dedicated
  remove-before-asset browser specs for Calendar and Combobox: pending (P5).
- **Residual:** the guard is source-verified for Calendar/Combobox, not yet browser-verified for removal.

### CAC-013 · Command close broadcast on navigation

- **Characterized (both builds):** executing an item without `href` leaves open dialogs open; an item with
  `href` broadcasts `rz:dialog-close` before navigating. A failed navigation (404) does not strand the old
  page with closed dialogs: htmx 4 swaps the error response into `<body>` too, and the page scroll lock is
  released. Kept as intended (D-29); no targeted-close rewrite.
- **Tests:** `composition.ts` "a command item without href leaves open dialogs alone; one with href closes
  them before navigating, even if navigation fails".
- **Residual:** a network failure (no response) leaves the page with its dialogs closed; acceptable for an
  explicit navigation command and documented in the Command docs.

### CAC-014 · Dropdown Escape bypasses a vetoed dismissal

- **Applicability:** confirmed in both builds.
- **Change:** `rzDropdownMenu.js` `handleWindowEscape` defers to the registered dismissable layer.
- **Tests:** `composition.ts` "a vetoed rz:dismiss keeps the dropdown open; the next Escape closes it and
  restores focus". Existing dropdown and overlay-regression a11y fixture specs pass.
- **Compatibility:** none for uncanceled Escape.
- **Residual:** submenu-in-dialog veto not separately browser-tested in the real app.

### CAC-015 · Dialog constants disagree with emitted names

- **Applicability:** confirmed in both builds (subscriptions through the C# values received nothing).
- **Change:** five `Constants.Events.Dialog*` values corrected to `rz:modal-*`;
  `CalendarEvents.ChangeView`/`SelectDate` removed (owner decision 2026-11-30; CP0002 suppressed).
- **Tests:** `overlay-events.ts` "the public C# Dialog lifecycle constants name the events dialogs raise,
  and before-open can veto" (constants rendered by Razor into the page); `PublicEventConstantsTests`
  (every non-obsolete constant has a producer or listener in the runtime source; Dialog values pinned).
- **Docs:** CHANGELOG Breaking (rebuild requirement; removal with migration note).
- **Compatibility:** const values are inlined; callers must rebuild. `dotnet pack` package validation
  passes with the two CP0002 suppressions; the value changes raise no diagnostic.

---

## Follow-up findings (found while building the fixtures, 2026-11-30)

### CAC-F1 · Interactive child inside a button trigger

See [DECISIONS I-8](DECISIONS.md#i-8--interactive-child-inside-a-trigger-follow-up-finding-cac-f1).
Development warning in `RzAsChildComponent`; four unrendered docs examples fixed. Tests:
`NestedInteractiveChildTests` (5).

### CAC-F2 · AsChild trigger submits its form

- **Observed:** the nested-provider fixture's date-picker popover (`PopoverTrigger AsChild` around an
  `RzButton`) inside a `<form>` reloaded the page on click: `RzButton` renders no `type`, so the native
  default (submit) applied. Every trigger renders `type="button"` without `AsChild`, so this was an
  AsChild-only inconsistency affecting the D-32 date-field-in-a-form use case.
- **Change:** `RzAsChildComponent.ChildButtonIsTypeButton` (protected virtual; true for components named
  `*Trigger` that render a button, and for `CarouselPrevious`/`CarouselNext`) adds `type="button"` when the
  child root is `<button>` or `RzButton` and declares no type. The child's explicit `type` wins (D-20
  precedence). `DialogClose`, `SheetClose`, `AlertDialogAction`/`Cancel` keep the native default because a
  form in a dialog may submit through them.
- **Tests:** `AsChildTriggerTypeTests` (5); `composition.ts` popover-in-provider spec (form context).

### CAC-F3 · Floating content inside a modal dialog

- **Observed:** in `/_tests/composition`, a dropdown menu inside an `RzDialog` opened by Enter but focus
  went straight back to the trigger (outside a dialog the first item is focused), and its content was
  `aria-hidden="true"`. Cause: Dropdown and Popover content is teleported to `<body>`; the dialog's
  `x-trap.inert` (focus-trap) treats it as outside and pulls focus back, and hides `<body>`'s other
  children from assistive technology. A popover inside a dialog likewise could not be entered from the
  keyboard.
- **Change:** `dismissableLayer.registerDismissableLayer` removes `aria-hidden="true"` from a layer root
  when it opens. `rzDropdownMenu` activates its existing content trap while open inside an
  `[aria-modal="true"]` ancestor; `PopoverContent` gains `x-trap="trapActive"`, active only while open
  inside a modal, and `rzPopover` enters the content with a bounded retry (each frame, up to 500 ms) until focus stays inside, i.e. the nested trap is active; a fixed delay raced Alpine's deferred trap activation in CI. focus-trap's trap
  stack pauses the dialog's trap and resumes it on close; focus returns to the trigger.
- **Tests:** `dismissableLayer.test.mjs` (aria-hidden); `composition.ts` "in a dialog the menu works from
  the keyboard ..." and "in a dialog a popover takes keyboard focus and gives it back on Escape".
- **Scope and residual:** Menubar content and a Sheet opened from inside a Dialog were not covered at
  first; resolved by CAC-F8. Manual screen-reader verification not performed.

### CAC-F4 · Submenu not a dismissable layer

- **Observed:** `rzDropdownSubmenu.registerDismissableLayer` existed but was never called, so Escape in a
  submenu was decided by the parent menu's layer and the submenu's own element handler, and a canceled
  `rz:dismiss` could not keep the submenu open.
- **Change:** the submenu registers its layer when it opens; `handleSubmenuEscape` defers to it (same rule
  as CAC-014 for the root menu).
- **Tests:** `composition.ts` dialog menu spec: vetoed Escape keeps the submenu, then each Escape closes one
  layer (submenu, menu, dialog) with focus on the right trigger.

### CAC-F5 · Menubars sharing a menu value

- **Observed (both builds):** two `RzMenubar`s with `MenubarMenu Value="file"`: opening the second focused
  nothing because positioning and focus used `document.querySelector('[data-menu-content="file"]')`,
  which returned the first menubar's teleported content. The docs Menubar page already avoided it by
  naming its second example's menu `file-shortcuts`.
- **Change:** `MenubarContent` renders `data-menubar="<menubar id>"`; `rzMenubar.menuContentFor(value)`
  looks in its own subtree first, then only for content naming its menubar, with the value CSS-escaped.
- **Tests:** `composition.ts` "two menubars with the same menu value each open their own menu".

### CAC-F6 · Nested accordion keyboard navigation

- **Observed (both builds):** ArrowDown on an outer accordion trigger moved focus to a trigger of an
  accordion nested in the item's content (same defect class as CAC-001).
- **Change:** `accordionItem.handleKeydown` keeps only triggers whose nearest `[data-slot="accordion"]` is
  its own accordion.
- **Tests:** `composition.ts` nested accordion spec; `rzAccordion.test.mjs` nested unit test.

### CAC-F7 · Remaining asset adapters (CAC-012 class)

- **Observed (JS conformance, stubbed loader):** Chart, Confetti, Highlighter, ColorPicker and
  ColorPickerProvider ran their setup when the asset load finished after `destroy()`. Confetti then
  added a window listener and Highlighter an annotation and observers that nothing released.
- **Change:** each has the DateEdit closure flag, checked at the load callback and in the setup method;
  CodeViewer likewise.
- **Tests:** `packages/rizzyui/tests/lateAssetConformance.test.mjs` (8 adapters x destroyed/live).

### CAC-F8 · Menubar and Sheet inside a modal dialog (CAC-F3 residual)

- **Observed (both builds):** a Menubar or a modal Sheet in a `DialogContent`:
  - the teleported menus and sheet panel were hidden from assistive technology. The dialog's inert trap
    sets `aria-hidden` on `<body>`'s other children, and the Sheet's wrapper was one of them;
  - the dialog's focus trap pulled focus straight back out of them;
  - Escape in a menu closed the dialog, because the Menubar was not a dismissable layer.

  Outside a dialog, the Menubar also lacked most of the APG menu keyboard model. ArrowDown/Up, Home/End
  and ArrowLeft/Right did nothing in an open top-level menu. Escape in a submenu closed every menu.
- **Change:**
  - **Menubar:** `RzMenubar` renders one portal element in `<body>` (`data-slot="menubar-portal"`) holding
    `x-trap.noreturn.noautofocus="menuTrapActive"`, and every `MenubarContent` teleports into it. One
    trap therefore covers moving between menus. A per-menu trap would hand focus back to the dialog
    between menus, and the menubar's focus-out handler would then close them.
  - **Menubar layer and keyboard:** `rzMenubar` registers the portal as a dismissable layer while a menu
    is open, so Escape closes one level (a submenu, then the menu). It handles ArrowDown/Up, Home/End and
    ArrowLeft/Right (the adjacent menu) in a menu, and Tab returns to the trigger.
  - **Sheet:** `SheetContent` holds `x-trap.noreturn.noautofocus="nestedTrapActive"`, which `rzSheet` turns
    on for a modal sheet inside an `[aria-modal="true"]` ancestor, next to its focus scope.
  - **Shared runtime:** `focusInsideNestedTrap` (`runtime/a11y/nestedTrapFocus.js`) replaces Popover's
    inline retry and is used by all three. `registerDismissableLayer` now clears `aria-hidden` on the
    layer root's ancestors below `<body>`.
- **Tests:**
  - `composition.ts`: "in a dialog a menubar works from the keyboard and Escape closes one layer at a
    time" and "in a dialog a sheet takes focus, keeps Tab inside, and Escape closes only the sheet". Both
    failed before (content hidden from assistive technology, focus not kept).
  - `dismissableLayer.test.mjs` (wrapper `aria-hidden`; failed before) and `nestedTrapFocus.test.mjs`.
  - `RzMenubarTests` (portal and teleport target) and `RzSheetTests` (panel trap).
- **Residual:** a non-modal Sheet inside a modal Dialog has no nested trap. Manual screen-reader check
  not performed.

### CAC-F9 · Tooltip Escape inside a dialog (former exception)

- **Observed (both builds):** a tooltip in a `DialogContent`, showing from focus or hover. Escape closed
  the dialog: the dialog's layer handles Escape at the document in the capture phase, before the tooltip's
  trigger and content handlers. With focus elsewhere (a hovered tooltip), Escape never reached the tooltip,
  which WCAG 1.4.13 requires to be dismissable.
- **Why it was an exception:** as an ordinary layer, a showing tooltip would take the first outside click,
  so a click on a dialog's backdrop after a hover would close only the tooltip.
- **Change:** `registerDismissableLayer` accepts `transient: true`. A transient layer takes Escape, but
  outside pointer and focus go to the top non-transient layer, and its hidden ancestors are not exposed.
  `rzTooltip` registers its content as a transient layer while open, and drops its element-level Escape
  handlers (one Escape authority). Escape returns focus to the trigger only if focus was in the content.
- **Tests:** `composition.ts` "in a dialog Escape closes a showing tooltip first, then the dialog"
  (focused and hovered; failed before, both runtimes). `dismissableLayer.test.mjs` transient layer and
  `rzTooltip.test.mjs` layer registration (both failed before). `phase3Regression.test.mjs` updated: the
  tooltip no longer binds keydown listeners.

### Sweep results without a code change

- **Timers:** NavigationMenu, Alert, QuickReference and Clipboard timers are bounded and touch only the
  component's own elements; no global acquisition after removal.
- **Escape outside the layer stack:** NavigationMenu (closes its own menu only). Tooltip was a
  justified exception until CAC-F9.
- **Teleported content in a modal (CAC-F3 class):** Menubar and a modal Sheet opened from inside a
  Dialog are covered by CAC-F8; a non-modal Sheet there has no nested trap.
- **x-syncprop first-descendant fallback:** see CAC-011.
