## 11. Testing

Tests prove behavior where it happens. A defect fix or a behavior change is done only when a test that
**failed before the change passes after it**, on the path users take. Pick tests by the capabilities
your component has; not every category applies to every component.

### 11.1 Which tool tests what

| Responsibility | Tool | Location | Run |
|---|---|---|---|
| Server rendering: markup, attributes, ids, `data-slot`, classes, directive rules, form field names, localization, public C# contracts | bUnit + xUnit | `src/RizzyUI.Tests` | `dotnet test src/RizzyUI.Tests` |
| Client algorithms and sequencing: factories, runtime helpers, lifecycle and ordering with stubs | `node --test` (+ happy-dom, Alpine) | `packages/rizzyui/tests`, `packages/rizzyui/src/js/**/__tests__` | `npm test` in `packages/rizzyui` |
| Real components in a real browser: keyboard, focus, ARIA, directives, htmx swaps, teleports, native forms, teardown, timing | Playwright against the docs app (real Razor, packaged JS) | `src/RizzyUI.Docs/tests/integration`; harness pages in `src/RizzyUI.Docs/Components/IntegrationTests` (`/_tests/*`) | `dotnet build`, then `npm run test:integration` in `src/RizzyUI.Docs` |
| Accessibility widget contracts on static fixtures, axe | Playwright | `src/RizzyUI.Docs/tests/accessibility` | `npm run test:a11y` in `src/RizzyUI.Docs` |
| Every docs page: axe, console errors, dangling references, both runtimes | Playwright docs scan | `src/RizzyUI.Docs/tests/integration/docs-scan*.ts` | `npm run test:docs-scan` in `src/RizzyUI.Docs` |
| The published package as a consumer uses it | consumer smoke | `eng/consumer-smoke-test.sh`, `src/RizzyUI.Docs/tests/consumer-smoke` | CI job (or the script locally) |
| The `dotnet new` template | template tests | `eng/template-test.sh`, `src/RizzyUI.Docs/tests/template`, `templates/` | CI job (or the script locally) |
| Whole application flows | Summit demo app | `eng/summit-test.sh` | CI job (or the script locally) |

### 11.2 Mandatory rules

* **Failing before, passing after.** Write the regression first and run it against the unfixed code
  (for browser specs: build the docs app with the old assets). Record that it failed. Then fix.
* **Both runtimes.** Every browser spec for client behavior runs in the `chromium` (standard) and
  `chromium-csp` (CSP build, enforced policy) projects. Write the scenarios once in a shared
  `feature.ts` exporting `defineFeatureSpecs(runtime)`, plus two thin entry files `feature.spec.ts` and
  `feature.csp.spec.ts`.
* **Real components first.** Exercise the actual Razor component through a harness page under `/_tests/`
  (mapped only with `Docs:EnableTestPages=true`). Use simulated markup only for what the real component
  cannot reach.
* **Observable behavior.** Assert what a user, a form or an application listener observes: focus, ARIA,
  visible state, `FormData`, posted fields, event counts, widget constructions. Private counters alone
  are not evidence.
* **No retries.** The integration config fails on the first error; flaky timing is a bug in the test or
  the component. Wait for conditions (`expect.poll`, `toBeFocused`) rather than fixed sleeps, except to
  prove that something does *not* happen.
* **Do not claim what you did not run.** Report skipped suites and environmental blockers separately
  from failures.

### 11.3 Capability matrix

Apply every row that matches what the component does.

| Capability | Required coverage |
|---|---|
| Renders markup (every component) | bUnit: default render, caller `id`, class merge, pass-through attributes, `data-slot`, localized defaults |
| Has an Alpine factory | Browser: starts in both runtimes; two instances on one page; inserted by an htmx swap twice |
| Owns parts (triggers, items, panels) | Browser: a nested instance of the same family does not affect it (keys, selection, state) |
| Loads assets or starts async work | JS (`lateAssetConformance.test.mjs` style): no setup after destroy; browser: removal while pending creates nothing |
| Makes requests | Browser: out-of-order responses (stale success and stale error), removal while pending |
| Listens on window/document, or uses observers/timers | JS or browser: released after destroy; repeated swaps do not accumulate listeners |
| Overlay / layered | Browser: Escape and outside click close only the top layer; canceled `rz:dismiss` keeps it; focus returns; inside a modal dialog it is reachable by keyboard and assistive technology |
| Uses a document resource (scroll lock) | Browser: two instances, reverse order, removal of an idle instance, pre-existing page state restored |
| Public events | Browser: payload, target, bubbling, cancel effect, delivery count at `document`; C# constants match (`PublicEventConstantsTests`) |
| Receives commands | Browser: targeted vs broadcast, early command before start, wrong id ignored |
| Form participation | bUnit: names and ids; browser: `FormData` and a real POST; disabled excluded; native `change` |
| Writable Alpine state (alpine §10.8) | Browser, per writable property: an application write (`x-syncprop` and `Rizzy.$data`) updates rendered state, ARIA and the posted value; invalid values normalized or rejected; the change event once per effective change, none for a no-op or the initial render (`state-contract.ts`) |
| AsChild | bUnit: element, markup and component child; reserved directives; computed binding in both spellings; trigger `type` |
| Keyboard / APG pattern | Browser: every documented key, orientation, disabled items, focus restoration |
| Teleported content | Browser: the logical owner receives its events; ownership with two instances |
| Code-behind | JS (`mountCodeBehind`) and browser: `ready()` after children, never after removal |
| Styled from shadcn/ui (styling §8) | `DescriptorParityTests` (every style, every variant case, from the generated manifest) and `StyleCoverageTests`; check the docs Styles gallery |

