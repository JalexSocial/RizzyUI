## 10. Alpine.js Integration & Asset Bundling

Read with `docs/agents/composability.md` (ownership, events, layers) and
`docs/agents/htmx-lifetime.md` (insertion, removal, late work).

RizzyUI components that require client-side interactivity leverage Alpine.js. The integration follows a specific pattern for defining components, managing their assets, and ensuring CSP compliance.

### 10.1 Alpine.js API Restrictions (CSP Build)

**It is CRITICAL to understand and adhere to these API restrictions when writing Alpine.js code for RizzyUI components.** Since Alpine.js, when built for Content Security Policy (CSP) compliance, can no longer interpret strings as plain JavaScript, it has to parse and construct JavaScript functions from them manually.

Due to this limitation, component state and logic live in the component factory (10.4), and markup refers to them by name. The CSP build (`@alpinejs/csp` 3.15) parses a safe subset of expressions: property reads (`colorPicker.value`), method calls with arguments (`setValue(colorPicker.value)`), comparisons and literals. It **rejects property assignment** (`colorPicker.value = x`), which is what `x-model="a.b"` and handlers such as `x-on:click="state.open = true"` compile to; use a method (`x-on:input="setValueFromInput"`) or a one-way binding instead. Bind `x-bind:style` to an object, not a CSS string: a string is applied with `setAttribute('style')`, which a policy without `'unsafe-inline'` styles blocks.

For example, an inline component like this **will not work** with the CSP build:

```html
<!-- Bad -->
<div x-data="{ count: 1 }">
    <button @click="count++">Increment</button>
    <span x-text="count"></span>
</div>
```

However, breaking out the expressions into external APIs, the following is **valid** with the CSP build:

```html
<!-- Good -->
<div x-data="counter">
    <button @click="increment">Increment</button>
    <span x-text="count"></span>
</div>
```

```javascript
Alpine.data('counter', () => ({
    count: 1,
    increment() {
        this.count++
    },
}))
```

The CSP build supports accessing nested properties (property accessors) using the dot notation:

```html
<!-- This works too -->
<div x-data="counter">
    <button @click="foo.increment">Increment</button>
    <span x-text="foo.count"></span>
</div>
```

```javascript
Alpine.data('counter', () => ({
    foo: {
        count: 1,
        increment() {
            this.count++
        },
    },
}))
```

**Key Takeaways for LLMs:**

* **Define `x-data` in a component factory** (10.4). Never inline `x-data` objects.
* **Keep expressions to reads and calls**: property reads (`count`, `foo.bar`), method calls, also with
  arguments (`select(item.id)`), comparisons and literals work in the CSP build.
* **Never assign in an expression**: `count++`, `isActive = !isActive` and `foo.bar = x` (including
  `x-model="foo.bar"`) fail in the CSP build. Put the change in a method.
* Bind `x-bind:style` to an object, not a CSS string.

### 10.2 Where the Alpine state lives (state root)

A component with client behavior has exactly one **state root**: the element that carries
`x-data="rzComponentName"`. Choose its position by layout (composability §1.1):

* **On the rendered root** when the root is the natural owner (overlays, providers):

  ```razor
  <div data-slot="dialog" @attributes="RootAttributes"
       x-data="rzModal" x-load="@LoadStrategyOrNull"
       id="@Id" data-alpine-root="@Id" ...>
  ```

* **On an inner element** when the wrapper is a semantic or layout element the caller restyles or
  retags (Tabs, Calendar, Chart):

  ```razor
  <HtmlElement Element="@EffectiveElement" data-slot="tabs" @attributes="@AdditionalAttributes"
               id="@Id" class="@SlotClasses.GetBase()">
      <div x-data="rzTabs" x-load="@LoadStrategyOrNull" data-alpine-root="@Id" class="contents"
           data-assets="@_assets" data-nonce="@Nonce">
          @ChildContent
      </div>
  </HtmlElement>
  ```

Rules for the state root:

* `x-data` and `x-load="@LoadStrategyOrNull"` MUST be on the same element. `LoadStrategyOrNull` omits
  `x-load` when `LoadStrategy` is empty (`RzAlpineComponent` treats an empty strategy as `eager`, because
  it must load its module).
* `data-alpine-root="@Id"` MUST be on the state root and MUST equal the component's effective id
  (`Rizzy.$data(id)`, `Rizzy.$data(wrapper)` and `x-syncprop` resolve through it).
* `data-assets` and `data-nonce` go on the state root when the component loads assets.
* The caller's `x-data`, `x-init` and `x-load` are reserved (D-24) and throw; never let unmatched
  attributes reach the state root unchecked (`RzComponent.AdditionalAttributes` applies the rules).
