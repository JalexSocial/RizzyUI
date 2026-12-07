## Composability: ownership, instances, events, layers

RizzyUI components are composed: several on one page, nested inside each other, inside application
Alpine scopes, teleported to `<body>`, replaced by htmx. This file states the rules that make those
compositions reliable. It is mandatory reading for any component with client state.

Background: the [2026-11-24 audit](../audits/2026-11-24-component-architecture-consistency/04-component-identity-and-composition-audit.md)
found that failures came from two owners sharing a DOM boundary, a document resource or an event name.
Each rule below names the defect it prevents.

---

### 1. Ownership

A component **instance** owns:

- its **identity**: the effective id (the caller's `id`, adopted per D-26, or a generated one) and every
  id derived from it (`{id}-content`, `{id}-trigger`, …);
- its **state**: the Alpine data on its state root;
- its **parts**: the elements it rendered for itself (triggers, panels, inputs, hidden fields), including
  parts that Alpine teleported elsewhere;
- the **document resources** it acquired (a scroll-lock share, a layer on the dismissable stack, window
  listeners, a third-party widget);
- its **pending work** (asset loads, requests, timers).

It owns nothing else. In particular **DOM containment does not establish ownership**: a component nested
inside another component's panel, slot or child content is an independent instance.

#### 1.1 Where the state lives (the state root)

The state root is the element with the component's `x-data`. Choose it by layout, not by habit:

| Layout | Example | Rule |
|---|---|---|
| State on the rendered root | `RzDialog`, `RzSheet`, `RzPopover`, `RzCalendarProvider` | The root carries `x-data`, `id` and `data-alpine-root="@Id"`. |
| State on an inner element | `RzTabs`, `RzCalendar`, `RzChart` | The wrapper carries `id`; a child carries `x-data` and `data-alpine-root="@Id"`. Use this when the wrapper is a semantic or layout element the caller may restyle or retag. |
| State on an `AsChild` child | triggers, `RzClipboard AsChild` | The child receives the component's directives; see component-authoring §4. |

Every component MUST render `data-alpine-root="@Id"` on its state root. `Rizzy.$data(id)`,
`Rizzy.$data(wrapperElement)` and `x-syncprop` resolve a component through it (CAC-011).

#### 1.2 Owned parts: never "all matching descendants"

A query such as `this.$el.querySelectorAll('[role="tab"]')` also returns the parts of a nested instance
of the same family. That was CAC-001 (outer Tabs selecting an inner trigger) and CAC-F6 (nested
Accordion). Rules:

- **MUST** filter enumerated parts by their **nearest owner**:
  `el.closest('[x-data="rzTabs"]') === root` or `el.closest('[data-slot="accordion"]') === accordion`.
- **MUST** ignore events that originate in a nested instance (for example a key from a nested tab list:
  `event.target.closest('[role="tablist"]') !== event.currentTarget`).
- **SHOULD** use `$refs` for single, known parts and `:scope >` for direct-child transport elements
  (`rzCalendarProvider`'s hidden inputs, `rzDataTable`'s state input).
- **MUST** capture the state root in the factory closure during `init()` when a method can run from a
  handler bound on a part: inside such a handler Alpine's `this.$el` is the *part*, not the root.

```javascript
export default function rzTabs() {
    let root = null;                       // the x-data element, captured once
    return {
        init() { root = this.$el; this.refreshTriggers(); },
        refreshTriggers() {
            this._triggers = [...root.querySelectorAll('[role="tab"]')]
                .filter(trigger => trigger.closest('[x-data="rzTabs"]') === root);
        },
        onListKeydown(e) {                 // bound on the tab list: this.$el is the list
            if (e.target.closest('[role="tablist"]') !== e.currentTarget) return;
            /* … */
        },
    };
}
```

#### 1.3 Teleported parts have a logical owner

Overlay panels and menu content are teleported to `<body>` (`<template x-teleport="body">`), so they are
not descendants of their component. Alpine keeps the teleported subtree in the component's scope.

- **MUST** reach a teleported part through `$refs`, an id derived from the component's id, or an
  explicit owner marker; **MUST NOT** look it up globally by a value two instances can share. CAC-F5:
  two `RzMenubar`s with `MenubarMenu Value="file"` opened each other's content until the content was
  marked `data-menubar="<menubar id>"`.
- **MUST** `CSS.escape` any caller-controlled value interpolated into a selector.
- Events from a teleported part do not bubble to the component's ancestors. When a consumer contract
  needs them there, dispatch on the logical owner as well (SF-057, `rzCalendar`), and mark the event so
  the owner can tell its own events from a nested instance's (§1.4).

#### 1.4 Nested instances of the same family

Nested instances are supported unless a component's docs state otherwise. Coordination between a
component and its parts MUST name the owner:

- `RzCalendarProvider` (CAC-D2): `rzCalendar` dispatches its `rz:calendar:*` events marked with the
  provider in its Alpine scope (`event.rzCalendarProvider`); a provider adopts only events it owns, and
  falls back to the nearest provider element around the event target. Events still bubble, so
  application listeners keep hearing them. Two nested providers post independent form fields.
- **MUST NOT** call `stopPropagation()` to keep an event from an outer instance: that also hides it from
  the application.

---

### 2. Multiple instances

- Instance state MUST live in the factory (closure or returned object), never in module-level
  variables. Module-level state is only for document-wide registries designed for it (§7).
- Global lookups MUST be keyed by the instance's id, never by a shared configuration value.
- Two instances that listen to the same window event name MUST NOT consume each other's commands
  (§4).
- Tests for a stateful family MUST include at least two instances on one page.

---

### 3. Events

#### 3.1 Kinds of events

| Kind | Direction | Example | Rule |
|---|---|---|---|
| **Command** | application/server → component | `rz:dialog-close`, `rz:sheet-close`, a configured `EventTriggerName`, `rz:toast` | Listened for on `window`. Optional `detail.id` targets one instance (D-29). Serializable detail. |
| **Notification** | component → application | `rz:tabs-change`, `rz:toggle:change`, `rz:command:execute`, `rz:datatable:state-changed` | Dispatched on the component root, bubbling. Serializable payload with the instance `id` where addressable. |
| **Lifecycle** | component → application | `rz:modal-initialized`, `rz:modal-after-open`, `rz:datatable:ready`, `rz:ready`, `rz:init` | Same as notifications; say whether it fires once or per change. |
| **Cancelable before-event** | component → application, with veto | `rz:modal-before-open`, `rz:modal-before-close`, `rz:dismiss` | `cancelable: true`; the producer MUST check `defaultPrevented` and honor it on every path (CAC-014). |
| **Native event** | browser | `change`, `input`, `click`, `keydown` | Prefer the native event when one exists (`RzCalendarProvider` raises `change`); a semantic event does not replace native form behavior. |
| **Application broadcast** | document-wide | `rz:theme-change`, `screen:change` | Only for genuinely document-wide state. |
| **Internal coordination** | component ↔ its parts | `rz:calendar:init` / `click-day` between `rzCalendar` and its provider | May be observable, but its payload is not a public contract unless documented. |

#### 3.2 Conventions (CAC-D4)

- **Keep established wire names and payloads.** Do not rename existing events; do not add aliases (a
  listener bound to both names would run twice).
- **New public events** use `rz:component:action` (`rz:sheet:open`, `rz:menubar:checked-change`) and
  `id` for the instance identifier.
- Dispatch notifications with `new CustomEvent(name, { detail, bubbles: true })` on the state root (or
  `$dispatch`, which also sets `composed` and `cancelable`). Set `cancelable: true` only when the
  producer honors the veto.
- **Payloads** MUST be serializable for anything a server or another tab could send or receive. Browser-
  local objects (`originalEvent`, a widget instance, DOM elements, callbacks) MAY appear in a payload
  only when documented as browser-local; never send `TItem` instances or server object graphs.
- **C# constants** in `RizzyUI.Constants` MUST name an event the runtime raises or listens for
  (`PublicEventConstantsTests` enforces it). A constant's value is compiled into callers: changing one
  needs a CHANGELOG entry telling consumers to rebuild.

#### 3.3 Documenting an event

Every public event's documentation states: **producer** (component and file), **dispatch target**
(root element, window, document), **audience**, **detail** (field by field; mark browser-local fields),
**bubbles**, **cancelable** and what canceling does, **when** it fires (once, per change, on complete
value), **delivery count** (see below) and **replay** behavior for commands.

**Delivery count.** A listener on `document` can receive more than one dispatch for one interaction
when a component dispatches on both a physical and a logical target:

| Event | Dispatches per interaction | Why |
|---|---|---|
| `rz:menubar:checked-change` | 2 at `document` when the menu is teleported (item and menubar) | So listeners on the item and on the menubar both hear it. Deduplicate at `document` by `event.target`. |
| `rz:calendar:*` in a popover | 2 at `document` (teleported calendar and provider) | SF-057: the provider must hear a teleported calendar. |
| `rz:calendar:range-complete` in a popover | up to 2 (provider and teleported calendar) | Markup inside the popover can react. |

#### 3.4 Public event catalog

| Event | Producer | Target | Bubbles / cancelable | Detail |
|---|---|---|---|---|
| `rz:init` | bootstrap | `document` | — | none; before Alpine starts |
| `rz:ready` | bootstrap | `document` | — | `{ Rizzy }`; once, when the page's eager components started |
| `rz:module-error` | code-behind loader | `document` | — | `{ name, url, error }` (error is browser-local) |
| `rz:modal-initialized` | Dialog / AlertDialog | root | yes / no | `{ modalId, bodyId, footerId }` |
| `rz:modal-before-open` | Dialog / AlertDialog | root | yes / **yes**: keeps it closed | `{ modalId, originalEvent }` (originalEvent browser-local) |
| `rz:modal-after-open` | Dialog / AlertDialog | root | yes / no | `{ modalId }` |
| `rz:modal-before-close` | Dialog / AlertDialog | root | yes / **yes**: keeps it open | `{ modalId, reason }` |
| `rz:modal-after-close` | Dialog / AlertDialog | root | yes / no | `{ modalId }` |
| `rz:dialog-close` (command) | app/server | `window` | — | optional `{ id }` (D-29) |
| `rz:sheet:open` / `rz:sheet:close` | Sheet | root | yes / no | `{ id }` |
| `rz:sheet-close` (command) | app/server | `window` | — | optional `{ id }` |
| `rz:dismiss` | dismissable layer | layer root | yes / **yes**: keeps the layer | `{ reason, layerId, originalEvent }` |
| `rz:tabs-change` | Tabs | the activated trigger or the tab list (bubbles through the state root) | yes / yes (not honored) | `{ value }` |
| `rz:toggle:change` | Toggle | root | yes / no | `{ pressed, value }` |
| `rz:command:select` / `rz:command:execute` | Command | root | yes / yes (not honored) | `{ value }` / `{ value, href }` |
| `rz:menubar:checked-change` | Menubar items | item and menubar | yes / no | `{ type, value, checked, group }` |
| `rz:combobox:change` | Combobox | root | yes / yes (not honored) | `{ id, selectId, name, … }` values and labels |
| `rz:file-input:state-change` | FileInput | root | yes / no | `{ source, count, names }` |
| `rz:inputotp:oninput` / `rz:inputotp:onchange` | InputOTP | root | yes / yes (not honored) | previous and current value, context |
| `rz:colorpicker:onchange` | ColorPicker(Provider) | root | yes / yes (not honored) | value plus browser-local callback and elements |
| `rz:copy` / `rz:copy-failed` | Clipboard | the element the handler ran on (bubbles) | yes / yes (not honored) | `{ id, text }` / `{ id, reason, error }` (error browser-local) |
| `rz:calendar:click-day`, `click-week-number`, `click-month`, `click-year`, `click-arrow`, `change-time` | Calendar | calendar root (+ provider when teleported) | yes / yes (not honored) | widget values plus browser-local `event` |
| `rz:calendar:init` / `rz:calendar:destroy` | Calendar | as above | yes / yes (not honored) | `{ instance }` (browser-local) / `{}` |
| `rz:calendar:range-complete` | CalendarProvider | provider (+ teleported calendar) | yes / no | `{ start, end }` |
| `rz:datatable:*` | DataTable | root | yes / no | `componentId` plus normalized state (see the DataTable docs) |
| `rz:toast` and `rz:toast:show/update/dismiss/clear/batch` (commands) | app/server | `window` | — | toast options; serializable |
| `rz:toast:shown/updated/dismissed/cleared` | toast manager | `window` | no / no | toast id and state |
| `rz:theme-change` | theme | `window` | — | `{ mode, darkMode, prefersDark, source }` |
| `rz:server-error` | Rizzy | `document` | — | failed request info (see Rizzy docs) |

**Ordering.** Dialog `after-open` and `after-close` are dispatched one tick after the state changes. A
close command that arrives in the same tick as an open therefore yields before-open, before-close,
after-open, after-close; do not assume strict open/close pairing for such back-to-back commands.

"Cancelable (not honored)" means the event object is cancelable because `$dispatch` makes every event
cancelable, but canceling has no effect. Do not document it as a veto.

---

### 4. Commands and early delivery

**Live commands (D-29).** One event name per overlay kind. Without `detail.id` every listening instance
reacts (broadcast); with `detail.id` only the instance with that id reacts. A Sheet filters its open and
close events by id; a Dialog filters close by id and opens on every event of its configured open name.

**Commands sent before the component started (CAC-D3).** Components load their code on demand, so a
command can arrive first (an `HX-Trigger` right after the page loads). The runtime buffers it
(`runtime/lazyEvents.js`):

- A **targeted** command (`detail.id`) is kept per event name and id, latest wins, when no started
  component would have handled it live. If its target is already in the page but not started, the entry
  is bound to that element: only it can replay the command, so **removing the target before it starts
  drops the command**, and a later element reusing the id does not inherit it. If the target is not in
  the page yet, the first component with that id to start replays it.
- An **untargeted** command keeps the SF-039 behavior: kept only when no component with that event name
  has started, replayed once by the first that starts. There is **no deferred fan-out**: untargeted
  broadcasts are otherwise live-only.
- A started sibling never consumes or suppresses another instance's targeted command.
- Entries expire after **10 seconds**.
- **Limit:** the buffer listens only for event names of components already in the document. A command
  sent before any component with that name exists is not buffered. Send it with
  `HX-Trigger-After-Swap` when the response itself inserts the component.

A component that replays commands calls
`takeBufferedEvent(name, { element: this.$el, ids: [this.$el.id], filtersById: true })` in `init()`
(`filtersById: false` for a component whose live handler ignores `detail.id`), and marks itself with
`this.$el.__rzFiltersEventsById = true` when it filters by id.

---

### 5. Layers: Escape, outside interaction and focus

Overlays that can stack (Dialog, Sheet, DropdownMenu and its submenus, Popover, Menubar) register with
the shared dismissable layer (`runtime/a11y/dismissableLayer.js`) **while open** and unregister on close
and in `destroy()`.

A Tooltip registers as a **transient** layer (`transient: true`). It takes Escape, so Escape closes a
showing tooltip before anything below it, wherever focus is (WCAG 1.4.13). Outside pointer and focus pass
through to the layer below, so a click on a dialog's backdrop still reaches the dialog. A transient layer
does not expose hidden ancestors.

- **One authority.** Escape and outside pointer/focus go to the **top** layer only. The layer dispatches
  a cancelable `rz:dismiss` on its root; if canceled, nothing closes. A component MUST NOT keep a second
  Escape path (a `keydown.escape.window` handler, an element-level Escape handler) that acts while its
  layer is registered; such handlers return early when the layer exists and serve only as a fallback
  (CAC-014, CAC-F4).
- **Each submenu is its own layer**, so one Escape closes one level, and focus returns to the item that
  opened it.
- **Inside a modal dialog** (CAC-F3). Floating content is teleported to `<body>`, outside the dialog's
  focus trap and hidden by its inert trap. Therefore:
  - registering a layer clears `aria-hidden="true"` on the layer root so assistive technology can reach
    it;
  - a floating component that opens inside an `[aria-modal="true"]` ancestor activates its own nested
    focus trap while open (`x-trap="trapActive"`), which pauses the dialog's trap and resumes it on
    close; it moves focus into its content once the trap is active and returns it to the trigger.
  - Alpine activates the nested trap about 15 ms after it is switched on, and until then the dialog's
    trap pulls focus back. Enter the content with `focusInsideNestedTrap` (`runtime/a11y/nestedTrapFocus.js`),
    which retries until focus stays inside; return focus to the trigger after `$nextTick`, once the
    nested trap is released.
  - The trap must contain everything keyboard focus moves between while open. A Menubar teleports all
    its menus into one portal element (`data-slot="menubar-portal"`) that holds the trap, so
    ArrowLeft/Right between menus stays inside it. A modal Sheet holds the trap on its panel, next to its
    own focus scope (the scope handles Tab only where focus-trap did not already move focus).
  - Registering a layer clears `aria-hidden` on its root and the root's ancestors below `<body>`, since the
    dialog's inert trap hides the `<body>` child, which can be a wrapper (Sheet) or a portal (Menubar).
- **Known limits** (documented exceptions): a non-modal Sheet (`Modal="false"`)
  inside a modal Dialog has no nested trap.

---

### 6. Application scopes and synchronization

- RizzyUI owns the component's `x-data`, `x-init` and `x-load` (D-24); application state lives on an
  ancestor element or store.
- Read a component's documented state and call its documented methods through `Rizzy.$data(idOrElement)`.
  It returns the component's own data, or `undefined` (with a warning) when the component has not
  started; it never returns an ancestor's data for a component wrapper or for an element inside an
  unstarted component (CAC-011). In code-behind modules call it in `ready()`, not `init()`.
- Synchronize with `x-syncprop="parentPath -> componentProp"`. By default it binds to the nearest
  application scope (skipping RizzyUI component scopes); `.direct` binds to the immediately enclosing
  scope, `data-syncprop-parent="selector"` to an explicit element, `.init-child` seeds the parent from the
  component. On a component wrapper it is forwarded to the component's state root.
- Only state the component's docs list as writable is a sync target in the application→component
  direction; read-only state syncs one way. A writable property converges and announces the change once
  (alpine §10.8, CSC-D1 to CSC-D4).
- Do not publish private helpers (for example the module's `waitForRoot`) as global API.

---

### 7. Shared document resources

A resource with one instance per document (the `<body>` scroll lock, the layer stack, the live
announcer, the early-command buffer) MUST be owned through a helper that counts or stacks owners. An
instance releases only what it acquired; destroying an instance that never acquired the resource MUST be
harmless; the last release restores what the page had before the first acquire.

- `runtime/documentScrollLock.js` (CAC-002): `acquireScrollLock(owner)` / `releaseScrollLock(owner)` with a
  per-instance owner object kept in the factory closure.
- Helper state that must be shared across bundle chunks lives on `globalThis` (`__rzScrollLock`,
  `__rzPendingEvents`), because bundles may carry their own copy of a module.
- Never toggle a document-level class or property directly from a component.

---

### 8. Developer-controlled markup

Some families deliberately leave markup to the developer: `RzDataTable` (headless, D-22/D-23), slots and
templates (`CommandItemTemplate`, Combobox templates), `RzTable`. Ownership rules apply to the parts the
component renders and to the data it manages; they do not restrict the developer's markup. Do not reduce
that flexibility for uniformity.

---

### 9. Supported compositions

| Composition | Status | Pinned by |
|---|---|---|
| Two or more instances of any family on one page | Supported | family suites; `composition.ts` (menubars) |
| Nested Tabs, nested Accordion | Supported | `composition.ts` |
| Nested `RzCalendarProvider`s (inline or popover calendar), each posting its own field | Supported | `composition.ts` |
| DropdownMenu (with submenus), Popover, Menubar or a modal Sheet inside a modal Dialog | Supported (keyboard, AT, layered Escape) | `composition.ts` |
| Dialog inside Dialog, Dialog from a Command | Supported | `overlay-events.ts`, `command.ts` |
| Component inside an application Alpine scope with `x-syncprop`, both directions for writable state | Supported | `directives.ts`, `state-contract.ts` |
| Any interactive component in an htmx swap, repeated | Supported | `harness.spec.ts`, `codebehind.ts`, `datatable.ts` |
| Tooltip inside a Dialog: Escape closes the tooltip first | Supported | `composition.ts` |
| Arbitrary chains of nested `AsChild` wrappers | Only where a family documents it | `AsChildRulesTests` |
