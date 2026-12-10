# Authoring RizzyUI Components: The Definitive Guide

**Version 4.0 · 2026-11-30 · supersedes version 3.5 (February 2026)**

This file is the **authoritative entry point** for anyone, human or AI coding agent, who changes RizzyUI
components, their client runtime, their tests or their documentation. Read it first. It states the
architecture, the rules that are not negotiable, where the detailed rules live, the canonical examples
to copy, and the single sign-off checklist. A developer should be able to author a new RizzyUI component
by following this guide and its delegated specifications, without reconstructing undocumented decisions
from existing components.

Version 4.0 follows the [2026-11-24 component architecture consistency audit](docs/audits/2026-11-24-component-architecture-consistency/README.md)
and its remediation ([implementation records](docs/engineering/component-architecture-consistency/README.md)).
Every guarantee stated here is implemented and covered by tests; where a guarantee has a known limit,
the limit is stated next to it.

---

## 1. The architecture in one paragraph

RizzyUI components render **server-side HTML**. Razor defines the semantic structure, styling slots,
configuration and bindings; C# validates parameters and computes attributes. **Alpine.js factories own
client state** and use Alpine's native `init()` and `destroy()`. **htmx may insert, replace or remove
that HTML at any time**, so an interactive component must establish its own state when it is inserted,
act only on the parts it owns, and release what it acquired when it is removed, including work that
finishes after removal. Components preserve their public parameters, effective ids, native form
behavior, keyboard behavior, styling slots and documented events. Everything runs under both the
standard runtime (`rizzyui.js`) and the CSP runtime (`rizzyui-csp.js`, a Content Security Policy without
`unsafe-eval`).

What RizzyUI is **not**: it is not a Blazor interactive library (no circuit, no `EventCallback` for
browser interaction), it does not replace Alpine or htmx, and it does not have a component framework of
its own on top of Alpine. Narrow shared runtime helpers exist where several components need the same
guarantee (layers, focus, scroll lock, deferred commands); there is no mandatory wrapper or replacement
lifecycle.

---

## 2. How to read the rules

Rules in this guide and its delegates use these levels. They are deliberate; do not upgrade or
downgrade them in your own work.

| Level | Meaning | What you do |
|---|---|---|
| **MUST / MUST NOT** | Mandatory. Violations are defects. | Follow it, or record a justified exception (below) before merging. |
| **SHOULD / SHOULD NOT** | Recommended practice. | Follow it unless you have a reason; state the reason in the pull request. |
| **MAY** | A supported alternative. | Choose it when it fits; both options are correct. |
| **Exception** | A documented, owner-visible deviation from a MUST. | Record it in the component's conformance entry (`docs/engineering/component-architecture-consistency/CONFORMANCE-STATUS.csv` or its successor) with the scenario, reason, owner and the test that pins the behavior. |
| **Public contract** | Behavior consumers rely on: parameters, rendered ids and ARIA relationships, `data-slot` names, documented Alpine state and methods, documented events and their payloads, form field names, CSS hooks. | Change only with a decision, a CHANGELOG entry and, if breaking, a migration note. |
| **Internal** | Everything else, even if a JavaScript object happens to expose it (runtime handles, observers, private Alpine fields, undocumented helper names). | Free to change; do not document it as API. |
| **Deprecated** | Kept for compatibility, scheduled for removal. | Do not use in new code; marked `[Obsolete]` in C# or noted in the docs. |

---

## 3. Non-negotiables

These apply to every change. Each links to the delegate that explains it.

1. **SSR only.** Components MUST NOT require Blazor interactivity: no `@onclick`, `@onchange`,
   `@onsubmit`, `@bind`, no `EventCallback` for browser interaction, no circuit-dependent state. Client
   behavior is Alpine (and htmx for server round trips). → `docs/agents/alpine.md`