* The name follows `rzComponentName` (`RzFancyThing` → `rzFancyThing`).

### 10.3 Asset Declaration and Loading (Centralized)

Components **do not** hardcode asset URLs. Instead, they declare their dependencies using logical keys, which are resolved to URLs from a central configuration.

1. **Define Asset Keys (`.razor.cs`):**

   * The component defines a `ComponentAssetKeys` parameter, which is a `string[]`. This parameter should have a default value containing the logical keys for its required assets.
   * Example:

     ```csharp
     // In RzFancyThing.razor.cs
     [Parameter]
     public string[] ComponentAssetKeys { get; set; } = ["FancyThingCoreScript", "SomeOtherDependency"];
     ```

2. **Resolve and serialize the URLs (`.razor.cs`)** with `SerializeAssetUrls` from `RzComponent`, which
   looks each key up in `RizzyUIConfig.AssetUrls` (with its SRI hash when configured) and returns the
   JSON for `data-assets`. Call it in `OnParametersSet`:

   ```csharp
   // In RzFancyThing.razor.cs
   private string _assets = "[]";

   protected override void OnParametersSet()
   {
       base.OnParametersSet();
       _assets = SerializeAssetUrls(ComponentAssetKeys);
   }
   ```

3. **Load them in the factory** with `require()` (10.4). The runtime shares one in-flight load per URL
   across instances; never cancel a shared load for one instance, skip only your own continuation.

### 10.4 Alpine Component Definition (Individual JavaScript File)

* Each Alpine component (e.g., `rzFancyThing`) has its own file:
  `packages/rizzyui/src/js/lib/components/rzFancyThing.js`.
* The file default-exports a **factory function** that returns the component object. It does not call
  `Alpine.data` itself; the runtime registers every component lazily (see 10.5).
* To load third-party assets listed in `data-assets`, import the loader:
  `import { require } from '../../runtime/rizzyRequire.js';`. It returns a promise and accepts URL
  strings or `{ src, integrity }` objects (Subresource Integrity).
* Implement `destroy()` for anything that outlives the element (observers, timers, window or
  document listeners, third-party instances). Alpine calls it when htmx or Alpine removes the
  element; a method with another name (for example `cleanup()`) is never called.
* **Work that finishes after `init()` belongs to the instance that started it.** htmx can remove the
  element while an asset, a fetch or a timer is pending, and Alpine's `destroy()` does not cancel it.
  Keep a `destroyed` flag in the factory closure, set it first in `destroy()`, and check it when the
  pending work completes (in the load callback and in the setup method), before creating a widget,
  writing state or dispatching events. For overlapping requests a live instance is not enough: number
  each request and drop any answer that is not the latest. The full contract, with examples, is in
  `docs/agents/htmx-lifetime.md` §2; `tests/lateAssetConformance.test.mjs` checks every asset adapter.
