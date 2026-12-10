## Repository Directory Structure

The repository is organized as a .NET solution containing the core Razor Class Library, a documentation site, and a companion NPM package for client-side asset generation.

### `src/RizzyUI` (Core Library)

The main Razor Class Library (RCL) containing all UI components and logic.

* **`Components/`**: The UI components, organized by category (e.g., `Display`, `Form`, `Layout`, `Navigation`).

  * *Structure*: Most components use a split-file pattern: `RzComponent.razor` (markup) and `RzComponent.razor.cs` (logic/styling). Generic components may also have a separate `Styling/` folder.
* **`RzTheme.cs` & `RzTheme.StyleProviders.cs`**: The central registry for component styling definitions (`TvDescriptor`) and theme configuration.
* **`Resources/`**: Contains `.resx` files for localization (e.g., `RizzyLocalization.en.resx`).
* **`Extensions/`**: Service collection extensions and helper methods.
* **`Attributes/`**: Custom attributes used for Alpine code-behind discovery.

### `packages/rizzyui` (Client Assets)

The NPM package responsible for building the CSS (Tailwind) and JavaScript (Alpine.js) bundles distributed with the library.

* **`src/js/lib/components/`**: Individual Alpine.js component definitions (e.g., `rzAccordion.js`, `rzTabs.js`). These map to the `x-data` attributes used in Razor components.
* **`src/js/runtime/a11y/`**: Shared accessibility primitives used across multiple runtime features. Keep one primitive per file, use named exports, and expose them through `src/js/runtime/a11y/index.js`.
* **`src/js/rizzyui.js`**: The main entry point that bootstraps Alpine.js and registers components.
* **`src/css/`**: Tailwind CSS source files.

* **`src/js/runtime/`**: Runtime services shared by components: the bundle loader, early-command buffer
  (`lazyEvents.js`), document scroll lock (`documentScrollLock.js`), orphan cleanup, htmx teleport
  bridge, code-behind loader.
* **`tests/`** and **`src/js/**/__tests__/`**: JS unit tests (`npm test`), including the late-asset
  conformance test.

**Do not edit** `packages/rizzyui/dist` or `src/RizzyUI/wwwroot/js|css`: they are produced by
`npm run build` in `packages/rizzyui` and committed; CI compares them with a fresh Linux build.
JavaScript sources under `packages/rizzyui/src` are checked out with LF (`.gitattributes`); keep them LF.

### `src/RizzyUI.Docs` (Documentation)

A Blazor Web App that acts as the documentation site and component playground.

* **`Components/Pages/Components/`**: Contains the documentation pages for specific components (e.g., `ButtonInfo.razor`). These pages serve as the primary source of usage examples.
* **`Components/ComponentList.razor`**: The side navigation menu listing all available components.

### `src/RizzyUI.Tests` (Unit Tests)

Contains bUnit tests to verify component rendering and logic.

* **`Components/`**: Mirrors the folder structure of `src/RizzyUI/Components` for component-specific tests.

### `src/RizzyUI.Tasks` (Build Tools)

Contains MSBuild tasks used for build-time operations, such as computing source paths for co-located JavaScript modules.

### `src/RizzyUI.Docs` test infrastructure

* **`Components/IntegrationTests/`**: harness pages (`/_tests/*`, only with `Docs:EnableTestPages=true`),
  for example `CompositionHarness.razor`, `OverlayEventsHarness.razor`, `CodeBehindHarness.razor`.
* **`IntegrationTestEndpoints.cs`**: fragment and delay-controlled endpoints for the harness.
* **`tests/integration/`**: Playwright specs against the real app; `*.spec.ts` (standard) and
  `*.csp.spec.ts` (CSP build) entry files share a `feature.ts`.
* **`tests/accessibility/`**: static-fixture widget contracts and axe; **`tests/consumer-smoke/`**,
  **`tests/template/`**: package and template checks.

### `tools/shadcn-reference/` (shadcn/ui styles)

* `generate.mjs`: rebuilds `src/RizzyUI.Tests/Parity/shadcn-reference.json` from a shadcn/ui checkout.
* `mapping/*.mjs` (joined in `mapping/index.mjs`, helpers in `mapping/helpers.mjs`): which descriptor and
  slot takes which shadcn class string or hook.
* `generate-styles.mjs`: writes each mapped component's `.Default.g.cs` partial, the theme styles in
  `src/RizzyUI/Styles/<Style>/RzStyles.<Style>.g.cs`, the parity manifest and the coverage files. See
  `docs/agents/styling.md` §8.

### `eng/`

* `generate-directive-rules.py`: regenerates `src/RizzyUI/Utility/RzDirectiveRules.g.cs`.
* `consumer-smoke-test.sh`, `template-test.sh`, `summit-test.sh`: package, template and Summit checks
  (CI runs them).
* `check-package-contents.py`, `pack-tasks.sh`, `changelog-section.sh`: release tooling.

### Records

* `docs/audits/`: audits, preserved as historical evidence.
* `docs/engineering/`: engineering references and implementation records (for example
  `component-architecture-consistency/`).
* `docs/agents/`: the delegated authoring specifications (this folder).
