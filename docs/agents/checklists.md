## Sign-off checklist (version 4.0)

This is the **only** sign-off checklist; `AGENTS.md` and the other delegates link here instead of
repeating it. Check every item that applies to the change. For a MUST you cannot meet, record a
justified exception (scenario, reason, owner, pinning test) in the conformance ledger and mention it in
the pull request.

### Part A · Scope and process

- [ ] **A1 Scope.** Only code related to the task changed; unrelated files are untouched.
- [ ] **A2 Decisions.** No public contract (parameters, ids, `data-slot` names, documented state and
      methods, events and payloads, form field names) changed without a decision; any change is in
      `CHANGELOG.md`, breaking changes under "Breaking" with a migration note.
- [ ] **A3 Existing behavior.** For refactors: compliant keyboard, focus, ARIA, live-region behavior, ids,
      `rz:` events and public hooks were preserved, or deliberately migrated with characterization tests.
      No replacement component was created unless requested.
- [ ] **A4 Generated files.** `npm run build` (packages/rizzyui) and `python eng/generate-directive-rules.py`
      were run when their sources changed, and the output is committed; no generated file was edited by
      hand; JS sources under `packages/rizzyui/src` use LF.

### Part B · Component structure and styling (any rendering change)

- [ ] **B1** `.razor` has `@namespace RizzyUI` and `@inherits RzComponent<…>` / `RzAsChildComponent<…>`.
- [ ] **B2** Root element follows component-authoring §2: `Element="@EffectiveElement"`, `id="@Id"`,
      `@attributes="@AdditionalAttributes"`, `class="@SlotClasses.GetBase()"`, a hardcoded kebab-case
      `data-slot`.
- [ ] **B3** Caller-overridable attributes (`role`, `data-slot`, `type`) come before `@attributes`;
      everything computed comes after (component-authoring §3).
- [ ] **B4** Every styled internal element has `class="@SlotClasses.Get…()"` and
      `data-slot="@….SlotNames.NameOf(…)"`.
- [ ] **B5** `Slots` class (`public sealed partial class Slots : ISlots`, or `{Name}Slots` in
      `Styling/{Name}Styles.cs` for generics) has a `[Slot("kebab-name")]` property for every slot used.
- [ ] **B6** `DefaultDescriptor` covers every slot (generated, or hand-written only where shadcn/ui has no
      counterpart; styling §8); variants on non-base slots use
      `new() { [s => s.Slot] = "…" }`; nullable enum parameters use the non-nullable type in `Variant<T, …>`;
      generic components cast to their `IHas…StylingProperties` interface.
- [ ] **B7** `GetDescriptor() => Theme.ComponentName`; theme registration added in `RzTheme.cs` /
      `RzTheme.StyleProviders.cs` for a new component.
- [ ] **B8** Public members have XML docs; localized defaults are read-only `Effective…` properties.
- [ ] **B9** Only root-level components are prefixed `Rz`.
- [ ] **B10** No Blazor interactivity (`@on…`, `@bind`, `EventCallback` for browser interaction).
- [ ] **B11 shadcn styles.** A component with a shadcn/ui counterpart is mapped in
      `tools/shadcn-reference/mapping/`; `node tools/shadcn-reference/generate-styles.mjs` was run and its
      output committed; the hooks it now maps are removed from `unported-hooks.txt`; `DescriptorParityTests`
      and `StyleCoverageTests` pass; the component looks right in every style in the docs Styles gallery
      (styling §8).

### Part C · Client behavior (any component with `x-data`)

- [ ] **C1 State root.** `x-data`, `x-load="@LoadStrategyOrNull"` and `data-alpine-root="@Id"` on one
      element (alpine §10.2); factory in `lib/components/`, exported from exactly one bundle and mapped in
      `componentBundleManifest.js`.
- [ ] **C2 CSP.** Markup expressions are reads, calls, comparisons and literals; no assignments;
      `x-bind:style` binds an object (alpine §10.1).
- [ ] **C3 Ownership.** Parts are found through `$refs`, ids derived from the component id, or queries
      filtered by nearest owner; a nested instance of the same family is unaffected (composability §1).
- [ ] **C4 Multiple instances.** No module-level instance state; no global lookup by a shared value;
      caller values in selectors are `CSS.escape`d (composability §2).
- [ ] **C5 Lifetime.** `destroy()` releases listeners, observers, timers, widgets, layers and document
      resources; late work checks a closure flag; requests are ordered and aborted on destroy
      (htmx-lifetime §2).
- [ ] **C6 Interaction authority.** One handler decides each interaction; layered components use the
      dismissable layer and no second Escape path overrides a canceled `rz:dismiss` (composability §5).
- [ ] **C7 Modal context.** Teleported floating content is reachable by keyboard and assistive technology
      inside a modal dialog, or the limit is documented (composability §5).
- [ ] **C8 Document resources.** Body or document state is changed only through an owner-counted helper
      (composability §7).
- [ ] **C9 Events.** New public events use `rz:component:action` and `id`; established names unchanged;
      every public event documented (composability §3.3); C# constants match a producer.
- [ ] **C10 Commands.** Window commands follow D-29 targeting; early-command replay is wired where the
      component has an `EventTriggerName` (composability §4).

### Part D · Forms (form-participating components)

- [ ] **D1** Full model path by default, `Name` override, id adopted (forms §1).
- [ ] **D2** Values travel through successful native controls; disabled state excludes the field (forms §2).
- [ ] **D3** Trigger buttons never submit; AsChild trigger children get `type="button"` (forms §3).

### Part E · Accessibility (interactive components)

- [ ] **E1** APG pattern named; deviations explained; keyboard behavior implemented and documented.
- [ ] **E2** ARIA roles, states and id relationships rendered in SSR HTML and kept valid after adopted ids.
- [ ] **E3** Focus entry, containment (where modal) and restoration; announcements polite/assertive as
      documented.

### Part F · Tests (testing §11)

- [ ] **F1** Each defect fixed has a regression that failed before and passes after.
- [ ] **F2** Coverage for every applicable row of the capability matrix (testing §11.3).
- [ ] **F3** Browser specs run in both `chromium` and `chromium-csp`.
- [ ] **F4** Suites run: `dotnet test src/RizzyUI.Tests`; `npm test` (packages/rizzyui);
      `npm run test:integration` and `npm run test:a11y` (src/RizzyUI.Docs) when client behavior changed.
      Anything not run is reported as not run.

### Part G · Documentation (documentation §12)

- [ ] **G1** Docs page exists (new component) or is updated (changed component) in
      `src/RizzyUI.Docs/Components/Pages/Components/`, using the page skeleton.
- [ ] **G2** Parameters table; for interactive components the Alpine state/methods (supported only),
      events (catalog fields), protected directives and reserved refs, form participation, keyboard and
      composition limits.
- [ ] **G2a** Every Alpine state property is marked writable or read-only; each writable one converges
      and has an application→component browser test in both runtimes (alpine §10.8).
- [ ] **G3** New component listed in `src/RizzyUI.Docs/Components/ComponentList.razor`.
- [ ] **G4** Examples work in both runtimes (the docs scan passes).

### Part H · Report

- [ ] **H1** The final report lists changed paths, commands run and their results, what was not run, and
      for accessibility refactors what behavior was preserved, replaced and why (output.md).