* **Declare every field you assign.** A field set with `this.x = ...` that the returned object does not
  declare is written by Alpine to the **outermost** enclosing `x-data` scope, not to this component, so
  every instance on the page shares it (each docs preview once shared one resize callback, and only one
  preview resized). Declare it in the returned object (`observer: null`), or keep it in the closure.
  Writing to an enclosing component on purpose (`accordionItem` sets its accordion's `selected`) must be
  listed in `src/js/lib/components/__tests__/declaredFields.test.mjs`, which checks every component.
* Keep third-party widget instances in the factory **closure**, not in the returned data object:
  Alpine wraps returned data in a reactive proxy, and some libraries (Chart.js) break when proxied.
* Keep the state root in the closure (`let root; init() { root = this.$el; }`) when a method may run
  from a handler bound on a part: there `this.$el` is the part, not the root (composability §1.2).
* Own only your parts: filter enumerated parts by their nearest owner (composability §1.2).

**Example: `packages/rizzyui/src/js/lib/components/rzFancyThing.js`**

```javascript
import { require } from '../../runtime/rizzyRequire.js';

export default function rzFancyThing() {
    // Set by destroy(); a load that finishes later must not set anything up.
    let destroyed = false;

    return {
        someProperty: '',
        observer: null,

        init() {
            this.someProperty = this.$el.dataset.initialFancyValue || 'default';
            const assets = JSON.parse(this.$el.dataset.assets || '[]');
            const nonce = this.$el.dataset.nonce;

            if (assets.length === 0) {
                this.setup();
                return;
            }

            require(assets, nonce)
                .then(() => this.setup())
                .catch(error => console.error('[rzFancyThing] Failed to load assets.', error));
        },

        setup() {
            if (destroyed) return;
            this.observer = new ResizeObserver(() => this.layout());
            this.observer.observe(this.$el);
        },

        layout() { /* ... */ },

        destroy() {
            destroyed = true;
            this.observer?.disconnect();
            this.observer = null;
        },
    };
}
```

### 10.5 Alpine Component Registration (bundle and manifest)

Components are registered lazily: the runtime loads the bundle that owns a component the first
time an element with that `x-data` name appears. There is no eager registration.

1. Export the factory from exactly one bundle in `packages/rizzyui/src/js/bundles/` (choose the
   feature cluster it belongs to):
   ```javascript
   // packages/rizzyui/src/js/bundles/menu-runtime.js
   export { default as rzFancyThing } from '../lib/components/rzFancyThing.js';
   ```
2. Map the component name to that bundle in
   `packages/rizzyui/src/js/runtime/componentBundleManifest.js`:
   ```javascript
   rzFancyThing: 'menu-runtime',
   ```
3. Put `x-data="rzFancyThing"` and `x-load="@LoadStrategyOrNull"` on the same element in the
   `.razor` file (10.2), with `data-alpine-root="@Id"`.
4. Run `npm run build` in `packages/rizzyui` and commit the regenerated `dist/` and
   `src/RizzyUI/wwwroot` files; CI checks that they match a fresh build.

### 10.6 Application code-behind modules

Applications put page-specific Alpine logic next to their own Razor components with
`RzAlpineComponent` and a `Component.razor.js` / `.razor.ts` module (`[RzAlpineCodeBehind]`). These are
application code, not library components: they own business state and orchestrate RizzyUI components
through documented methods and events.

* Props arrive through `this.$props` (C# names by default).
* `init()` runs before child components start. Read child components in **`ready()`**, which runs after
  `init()` (and its promise) and after eager children, including teleported ones reached through
  `<rz-proxy>`. `ready()` never runs after the component was removed (htmx-lifetime §3).
* The reference is `docs/engineering/alpine-code-behind.md`; the test helper
  `@jalexsocial/rizzyui/testing` (`mountCodeBehind`) mounts a module under happy-dom or jsdom.

### 10.7 Reaching a component from script: `Rizzy.$data`

`Rizzy.$data(idOrElement)` returns a component's Alpine data:

* by **id**: the element with `data-alpine-root="<id>"` (teleported roots included);
* by **element**: the element's own component, a component wrapper's inner state root, or the root an
  `<rz-proxy data-for>` stands for; a plain element returns its nearest component.

It returns `undefined` (and warns) when the component has not started: its code may still be loading.
It never returns an ancestor's data for a component that has not started or for a component wrapper
(CAC-011). Call only documented methods and read only documented state; everything else is internal.

### 10.8 Public state: readable and writable (CSC-D1 to CSC-D4)

What application code may read or assign on a component (through `x-syncprop` or `Rizzy.$data`) is
exactly what the component's **Alpine API** docs list. Everything else is internal.

* **List public state in one table with a Writable column**, and public methods in a separate table
  (documentation §12.5). A member not listed is internal and may change without notice. Do not list
  handlers, adapters or helpers (`onListKeydown`, `initTomSelect`, `syncSelectedState`).
* **Writable means convergent (CSC-D2).** A property marked writable MUST, when assigned from outside,
  update everything the component owns (rendered state, ARIA, posted form fields, a third-party
  widget) through the same path a user's own interaction takes; normalize or reject invalid values
  (rejecting restores the previous value); and dispatch the component's change event once. `x-syncprop`
  assigns the property and never calls a method, so implement it with `$watch` on the property (it also
  sees in-place array mutation), routed to the component's own update path. Guard against the
  component's own writes with a comparison against the last applied value, not a flag: watchers run in
  a microtask. Getters and setters are optional, not required.
* **Read-only state.** A component MAY offer only methods for a change (RzProgress, RzDialog) and list the
  property as read-only. Use read-only when assigning the property would skip a contract the methods
  keep, such as a cancelable before-event.
* **Change events (CSC-D3).** The component's existing change event fires once per effective change,
  whatever caused it (user, method, `x-syncprop`, `Rizzy.$data`), and never for a no-op write or the
  server-rendered initial value. Register the watcher after setting the initial state in `init()`. An
  `x-syncprop` initial sync that changes the value is an effective change.
* **Visibility stays method-first (CSC-D4).** Open and close go through each family's methods and
  commands. Open flags are readable; a flag is writable only where assigning it keeps every contract
  (RzSheet `open`, RzCollapsible `isOpen`).
* **No canonical `value` alias** before 1.0 (CSC-D5), and no shared state or mutation abstraction
  (CSC-D6).