2. **CSP-safe Alpine.** Component state and logic live in a factory in
   `packages/rizzyui/src/js/lib/components/`; markup refers to them by name. Markup expressions MUST be
   reads, calls, comparisons and literals, never assignments; `x-bind:style` binds an object. The same
   component MUST work in both runtimes. → `docs/agents/alpine.md` §10.1
3. **One owner per instance.** A component instance owns its state, its parts, its form fields and the
   document resources it acquired. It MUST NOT discover, change or coordinate the internals of an
   independent instance, including a nested instance of its own family. DOM containment alone does not
   establish ownership. → `docs/agents/composability.md` §1
4. **Lifetime safety.** Anything that outlives the element (observers, timers, window or document
   listeners, third-party widgets, requests) MUST be released in `destroy()`. Work that completes
   after `init()` (asset loads, fetches, timers) MUST check that its instance is still alive before it
   creates anything, writes state or dispatches events; overlapping requests MUST be ordered so only the
   latest result is applied. → `docs/agents/htmx-lifetime.md`
5. **One decision-maker per interaction.** Each user interaction (a click, a key, a dismissal) has one
   authoritative handler. Layered overlays decide Escape and outside interaction through the shared
   dismissable layer; a component MUST NOT add a second path that overrides a canceled `rz:dismiss`.
   → `docs/agents/composability.md` §5
6. **Reserved directives and attribute precedence** (decisions D-20, D-24–D-27). A component owns its
   `x-data`, `x-init` and `x-load`; supplying them through unmatched attributes throws. Caller
   `x-on:*` runs alongside the component's handlers. Bindings the component computes win in both Alpine
   spellings (`x-bind:attr` and `:attr`). Caller `role`, `data-slot` and `type` override; a caller `id`
   is adopted and every internal reference derives from it. → `docs/agents/component-authoring.md` §3
7. **Public events are contracts.** Established wire names and payloads do not change. New public
   events use `rz:component:action` and `id` for addressable targets; every public event is documented
   with producer, dispatch target, audience, payload, bubbling, cancelation and delivery semantics. C#
   event constants MUST match a runtime producer (a test enforces it). → `docs/agents/composability.md` §3
8. **Native forms.** Form-participating components post the full model path (D-28) unless `Name`
   overrides it, post only through successful native controls, and keep native submission and model
   binding working without script. Trigger buttons MUST NOT submit forms. → `docs/agents/forms.md`
9. **Accessibility is public API.** Interactive components name their APG pattern, implement keyboard,
   focus, ARIA and announcement behavior, preserve compliant behavior during refactors, and test it.
   → `docs/agents/accessibility.md`
10. **Tests by capability.** Every defect fix lands with a regression that fails before the fix and
    passes after. Behavior is verified where it happens: SSR in bUnit, algorithms in the JS package tests,
    browser behavior in real-Razor Playwright specs run in **both** the standard and CSP projects.
    → `docs/agents/testing.md`
11. **Documentation is part of the change.** Every new component has a docs page in
    `src/RizzyUI.Docs/Components/Pages/Components/` and a navigation entry in
    `src/RizzyUI.Docs/Components/ComponentList.razor`; every modified component's page is updated in the
    same change. → `docs/agents/documentation.md`
