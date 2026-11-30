# Authoring guide reconciliation and review draft

Version 3.5 already requires SSR, CSP constraints, accessible keyboard behavior, documentation and preservation tests. It is a good authority on styling and the bundle graph. Its central weakness is that an author can follow the binding, markup and async examples literally and violate newer decisions or reproduce CAC-003/CAC-004. The changes below are drafts for owner review. Canonical files remain at the audited revision.

### Preliminary findings independently reconciled

| ID | Disposition | Evidence and replacement |
|---|---|---|
| F-01 | Verified | [AGENTS.md L13-49](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/AGENTS.md#L13-L49) predates the detailed D-24–D-27 policy. Route authors through the actual reserved/coexisting/conditional rules in [RzDirectiveRules.cs](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/src/RizzyUI/Utility/RzDirectiveRules.cs). |
| F-02 | Verified | [docs/agents/alpine.md L70-89](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/alpine.md#L70-L89) mandates a child div. Dialog and Sheet own state on the outer element; Tabs actually uses the inner pattern. Describe state ownership by layout. |
| F-03 | Verified | [docs/agents/component-authoring.md L41-72](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/component-authoring.md#L41-L72) does not supply the approved single-root, provenance, handler and ID matrix. Add the scenarios in report 04. |
| F-04 | Verified | [docs/agents/component-authoring.md L25-38](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/component-authoring.md#L25-L38) correctly explains splat ordering and class merging but assigns all computed handlers/x-* to the component. Document the amendments and effective ID explicitly. |
| F-05 | Partially verified | [docs/agents/testing.md L1-19](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/testing.md#L1-L19) **already requires** regression tests and refers to Playwright. Its title and extensive bUnit scaffold obscure the browser contract. Retitle and split by test responsibility. |
| F-06 | Partially verified | [docs/agents/alpine.md L136-184](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/alpine.md#L136-L184) correctly teaches native destroy. Add interrupted setup, optional app code-behind ready, eager/deferred children and teardown during async init. |
| F-07 | Partially verified | [docs/agents/accessibility.md L5-28](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/accessibility.md#L5-L28) already links and protects the primitives. Add capability-to-primitive guidance with real users and exceptions. |
| F-08 | Verified as an authoring gap | [docs/engineering/client-runtime-and-htmx.md](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/engineering/client-runtime-and-htmx.md) already defines script and bridge ownership. Delegate lifecycle test obligations to a permanent guide instead of duplicating the engineering reference. |
| F-09 | Verified | [AGENTS.md L30-39](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/AGENTS.md#L30-L39) explains SSR semantic events. Add one routing table covering native, semantic, synchronized, imperative and server paths. |
| F-10 | Verified | [docs/agents/documentation.md L140-154](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/documentation.md#L140-L154) asks for an Alpine API. Require authors to distinguish supported state/methods from implementation and resource handles. |
| F-11 | Verified | [docs/agents/alpine.md L70-89](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/alpine.md#L70-L89) discusses finding one root, without a rule for excluding nested independent parts. Use Tabs and teleported Calendar as distinct examples. |
| F-12 | Verified | [RzFieldNames.cs](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/src/RizzyUI/Components/Form/RzFieldNames.cs), [RzDataTableState.cs](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/src/RizzyUI/Components/DataTable/RzDataTable/RzDataTableState.cs), [RzCalendarProvider.razor](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/src/RizzyUI/Components/Form/RzCalendar/RzCalendarProvider.razor) implement distinct Summit transport contracts absent from the delegated form guidance. |
| F-13 | Verified | [AGENTS.md L17-23](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/AGENTS.md#L17-L23) and [docs/agents/checklists.md L33-39](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/checklists.md#L33-L39) use packages.json. Tracked Node manifests are package.json. |
| F-14 | Verified | CI installs selected lockfile projects; the package's src/js and testing manifests are also module boundaries. Explain working directory and CI command. A grammar- or docs-only change does not require installation in every template or vendored directory. [.github/workflows/ci.yml](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/.github/workflows/ci.yml) |
| F-15 | Verified | [AGENTS.md](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/AGENTS.md) reproduces final sign-off material in [docs/agents/checklists.md](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/checklists.md). Retain one normative checklist. |
| F-16 | Verified | [docs/agents/repository-structure.md L1-44](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/repository-structure.md#L1-L44) covers library, docs, package, bUnit and tasks. Extend it to the generator, browser fixtures, real app, Summit, templates, package smoke and CI. |
| F-17 | Partially verified | [AGENTS.md](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/AGENTS.md) acknowledges direct edits, but later mandates an output block. [docs/agents/output.md L1-36](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/output.md#L1-L36) should limit XML file blocks to chat delivery. |
| F-18 | Verified | [AGENTS.md](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/AGENTS.md) uses LoadStrategy directly; [docs/agents/alpine.md L70-89](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/alpine.md#L70-L89) uses LoadStrategyOrNull. [RzComponent.cs L222-232](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/src/RizzyUI/RzComponent.cs#L222-L232) omits a blank strategy; RzAlpineComponent normalizes a blank strategy to eager to load its module. Document both. |
| F-19 | Verified | [docs/agents/checklists.md L59-68](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/checklists.md#L59-L68) requires directives on original elements. Preserve contracts and covered behavior when moving a listener. |
| F-20 | Verified | [docs/agents/alpine.md L91-135](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/alpine.md#L91-L135) manually resolves and serializes URLs; [docs/agents/component-authoring.md L33-38](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/component-authoring.md#L33-L38) already directs authors to SerializeAssetUrls. Show the helper once. |
| F-21 | Verified | [AGENTS.md L1-5](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/AGENTS.md#L1-L5) still identifies February 2026 and v3.5; newer approved decisions are in the November decision ledger. Version the approved guide when it lands. |
| F-22 | Verified | [AGENTS.md L40-55](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/AGENTS.md#L40-L55) uses a historical phase to define permanent primitive obligations. Refer to the actual primitive capabilities and the current test contract. |
| F-23 | Partially verified | Existing docs do describe APIs, events and integration. The guide does not require a supported/internal split and some event payloads include live runtime handles. Add scope and visibility to the API table. |
| F-24 | Partially verified | Native factory, CSP and bundle guidance exists in [docs/agents/alpine.md](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/agents/alpine.md). [docs/engineering/alpine-code-behind.md](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/engineering/alpine-code-behind.md) and the published declarations already cover typed app modules. Link them and add typing rules for stable behavior. |

Additional drift: the AGENTS table-event example uses `rz:table:on-state-change`; the implementation emits `rz:datatable:state-changed`. The primitive README still labels shipped implementations “Planned primitives”. The sync directive's introductory comment says direct parent while its implementation and later comments select the nearest application scope by default. Correct these alongside the relevant guide, preserving shipped names.

### Draft entry point and file-by-file changes

**Proposed AGENTS.md opening.** “RizzyUI components render server-side HTML. Razor defines semantic structure, slots, configuration and bindings. Alpine factories own client state and use native init and destroy. HTMX may insert or remove that HTML at any time. An interactive component must establish its own state on insertion, act only on its owned parts, and release externally owned resources on removal. Preserve public parameters, effective IDs, native form behavior, keyboard behavior, styling slots and documented events. Select the applicable specifications below and run their conformance checks.”

| Authoritative file | Status | Reviewable language or change |
|---|---|---|
| AGENTS.md | Approved principles plus proposed routing | Keep SSR and native Alpine mandatory. Give precedence to approved current decisions and link the operative rule. Route by capability. Remove the duplicate final checklist. |
| repository-structure.md | Correction | “Change package sources under packages/rizzyui. Treat dist and wwwroot as generated. Use the CI job for the affected project as the install/build reference. For published-package behavior use eng/consumer-smoke-test.sh and the template workflow.” |
| component-authoring.md | D-20, D-24–D-27 | “Apply effective ID adoption before rendering derived references. Caller role/data-slot/button type and merged classes follow the established rules. Reserved directives, computed bindings and coexisting handlers have distinct precedence.” Keep slot/base/generic and localization rules. |
| styling.md | Existing convention | Keep semantic tokens, TailwindVariants, non-generic and generic slot descriptors, and automatic merging. Cross-link AsChild class precedence; no architecture-driven styling changes. |
| alpine.md | Existing convention plus proposed verified guard | Replace mandatory child div with state ownership. Teach native factory, lazy bundle registration and dispose-before-acquire guard. Explain that ready is optional app code-behind behavior. Keep CSP, nonce and asset ownership guidance. |
| composability.md (new) | Approved policies plus proposed ownership rule | “Use one authoritative state owner per instance. A nested independent component owns its state, inputs, parts and commands. Resolve teleports through a ref, proxy or explicit logical owner. List public state, commands, events and synchronization paths.” Include D-24–D-29 and matrices from reports 02/04. |
| htmx.md (new) | Existing integration plus proposed conformance | “Test SSR fragments inserted and removed by supported swaps, ancestor removal, repeated replacement, and interruption before readiness. Verify standard and CSP independently. Application code does not need to remount controls after ordinary swaps.” Link the engineering reference for script order. |
| forms.md (new) | Approved D-28/D-31/D-32 | “Use the full model path unless Name overrides it. Verify successful native controls and FormData. Document shape, completion point, disabled handling and server binding. Retain repeated names for multiple dates and versioned DataTable state with opt-in selection.” |
| accessibility.md | Existing contract plus proposed matrix | Retain APG pattern and deviations, localized announcements and preservation-first behavior. Route authors to existing primitives with current consumers and tests. See report 05. |
| testing.md | Correction plus proposed conformance | “Behavior changes and defect fixes require regression coverage. bUnit verifies SSR. Real-browser tests verify keyboard, focus, directives, HTMX, native events and teardown. Full optional scaffolding is a separate request.” |
| documentation.md | Proposed extension | For interactive families add supported configuration/state/methods, events with target and payload, form participation, composition limits, native keyboard behavior, and one working example in both supported builds. Identify browser-local objects. |
| checklists.md | Correction | Keep the one canonical sign-off. Require tests by capability, checked asset ownership, against the current revision, and an entry for justified exceptions. Remove directive-location and universal npm-install requirements. |
| output.md | Correction | “For direct edits, report changed paths, commands and results. Use the XML file block only when the requested delivery is copy/paste source.” |

Every author reads AGENTS and the single checklist. Select component-authoring/styling/documentation for any rendering/API change, Alpine/composability for a stateful component, HTMX for dynamic fragments or lifecycle, forms for successful controls/transport, accessibility for user interaction, and testing for behavior changes. For docs-only corrections, follow the docs contract and validate the example or link affected. Historical plans provide rationale; the guide must contain the operative instruction.

### Eight canonical examples for the revised guide

| Example in this revision | What the guide should show | Verification |
|---|---|---|
| [RzBadge.razor](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/src/RizzyUI/Components/Display/RzBadge/RzBadge.razor) | A semantic styled element using the slot descriptor and attribute forwarding. No client factory. | bUnit markup/class and caller attributes. |
| [RzToggle.razor](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/src/RizzyUI/Components/Form/RzToggle/RzToggle.razor), [rzToggle.js](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/packages/rizzyui/src/js/lib/components/rzToggle.js) | Native toggle factory and supported change event with consumer x-on:click. | Consumer click once, state changes once, hidden field submits only when pressed. |
| [RzDateEdit.razor](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/src/RizzyUI/Components/Form/RzDateEdit/RzDateEdit.razor), [rzDateEdit.js](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/packages/rizzyui/src/js/lib/components/rzDateEdit.js) | Correct form field identity, localized options, unproxied picker, init through assets and idempotent destroy. | Actual FormData plus removal before/after flatpickr initialization. |
| [RzTabs.razor](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/src/RizzyUI/Components/Navigation/RzTabs/RzTabs.razor), [TabsTrigger.razor.cs](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/src/RizzyUI/Components/Navigation/RzTabs/TabsTrigger.razor.cs) | Compound owner, child IDs, supported AsChild trigger, ARIA references. Present the nested case after CAC-001 is fixed. | Keyboard, orientation and owned focus before/after DOM mutation. |
| [RzDialog.razor](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/src/RizzyUI/Components/Feedback/RzDialog/RzDialog.razor), [rzModal.js](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/packages/rizzyui/src/js/lib/components/rzModal.js) | Trigger/proxy, teleported panel, cancellable before event, optional targeted close and focus restore. | Two dialogs, independent close, broadcast, ancestor swap and lock. |
| [RzChart.razor](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/src/RizzyUI/Components/Display/RzChart/RzChart.razor), [rzChart.js](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/packages/rizzyui/src/js/lib/components/rzChart.js) | External asset plus raw widget handle, local JSON config and canvas ref. Pair with the disposal-aware draft below. | Hold asset, reuse config ID, construct exactly once for live instance. |
| [RzAlpineComponent.razor](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/src/RizzyUI/Components/Interactivity/RzAlpineComponent.razor), [RzAsChildComponent.CloneFragment.cs](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/src/RizzyUI/RzAsChildComponent.CloneFragment.cs) | One native/component child, effective ID, provenance and single application scope. Also show a supported RzClipboard/RzButton composition. | Child handler + internal handler, rejection of a competing scope, retained ARIA. |
| [docs/engineering/alpine-code-behind.md](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/engineering/alpine-code-behind.md), [codeBehindLifecycle.js](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/packages/rizzyui/src/js/lib/codeBehindLifecycle.js) | Application SSR wrapper uses external module, optional typed props and ready to obtain a dialog via `Rizzy.$data(this.$refs.dialog)`. | Eager, deferred and teleported child; remove parent before its async init completes. |

**Draft async example.** The feature-specific `makeWidget` below represents the third-party constructor. `require` and the Alpine hooks already exist; the disposed flag is a convention demonstrated by DateEdit. The markup retains a CSP-safe ref and the effective ID.

~~~razor
<div x-data="rzExample" x-load="@LoadStrategyOrNull" data-alpine-root="@Id"
     data-assets="@SerializeAssetUrls(ComponentAssetKeys)" data-nonce="@Nonce">
    <div x-ref="target"></div>
</div>
~~~

~~~javascript
import { require } from '../../runtime/rizzyRequire.js';

export default function rzExample() {
    let disposed = false;
    let widget;
    return {
        async init() {
            const root = this.$el;
            const assets = JSON.parse(root.dataset.assets || '[]');
            if (assets.length) await require(assets, root.dataset.nonce);
            if (disposed || !root.isConnected) return;
            widget = makeWidget(this.$refs.target);
        },
        destroy() {
            disposed = true;
            widget?.destroy();
            widget = undefined;
        }
    };
}
~~~

Show a real configured constructor and error presentation appropriate to the adapter when promoting this sketch. A raw handle and guard are sufficient for this example. Do not introduce a second lifecycle.

### Choose the smallest communication mechanism

| Author's need | Recommended contract |
|---|---|
| Initial config / SSR state | Razor parameters, data attributes, typed props or serialized config |
| Internal state / part interaction | Native Alpine method and an owned part or existing shared primitive |
| Notify application | Supported semantic event with documented root, payload and cancellation semantics |
| Native form value | Named control, supported x-model contract or documented transport |
| Synchronize application/component state | x-syncprop using the documented application-scope, direct or explicit-parent rule |
| Imperative action | Documented method via Rizzy.$data after appropriate initialization |
| Wait for application children | Code-behind ready for eager children; deferred strategy for intentional lazy children |
| Server-directed command | HX-Trigger with serializable detail and documented target/broadcast semantics |
| Shared application state | Application-owned Alpine scope/store; do not extend internal component scope |

**Governance and acceptance.** A behavioral change updates the decision or existing contract, the relevant permanent spec, component docs, examples and tests in the same work package. Record any exception with its component, rationale, owner, affected tests and recheck condition. A new normative convention requires owner approval; a factual correction to implemented D-24 does not reopen D-24. Finalize v4 only after examples agree with shipped behavior. [Proposed decisions](DECISIONS.md) · [Implementation plan](IMPLEMENTATION-PLAN.md)
