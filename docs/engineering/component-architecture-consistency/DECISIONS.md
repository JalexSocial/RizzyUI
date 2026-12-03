# Decisions

Governing decisions D-20 and D-24 to D-32 (2026-11-15 audit and Summit remediation) remain in force.
The owner decisions below were approved on 2026-11-24 and supersede the audit packet's proposals
only where they say so.

## Owner decisions (approved 2026-11-24)

| ID | Decision | Notes |
|---|---|---|
| CAC-D1 | **Stable release scope.** The demonstrated behavioral and public-API defects are 1.0 release blockers: composition, lifecycle, resource ownership, request ordering, event delivery and dismissal. Standard and CSP browser regressions are required where applicable. Cosmetic standardization and unnecessary migration are not blockers. | Blockers: CAC-001–007, CAC-014, CAC-015, plus the CAC-009 guide corrections. |
| CAC-D2 | **Independent nested CalendarProviders are supported.** Each provider owns its state, calendar instances, form fields and coordination; a nested provider must not change another's state or submitted values. Public events stay observable. Teleported Calendar/Popover behavior and native form submission are preserved. | |
| CAC-D3 | **Early command delivery, approved with modification.** Keep the D-29 targeted/broadcast model. Guarantee targeted replay (existing event name, optional `detail.id`) for supported deferred components: latest pending command per event name and target, within the replay window. An initialized sibling must not consume or suppress another component's command. Untargeted broadcasts remain live-only; no deferred broadcast fan-out. Define and test expiry, consumption, removal before init, identity and reused IDs, multiple instances, targeted vs broadcast. Live broadcast stays backward compatible. | The audit's proposed early-broadcast fan-out is **not** adopted. |
| CAC-D4 | **Event compatibility and conventions.** Keep established wire names and payloads. New public events prefer `rz:component:action` and `id`. Distinguish commands, notifications, lifecycle, native events, application broadcasts and internal coordination; public event docs state producer, target, audience, payload, bubbling, cancelation, delivery and replay. Correct C# constants that do not match their producers; correct the five Dialog constants to the runtime names and document the rebuild requirement. No wholesale renaming. | |
| CAC-D5 | **Authoritative guide v4.0.** AGENTS.md stays the entry point; add composability, htmx/lifetime and forms delegates; one sign-off checklist; correct inaccurate guidance early but document new guarantees only once implemented and tested; capability-based conformance testing with documented exceptions. | |
| CAC-D6 | **Shared infrastructure, narrowly.** Approved: shared document scroll-lock ownership, target-aware deferred command delivery, disposal-aware code-behind readiness, public event contract validation, and other evidence-backed narrow corrections. Prefer native Alpine factories and lifecycle. No mandatory wrapper, replacement lifecycle, generalized resource framework or new component framework. New shared abstractions only after two concrete implementations need them. New public APIs or significant contract changes need owner review. | |

## Implementation interpretations

Routine choices made within the approved decisions. None adds a public API.

### I-1 · Targeted replay contract (CAC-D3, CAC-007)

Implemented in `packages/rizzyui/src/js/runtime/lazyEvents.js`.

- **Buffering.** An event with a non-empty `detail.id` is a *targeted command*. It is buffered under
  (event name, id), latest wins, unless a *started* component would have handled it live: a started
  component that filters by id (Sheet) with a matching id, or a started component that does not filter
  by id (Dialog open). An event without `detail.id` keeps the pre-existing SF-039 rule: buffered only
  when no component with that event name has started.
- **Binding to an element.** If, when a targeted event is sent, a not-yet-started component with that
  event name and id is already in the document, the entry is bound to that element and only that
  element can replay it. Removal before initialization therefore drops the command; a later element
  reusing the id does not inherit it. If no such element exists yet (for example the component arrives
  in the same response as an `HX-Trigger-After-Swap`), the first component with that id that starts
  replays it.
- **Consumption.** A starting component consumes the untargeted entry for its event name and the
  targeted entries for its own id (Sheet: element id; Dialog: `modalId` or element id). It never
  consumes an entry targeted at another id.
- **Dialog.** A Dialog's live open handler opens on every event of its name and ignores `detail.id`
  (existing behavior, not changed here). For equivalence its replay also fires for a pending entry
  targeted elsewhere, but leaves that entry for its target.
- **Expiry.** Entries expire after 10 s (existing window); expired entries are pruned on every buffer
  write and read, so never-consumed names no longer accumulate entries.
- **Untargeted.** Not fanned out: the first starting component consumes it (unchanged SF-039 behavior).
  Untargeted live broadcast (D-29) is unchanged.
- **Legacy call.** `takeBufferedEvent(name)` without options keeps its previous behavior (latest entry
  of that name, all removed). Only internal callers exist.