12. **Generated files are generated.** Do not edit `packages/rizzyui/dist`, `src/RizzyUI/wwwroot/js`,
    `src/RizzyUI/wwwroot/css`, `src/RizzyUI/Utility/RzDirectiveRules.g.cs`, the shadcn-generated
    `*.Default.g.cs` partials and `src/RizzyUI/Styles/**/*.g.cs` by hand. Run `npm run build` in
    `packages/rizzyui`, `python eng/generate-directive-rules.py` and
    `node tools/shadcn-reference/generate-styles.mjs` (`docs/agents/styling.md` §8), and commit their
    output; CI fails when it drifts. JavaScript sources under `packages/rizzyui/src` MUST use LF line
    endings (the bundles' source maps embed them).

---

## 4. Governing decisions

The operative rules below come from owner decisions. Historical plans explain *why*; this guide and its
delegates say *what to do*. When they disagree, the newer decision wins and the guide must be corrected.

| Decision | Rule in one line | Where it is applied |
|---|---|---|
| D-20 | Caller `role`, `data-slot`, `type` override; everything else a component computes wins. | component-authoring §3 |
| D-21 | Deterministic ids are opt-in per `RzIdScope`. | component-authoring §3 |
| D-22, D-23 | `RzDataTable` is headless; the application owns its data and markup. | composability §8, forms §5 |
| D-24 | `x-data` is reserved; internal handlers attach programmatically where practical; semantic events; `x-syncprop` for parent sync. | alpine §10.2, composability §6 |
| D-25 | `AsChild` follows D-24: provenance, child scope rejected, computed bindings win. | component-authoring §4 |
| D-26 | Consumer ids are adopted and internal references derive from them. | component-authoring §3 |
| D-27 | Protected-directive rules (`x-on`, `x-bind`, `x-show`/`x-cloak`/`x-transition`, `x-ref`, `x-model`). | component-authoring §3 |
| D-28 | Inputs post the full model path; `Name` overrides. | forms §1 |
| D-29 | One close event per overlay kind, optional `detail.id` target; untargeted closes all. | composability §4 |
| D-30 | (Rizzy) htmx response setters are no-ops outside htmx requests. | htmx-lifetime §6 |
| D-31 | `RzDataTable` state travels as one versioned JSON input plus a model binder. | forms §5 |
| D-32 | `RzCalendarProvider` posts `Name` / `StartName` / `EndName` and raises `change` when complete. | forms §4 |
| CAC-D1 | Composition, lifecycle, ownership, ordering, delivery and dismissal defects block 1.0. | this guide |
| CAC-D2 | Independent nested `RzCalendarProvider`s are supported. | composability §1, forms §4 |
| CAC-D3 | Targeted early commands replay to their target; untargeted broadcasts stay live-only. | composability §4 |
| CAC-D4 | Keep established event names; new events use `rz:component:action` and `id`; constants match producers. | composability §3 |
| CAC-D5 | This guide is authoritative; one checklist; capability-based conformance tests. | this guide |
| CAC-D6 | Narrow shared infrastructure only where two components need the same guarantee. | §9 |
| CSC-D1–D4 | Docs list public Alpine state with a Writable column; writable state converges and sends its change event once; overlays stay method-first. | alpine §10.8, composability §6 |
| CSC-D5–D7 | No `value` alias before 1.0; no renames or shared mutation layer; `rzColorPicker` removed. | alpine §10.8 |

Sources: [D-20–D-32](docs/audits/2026-11-15-rizzyui-initial-audit/DECISIONS.md) ·
[CAC-D1–D6](docs/engineering/component-architecture-consistency/DECISIONS.md) ·
[CSC-D1–D7](docs/audits/2026-12-06-component-state-contract-review/DECISIONS.md) ·
[Summit decision analysis](docs/engineering/summit-decisions.md).

---

## 5. Delegated specifications

Each delegate covers one domain. They extend this guide; if a delegate contradicts this guide, this guide
wins and the delegate is a defect to fix.

| File | Covers |
|---|---|
| `docs/agents/repository-structure.md` | Where things live: library, runtime package, generated output, tests, harness pages, templates, CI. |
| `docs/agents/component-authoring.md` | Razor/C# structure, root element and state owner, attribute precedence, `AsChild`, ids, naming, icons. |
| `docs/agents/styling.md` | Styling-engine (`RizzyUI.Variants`) descriptors, slots, semantic tokens, variants. |
| `docs/agents/alpine.md` | CSP rules, factories, asset loading, bundle registration, code-behind modules, `Rizzy.$data`. |
| `docs/agents/composability.md` **(new)** | Ownership, multiple and nested instances, teleports, events and commands, layers, shared document resources, synchronization, limits. |
| `docs/agents/htmx-lifetime.md` **(new)** | Insertion, replacement and removal; disposal; late work; request ordering; server commands; readiness. |
| `docs/agents/forms.md` **(new)** | Field names, native controls, `FormData`, trigger buttons, Calendar and DataTable transport, model binding. |
| `docs/agents/accessibility.md` | APG patterns, keyboard, focus, ARIA, announcements, shared a11y primitives, layers in modals, localization. |
| `docs/agents/testing.md` | Test responsibilities, the capability matrix, harness pages, standard/CSP pairs, failing-before rule. |
| `docs/agents/documentation.md` | Docs page skeleton, API and event tables, examples, navigation. |
| `docs/agents/output.md` | How to report work: direct edits vs copy/paste delivery. |
| `docs/agents/checklists.md` | **The single sign-off checklist.** |

### Read set by task

Everyone reads this file and `docs/agents/checklists.md`. Then add:

| Task | Also read |
|---|---|
| New component or change to rendering / parameters | component-authoring, styling, documentation, testing |
| Component with client state (any `x-data`) | + alpine, composability, htmx-lifetime, accessibility |
| Overlay, menu, popover or anything teleported | + composability §5 (layers), accessibility §8.2 (modals) |
| Form-participating component | + forms |
| Runtime work in `packages/rizzyui/src/js/runtime` | alpine, composability, htmx-lifetime, testing |
| Accessibility refactor of an existing component | component-authoring §6, accessibility, testing, documentation |
| Event or command added or changed | composability §3–§4, documentation §12.5 |
| Tests only | testing |
| Documentation only | documentation (validate the affected example or link) |
| Styling / theming only | styling, component-authoring |

---

## 6. Canonical examples

Copy the pattern from the example that matches your component. Each example satisfies the guarantees
it demonstrates and is pinned by the listed tests.

| Category | Source | What it shows | Verified by |
|---|---|---|---|
| Static styled element | `src/RizzyUI/Components/Display/RzBadge/` | Root element, slot descriptor, caller attributes and class merge. No client factory. | bUnit `RzBadge` tests; `StaticFamilyConformanceTests` pattern |
| Native control with a semantic event | `src/RizzyUI/Components/Form/RzToggle/`, `packages/rizzyui/src/js/lib/components/rzToggle.js` | Factory state, `rz:toggle:change`, a hidden field that posts only while pressed, caller `x-on:click` alongside. | bUnit; `directives.ts`; JS unit |
| Third-party widget with assets | `src/RizzyUI/Components/Form/RzDateEdit/`, `rzDateEdit.js` (also `rzCarousel.js`) | Asset keys → `data-assets`, `require()`, raw widget handle in the closure, `destroyed` flag checked when the asset arrives, idempotent `destroy()`. | `tests/lateAssetConformance.test.mjs`; `composition.ts` carousel spec |
| Compound component with owned parts | `src/RizzyUI/Components/Navigation/RzTabs/`, `rzTabs.js` | Inner state root, parts filtered by nearest owner, AsChild trigger ids (D-26), computed bindings in C#. | `composition.ts` nested tabs; `ComputedBindingAliasTests`; `rzTabs.test.mjs` |
| Overlay | `src/RizzyUI/Components/Feedback/RzDialog/`, `rzModal.js` | Teleported panel and `<rz-proxy>`, cancelable before-events, D-29 targeted close, shared scroll lock, focus scope and dismissable layer, early-command replay. | `overlay-events.ts`; `real-components.a11y.ts` |
| Chart-style adapter | `src/RizzyUI/Components/Display/RzChart/`, `rzChart.js` | JSON config script, canvas ref, raw instance outside Alpine's proxy, theme listener released in `destroy()`. | `chart.ts`; `lateAssetConformance.test.mjs` |
| AsChild composition | `src/RizzyUI/RzAsChildComponent.cs`, `RzAsChildComponent.CloneFragment.cs`, e.g. `<RzClipboard AsChild><RzButton>` | One child, provenance of forwarded directives, child scope rejected, computed bindings win, trigger child gets `type="button"`. | `AsChildRulesTests`; `AsChildTriggerTypeTests`; `ComputedBindingAliasTests` |
| Application code-behind | `src/RizzyUI/Components/Interactivity/RzAlpineComponent*`, `docs/engineering/alpine-code-behind.md`, `packages/rizzyui/src/js/lib/codeBehindLifecycle.js` | Module next to the component, typed props, `ready()` after eager and teleported children, never after removal. | `codebehind.ts`; `codeBehindLifecycle.test.mjs` |

---

## 7. Choose the smallest communication mechanism

| You need to… | Use |
|---|---|
| Pass initial configuration or SSR state | Razor parameters → `data-*` attributes, typed props, or a JSON config script |
| Coordinate the component's own parts | Methods on its factory and `$refs` / owned-part queries |
| Tell the application something happened | A documented semantic event (`rz:component:action`) dispatched on the component root |
| Put a value in a form | A named native control (or documented hidden-field transport) |
| Keep application state and component state in step | `x-syncprop` (application scope by default; `.direct`, `.init-child`, `data-syncprop-parent`) |
| Let application code drive the component | A documented method through `Rizzy.$data(id)` once the component has started |
| Wait for child components in application code | A code-behind module's `ready()` (eager children); a lazy child needs its own activation |
| Let the server drive the component | `HX-Trigger` with a serializable `detail` and the documented targeting rule (D-29, CAC-D3) |
| Share state between unrelated parts of the page | Application-owned Alpine scope or store — never the component's internal scope |

---

## 8. Working modes

**Agent with repository access (the usual mode).** Edit files in place; run `npm install` in a project
before using its tools (package directories: `packages/rizzyui`, `src/RizzyUI.Docs`; never
`src/RizzyUI/wwwroot/vendor/`). Build and test what you changed (see `docs/agents/testing.md` for the
commands). Report changed paths, commands run and their results; say plainly what you could not run.

**Copy/paste delivery (chat).** Only when the request asks for source to paste: deliver files in the
output block described in `docs/agents/output.md`, plus the cross-file edits listed there.

In both modes: change only what the task needs; do not modify unrelated code.

---

## 9. Shared infrastructure policy (CAC-D6)

Use native Alpine factories and lifecycle. Shared runtime helpers exist for guarantees several
components need, and new ones are added only when at least two concrete implementations need the same
behavior and the helper makes authoring simpler:

| Helper (internal) | Guarantee |
|---|---|
| `runtime/a11y/dismissableLayer.js` | One stack of open layers; Escape and outside interaction go to the top layer; cancelable `rz:dismiss`; an open layer is exposed to assistive technology. |
| `runtime/a11y/focusScope.js`, `focusable.js`, `rovingFocusGroup.js`, `triggerReference.js`, `liveAnnouncer.js` | Focus containment and restoration, roving focus, trigger/panel references, shared announcements. |
| `runtime/documentScrollLock.js` | Page scroll lock counted per owner; restores the page's own state when the last owner releases. |
| `runtime/lazyEvents.js` | Early-command buffer and replay for deferred components (CAC-D3). |
| `lib/codeBehindLifecycle.js` | Code-behind `ready()` after children, never after removal. |

New public APIs or significant changes to a supported contract need owner review.

---

## 10. Sign-off

Use the single checklist in `docs/agents/checklists.md` before declaring any change done. It is
capability-based: you check the items that apply to what you built and record an exception for any MUST
you could not meet.

---

## 11. Changing this guide

- A factual correction to describe implemented behavior MAY be made with the change that implements it.
- A new mandatory rule, a changed public contract or a new shared abstraction needs an owner decision,
  recorded in the decision register, before the guide states it.
- Do not document a guarantee before the implementation and its tests exist.
- Keep each rule in one place. Delegates link to each other instead of repeating rules; this file states
  the non-negotiables and routes to the detail.