### 11.4 Harness pages

Harness pages live in `src/RizzyUI.Docs/Components/IntegrationTests` with `@page "/_tests/<name>"` and
`@layout HarnessLayout`. Fragment endpoints for htmx scenarios go in `IntegrationTestEndpoints.cs`
(delay-controlled endpoints make response order deterministic). `CompositionHarness.razor`
(`/_tests/composition`) holds the composition scenarios; add a section there for a new composition when
it fits. To control a third-party asset in a test, hold its CDN request with `page.route` and count
constructions with a property setter installed by `page.addInitScript` (see the Carousel and
Calendar/Combobox specs in `composition.ts`).

### 11.5 bUnit scaffold for a new component (on request)

When a full scaffolded suite for a new component is requested, follow this structure. RizzyUI is SSR
only: bUnit verifies rendered markup and server-side behavior, never client interactivity.

**SSR-only reminder (CRITICAL):**

* Do not write tests that depend on Blazor interactivity or client-side event dispatch into .NET (for example asserting that an `EventCallback` was invoked by a simulated click).

**Existing accessibility behavior refactors (CRITICAL):**

* Before refactoring existing accessibility behavior, inspect current bUnit tests, Playwright tests, JavaScript tests and component docs.
* Add characterization tests before changing behavior that is not already covered: keyboard handling, focus management, ARIA roles/states/properties, ID relationships, live-region behavior, `rz:` events, generated IDs, public data attributes, slot names, and docs examples that represent supported usage.
* When migrating behavior into a shared primitive from `packages/rizzyui/src/js/runtime/a11y/`, keep tests at the component boundary to prove the component still exposes the same public behavior.

* **File Location and Naming:**

  * Test files should reside in the `src/RizzyUI.Tests/Components/` directory, mirroring the component's path under `src/RizzyUI/Components/`.
  * Example: For `src/RizzyUI/Components/Fancy/RzFancyThing/RzFancyThing.razor`, the test file would be `src/RizzyUI.Tests/Components/Fancy/RzFancyThingTests.cs`.
  * Use file-scoped namespaces matching the directory structure within the test project (e.g., `namespace RizzyUI.Tests.Components.Fancy;`).

* **Test Class Structure:**

  * Test classes MUST inherit from `BunitAlbaContext`.
  * Test classes MUST implement `IClassFixture<WebAppFixture>`.
  * The constructor MUST accept a `WebAppFixture` parameter and pass it to the `base(fixture)` constructor.
  * The `WebAppFixture` (via `BunitAlbaContext`) handles the setup of essential services like `IHttpContextAccessor`, `IRizzyNonceProvider`, and automatically calls `AddRizzyUI()`, which registers `TwMerge` and the default `RzTheme`.

  ```csharp
  // Example: src/RizzyUI.Tests/Components/Fancy/RzFancyThingTests.cs
  using Bunit;
  using Microsoft.AspNetCore.Components; // For RenderFragment, etc.
  using RizzyUI.Components.Fancy.RzFancyThing; // Import the component being tested
  // Add other necessary using statements (e.g., Blazicons, System.Linq.Expressions)

  namespace RizzyUI.Tests.Components.Fancy; // File-scoped namespace

  public class RzFancyThingTests : BunitAlbaContext, IClassFixture<WebAppFixture>
  {
      // private readonly IAlbaHost _host; // Only needed if testing HTTP interactions via Alba

      public RzFancyThingTests(WebAppFixture fixture) : base(fixture)
      {
          // _host = fixture.Host; // Store if needed for Alba HTTP tests
          // Services.AddRizzyUI(); // This is ALREADY CALLED by WebAppFixture, no need to call again.
      }

      // ... Test methods ...
  }
  ```

