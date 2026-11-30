# Component inventory and coverage

**279 concrete source entries were indexed** across 104 directory-derived families. There are 273 Razor component files plus six public, concrete C#-only component types. The one component-tree _Imports.razor is excluded. The RCL's project-level _Imports is outside the tree. All 273 Razor files were scanned with their paired code-behind when present. No orphaned .razor.cs file was found. This is full source-discovery coverage, not 279 independent manual or browser certifications.

| Layer | Count and reconciliation | Evidence |
|---|---|---|
| Components and parts | 101 Rz-prefixed entries among 279. Prefix is a naming count, **not** a claim that every one is a separately marketed root. Some Rz-prefixed types are helpers, providers, or internal implementation. | [Component index](components.csv) · [Markup, parameter and styling detail](component-details.json) |
| C#-only scope | FragmentComponent, HtmlElement, RzStep, RzThemeProvider, RzThemeHeadOutlet and the concrete framework-derived RzInputCheckboxGroupBase. The last is described in source as a base for checkbox groups. | Included in the index; abstract classes, DTOs, options, style providers and configuration builders support components and do not add component rows. |
| Runtime | 54 names assigned to 12 bundles. Each matched exactly one export in its declared bundle. 53 first-party files in lib/components were indexed. A single file can expose multiple factories. | [Ownership reconciliation](bundles.csv) · [Factory APIs, lifecycle and imports](factories.csv) |
| Runtime exceptions | `rzColorPicker` is registered and exported but no component Razor/code-behind reference to that exact factory name was found. Its provider has a different name. No deletion is justified without checking external usage. App code-behinds resolve separately through x-load-src. RzEmpty deliberately has no runtime. | [componentBundleManifest.js](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/packages/rizzyui/src/js/runtime/componentBundleManifest.js) [codeBehindLoader.js](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/packages/rizzyui/src/js/runtime/codeBehindLoader.js) |
| Navigation and docs | All 74 navigation entries in ComponentList resolve to a page route. A page can document a whole component family. Exact type mentions found component docs for all Rz-prefixed entries except RzModalPrimitive and RzInputCheckboxGroupBase, both implementation-oriented. | [Navigation-to-page-to-component map](navigation.csv). A page mentioning a type is evidence of reference, not an assessment of documentation quality. |
| Composition and verification | 35 component entries have a direct AsChild text signal. Inherited behavior needs verification from the base path. Source test mentions, bUnit cases, JS tests, real-app and Summit specs serve different purposes. | [Per-family conformance ledger](family-conformance.csv) · [Testing strategy](08-testing-and-conformance-strategy.md) |

| Area | Rows | Area | Rows |
|---|---:|---|---:|
| Navigation | 86 | Form | 55 |
| Feedback | 44 | Layout | 31 |
| DataTable | 18 | Display | 15 |
| Document | 8 | Utility | 5 |
| Typography | 4 | Text | 3 |
| Theme | 3 | TextAnimations | 2 |
| Infrastructure | 2 | Interactivity | 1 |
| Internal | 1 | SpecialEffects | 1 |

### How to use the evidence

Start in components.csv for the Razor or C# source. Its factory column joins to bundles.csv and factories.csv, including shared subcomponent factories. The component detail file includes declared parameters, inherited type expressions, configuration, data-slot/part markers, attribute forwarding and styling paths. Its numbered excerpts combine Razor then code-behind; use the primary source and code-behind columns for exact file positions. Computed attributes, properties inherited from framework/base classes and value changes implemented by a widget require reading their referenced source. Exact method presence is not an API promise.

Use family-conformance.csv to assign a work package. Its status is intentionally open where only source references exist. Inspect related root behavior before categorizing a passive child as an independent state owner. Static components need SSR, style and attribute checks. Native controls also need submission/disabled behavior. Stateful, compound and overlay families need independent instances, owned discovery and teardown. Widget adapters additionally need interrupted startup and actual vendor teardown. Application infrastructure needs readiness, proxy, scope and cross-component integration.

### Reproduction and boundaries

From the repository root run `python docs/audits/2026-11-24-component-architecture-consistency/inventory.py`. Discovery starts with tracked paths, excludes generated dist/wwwroot and third-party/vendor files from source counts, and reads the first-party runtime, Razor, C#, docs, samples and test references. Public C#-only concrete component declarations are reconciled explicitly. Navigation links are matched to actual @page routes. Static source signals are deliberately labeled as such. Presence of x-show is not proof of ownership, a listener is not proof of a leak, and a reference from a test file is not proof that its behavior is asserted.

The source scan covers the suite. Manual inspection concentrated on the ownership routes and issues documented in the findings, the framework/base classes, all nine delegated guide specifications and existing engineering/test infrastructure. Browser probes were concentrated on measurable risks; family-level support in all HTMX modes and assistive technologies remains an implementation verification task.

[Audit index](README.md) · [Findings](FINDINGS.md)