- **Known limitation.** The buffer listens only for event names of components already in the document.
  An event sent before any component with that name exists (for example an `HX-Trigger` fired before
  the swap that inserts the component) is not buffered. This was already the case and is documented,
  not changed.

### I-2 · Document scroll lock (CAC-D6, CAC-002)

`packages/rizzyui/src/js/runtime/documentScrollLock.js`, internal. Owners are counted per instance
(a closure token per Dialog). The first acquire saves `<body>`'s own `overflow-hidden` class and inline
`--page-scrollbar-width`; the last release restores them exactly (the property is removed if the page
had none, where the old code left `0px`). Releasing without holding the lock is a no-op, so destroying a
closed dialog is harmless. State lives on `globalThis` like the lazy-event buffer, because bundles may
carry their own module copy. Only Dialog/AlertDialog lock the page; Sheet never did and still does not.

### I-3 · Code-behind readiness (CAC-D6, CAC-003)

`withCodeBehindLifecycle` keeps a per-instance `disposed` flag set synchronously by a chained
`destroy()` (the module's own `destroy()` still runs, with its return value). After `init()` settles
and between child polls the wrapper checks the flag; `ready()` is skipped for a destroyed instance and
`_rz_ready` still settles. Rejected `init()` still reports `ready() failed`. Applies to code-behind
modules only, not every Alpine factory.

### I-4 · Calendar provider ownership (CAC-D2, CAC-006)

`rzCalendar` dispatches its `rz:calendar:*` events itself (same options as Alpine's `$dispatch`:
bubbling, composed, cancelable) and marks each with the provider it belongs to (its nearest provider
in Alpine scope, which also holds across a teleport). A provider acts on an event only when that
marker, or else the nearest `[x-data="rzCalendarProvider"]` around the event target, is itself.
Events are not stopped: application listeners on outer elements and the document still receive them.

### I-5 · Dropdown Escape authority (CAC-014)

While the menu's dismissable layer is registered, the layer alone decides Escape: the window
`handleWindowEscape` fallback returns without acting. It still closes a menu that opened without a
registered layer. No Razor markup changed.

### I-6 · Calendar constants without a producer (CAC-D4, CAC-015)

`Constants.CalendarEvents.ChangeView` and `SelectDate` named events `RzCalendar` never raises. First
marked `[Obsolete]`; on 2026-11-30 the owner directed their **removal** before 1.0. Package validation
reports CP0002 for each, suppressed in `CompatibilitySuppressions.xml`; CHANGELOG lists the break with
a migration note. (Changing the five Dialog constant *values* produces no package-validation
diagnostic: ApiCompat compares signatures, not literal values, so the rebuild requirement is
documented in the CHANGELOG instead.)

### I-7 · Asset-completion guards (CAC-012)

Carousel (CAC-004), Calendar and Combobox use the DateEdit pattern: a closure `destroyed` flag set in
`destroy()` and checked when the asset load completes and before construction. Construction is also
skipped when a widget already exists. The shared asset promise is untouched.

### I-8 · Interactive child inside a trigger (follow-up finding CAC-F1)

Verified in Chromium: `<button data-slot="dropdown-menu-trigger"><button>Open</button></button>` parses
as an empty trigger button followed by an inert "Open" button, so the demo would not open its menu and
would add an empty tab stop. `DropdownMenuDemo`, `PopoverDemo`, `DialogDemo` (`DialogClose`) and
`DrawerDemo` (`SheetClose`) had the pattern; none of the 52 components under
`src/RizzyUI.Docs/Components/Examples` is rendered by any docs page (they compile only; correction
2026-12-02: 17 of them are rendered, by the home page and the Table page, and the four were not among them;
the 35 unrendered ones, including these four, were removed), so no live
page was broken. A crawl of all 128 docs routes in Development produced no warning, and the Hugo user
docs and templates contain no instance. Fixes: `AsChild` on the four examples, and a Development
warning in `RzAsChildComponent` (category `RizzyUI.Composition`) for a component whose element is
`button` or `a`, rendered without `AsChild`, whose child root is `RzButton`, `RzLink`, or a
`button`/`a`/`input`/`select`/`textarea` element or markup. A warning, not an exception: it is
consistent with the D-25 binding warnings and does not break an application on upgrade.
Unrendered examples remain as docs debt (P6 decides whether to wire or remove them).

## Items for owner review

| Item | Why it needs review | Status |
|---|---|---|
| `CalendarEvents.ChangeView` / `SelectDate` (I-6) | Public API removal. | **Decided 2026-11-30: removed.** |
| Dialog open ignores `detail.id` | A targeted Dialog open would be a new live contract (D-29 covers close only). Not changed. | No change proposed; raise only if needed. |
| Docs example `DropdownMenuDemo` nests `RzButton` in a non-`AsChild` `DropdownMenuTrigger` | Observed while building the CAC-014 fixture. | **Resolved 2026-11-30**, see I-8. |