* **Test Method Guidelines (`[Fact]` or `[Theory]`):**

  1. **Default Render Test:**

     * Render the component with minimal or no parameters (or only required ones like `Id`).
     * Assert the root element exists and has the correct default tag (e.g., `div` unless overridden).
     * Verify the `Id` is correctly applied.
     * Assert that `cut.Find("selector").ClassList` contains the expected base classes from the `DefaultDescriptor`.
     * Assert default ARIA attributes (e.g., `role`, default `aria-label` if applicable from localization).
     * If the component uses Alpine.js:

       * Assert the state root (`[data-alpine-root='@Id']`) carries `x-data` (alpine.md §10.2).
       * Assert `x-data` attribute matches the component's Alpine module name.
       * Assert `data-assets` attribute is present and contains the JSON serialized URLs resolved from the default `ComponentAssetKeys`.
       * Assert `data-nonce` attribute is present.

  2. **Parameter Variation Tests:**

     * For each significant parameter, create tests to verify its effect on rendering.
     * **CSS Classes:** Use `cut.Find("selector").ClassList.Contains("expected-class")`. Verify that dynamic style provider methods (e.g., `GetSizeCss`, `GetVariantCss`) are correctly applying classes.
     * **ARIA Attributes:** Assert that ARIA attributes change correctly based on parameters (e.g., `aria-expanded`, `aria-pressed`, `aria-current`).
     * **Conditional Rendering:** Assert elements are rendered or hidden based on boolean parameters (e.g., `ShowIcon`, `Dismissable`).
     * **Content Parameters:**

       * Test `Label` parameter vs. `ChildContent` precedence if applicable.
       * Verify `RenderFragment` parameters like `ChildContent`, `LeadingIcon`, `TrailingIcon`, `HeaderContent`, `FooterContent` are rendered correctly.
       * For icons (`SvgIcon?`), assert that `<Blazicon Svg="@IconParameter" ... />` is rendered with appropriate classes and `aria-hidden="true"` if decorative.

  3. **Accessibility Tests:**

     * Explicitly verify that `AriaLabel` parameter, when set, overrides any default.
     * Verify that if `AriaLabel` is *not* set, the component applies a default localized ARIA label (retrieved via `Localizer["ComponentName.DefaultAriaLabel"]`).
     * Check for other critical ARIA attributes relevant to the component's role.

  4. **Interaction Tests (if applicable):**

     * For interactive components (e.g., buttons, toggles), simulate user actions:

       * `cut.Find("button").Click()`
       * `cut.Find("input").Change("new value")`
     * Assert that component state (if exposed or reflected in markup/ARIA) changes as expected.

     **SSR-only clarification for the Interaction Tests subsection (CRITICAL):**

     * The above interaction patterns must **not** be used to validate Blazor client interactivity in RizzyUI.
     * If included at all, interaction simulations must be limited to verifying **static markup** outcomes or server-side-rendered differences driven by parameters, not client-side state changes in .NET.

  5. **Styling and `AdditionalAttributes`:**

     * Verify that classes passed via `AdditionalAttributes` (e.g., `<RzFancyThing class="my-custom-style">`) are correctly merged into the root element's class list.
     * Verify other `AdditionalAttributes` are passed through to the root element.

  6. **Localization of Defaults:**

     * Test that default text values (e.g., for `AriaLabel`, `Placeholder`, `Title` if not provided by user) are correctly sourced from `Localizer["ComponentName.ResourceKey"]`.

* **bUnit Assertions:**

  * Use `cut.Find("css-selector")` to locate elements.
  * Use `element.MarkupMatches("expected html")` for precise structural and attribute checks. Use `diff.MissingAttributes` or `diff.MissingChildren` from the diff result for debugging.
  * Use `element.ClassList` for asserting CSS classes.
  * Use `element.GetAttribute("attribute-name")` for asserting attribute values.
  * Use `cut.Instance` to access the component instance's properties and methods if needed (e.g., to check the `_assets` field).

* **Output Format:**

  * In copy/paste delivery, include requested test files in the output block (`docs/agents/output.md`); with direct repository access, add them in place.

### 11.6 Notes on the tools

* **Teleported markup in bUnit.** Content inside `<template x-teleport>` is not reached by `cut.Find`;
  query the template's content: `((IHtmlTemplateElement)cut.Find("template")).Content.QuerySelector(…)`
  (`RzSelectTests`), or assert on `cut.Find("template").ToHtml()`.
* **Real Alpine under happy-dom.** `packages/rizzyui/tests/helpers/mountAlpine.mjs` mounts server-shaped
  markup with the real Alpine and a component's factory (`mount`, `key`, `collect`, `wait`), as
  `rzSelect.test.mjs` and `rzMessageScroller.test.mjs` do. happy-dom has no layout, so fake the geometry a
  test depends on. Under happy-dom an `x-bind` on an attribute that the markup also renders statically may
  not replace it; leave the static attribute out of the test markup and assert the bound value.
* **`$el` in methods.** A factory method run from a handler on a child element sees that element as
  `this.$el`. Keep the root from `init()` (`this._root = this.$el`) for root lookups; a test that drives the
  component only through `Alpine.$data(root)` will not catch this, so drive it through the markup's handlers.
