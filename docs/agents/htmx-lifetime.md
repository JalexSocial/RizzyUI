## htmx integration and component lifetime

RizzyUI markup is rendered on the server and may arrive in a full page, in an htmx swap, in an
out-of-band fragment or after boosted navigation. It may be removed the same way, at any moment,
including while the component is still loading its code or its assets. This file states what a
component must do so that insertion, replacement and removal are always safe. The engineering reference
for script order and the runtime's htmx bridges is
[docs/engineering/client-runtime-and-htmx.md](../engineering/client-runtime-and-htmx.md).

---

### 1. What the runtime already does for you

- **Starting.** Alpine starts every `x-data` element that htmx inserts. Async Alpine loads the bundle
  that owns the component name on first use (`componentBundleManifest.js`); `x-load` chooses when
  (`eager` by default; `visible`, `idle`, `media`, `event`). Applications MUST NOT call
  `Alpine.initTree` after swaps.
- **Teleports.** `htmxTeleportBridge` processes htmx attributes on content teleported to `<body>`.
- **Removal.** Alpine calls `destroy()` on removed components. `alpineOrphanCleanup` also destroys
  components inside a plain wrapper that htmx removed and Alpine would otherwise miss.
- **Early commands.** The lazy-event buffer replays commands that arrived before a component started
  (composability §4).
- **Readiness.** `Rizzy.componentsReady()` resolves when the page's eager components have started;
  `rz:ready` fires once for the initial page.

---

### 2. The lifetime contract (MUST)

1. **`init()` establishes the instance; `destroy()` ends it.** Use Alpine's native methods. A method with
   another name (`cleanup()`, `dispose()`) is never called by Alpine.
2. **Release everything you acquire** in `destroy()`: observers, timers and intervals, `window` /
   `document` listeners (same function reference and capture flag), third-party widgets, layer and focus
   registrations, scroll-lock shares, in-flight requests. `destroy()` MUST be safe after a partial
   `init()` and safe to run once more.
3. **Late work belongs to its instance.** An asset load, a fetch, a timer or a promise can finish after
   `destroy()`. Keep a flag in the factory closure, set it **first** in `destroy()`, and check it where the
   work completes, before you create a widget, write state, move focus or dispatch an event. Check it in
   the callback *and* in the setup method it calls.
4. **Order overlapping requests.** A live instance is not enough: number each request (or abort the
   previous one) and drop success, error and `finally` handling for any request that is no longer the
   latest. Abort and stop debounces in `destroy()`.
5. **Do not acquire after disposal through shared resources.** Shared asset promises stay shared (do not
   cancel a dependency other instances need); only your instance's continuation is skipped.
6. **Same id, new instance.** htmx often replaces a component with a new copy that has the same id. The
   old instance's late work MUST NOT touch the replacement (a lookup by id after a wait can find it):
   the closure flag prevents it.

```javascript
import { require } from '../../runtime/rizzyRequire.js';

export default function rzExample() {
    // Kept outside Alpine's reactive data: the widget must not be proxied.
    let destroyed = false;
    let widget = null;

    return {
        init() {
            const assets = JSON.parse(this.$el.dataset.assets || '[]');
            require(assets, {
                success: () => { if (!destroyed) this.setup(); },
                error: (error) => console.error('[rzExample] Failed to load assets.', error),
            }, this.$el.dataset.nonce);
        },

        setup() {
            if (destroyed || widget) return;
            widget = window.ExampleWidget(this.$refs.target, this.readOptions());
        },

        destroy() {
            destroyed = true;
            widget?.destroy();
            widget = null;
        },
    };
}
```

```javascript
// Request ordering (rzCommand.js, CAC-005)
let requestSeq = 0;
let controller = null;

async function fetchItems(query) {
    const request = ++requestSeq;
    controller?.abort();
    controller = new AbortController();
    const isCurrent = () => !disposed && request === requestSeq;
    try {
        const response = await fetch(url, { signal: controller.signal });
        if (!isCurrent()) return;
        const data = await response.json();
        if (!isCurrent()) return;
        apply(data);
    } catch (e) {
        if (!isCurrent()) return;          // an aborted or superseded request is not an error
        showError(e);
    } finally {
        if (isCurrent()) stopLoading();
    }
}
```

---

### 3. Application code-behind modules

`RzAlpineComponent` modules (`Component.razor.js` / `.razor.ts`) are application code. Their `init()`
runs before child components start; `ready()` runs after `init()` (and its promise) and after every
eager child has started, including teleported children reached through `<rz-proxy>`. Lazy children are
not waited for.

- `ready()` never runs for a module whose component was removed before it became ready; child polling
  stops at removal (CAC-003). The module's own `destroy()` still runs.
- A replacement rendered with the same id is a new instance with its own `ready()`.
- Read child components with `Rizzy.$data(this.$refs.child)` in `ready()`.

---

### 4. Server-driven commands

- Send overlay commands with `HX-Trigger` and a serializable detail: `{"rz:dialog-close": {"id": "edit"}}`
  closes one dialog; `rz:dialog-close` alone closes all (D-29).
- A command for a component in the same response must fire **after** the swap
  (`HX-Trigger-After-Swap`); see composability §4 for what is buffered.
- Browser objects cannot be sent from the server; a payload documented as browser-local (for example
  `originalEvent`) is only available to client code.

---

### 5. Navigation from a component

`RzCommand` items with `href` close all dialogs (`rz:dialog-close`) before navigating, then navigate with
`htmx.ajax` (boosted, URL pushed) when htmx is present. With htmx 4 an error response is swapped into
`<body>` too, so a failed navigation does not leave the old page behind with closed dialogs. Items
without `href` only raise `rz:command:execute` (CAC-013, characterized in `composition.ts`).

---

### 6. Server responses (Rizzy)

Rizzy's `HtmxResponse` setters are no-ops outside htmx requests (D-30) and `ValidationFailed()` still sets
422. Components do not work around upstream framework behavior: report an upstream defect to the Rizzy
repository instead of patching it in each component.

---

### 7. What to test (see testing.md for how)

For every interactive component, as applicable to what it does:

| Scenario | Assertion |
|---|---|
| Inserted by an htmx swap, twice | Starts each time; one working handler each time |
| Ancestor removed while idle | `destroy()` released listeners, widgets, layers and document resources |
| Removed while its asset or request is pending | Nothing is created or written afterwards (zero detached widgets) |
| Replaced by a copy with the same id | Exactly one live widget; the old instance does not touch the new one |
| Responses arriving out of order | The newest request's result (or error) wins |
| Command sent before the component started | Targeted: replayed once to its target; untargeted: SF-039 rule |
| Both runtimes | The same spec runs in `chromium` and `chromium-csp` |
