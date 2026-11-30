# RizzyUI component architecture, composability and consistency audit

**Audited November 24, 2026 · main · 9e19d087a26c6b9e08f2bad693da747f808ef36c**

**Retain Alpine and HTMX. Fix nine demonstrated behavior and API-contract failures before declaring the affected compositions stable.** The library already supports server-rendered Razor markup, lazy behavior, standard/CSP shells, teleported controls, native form transport and application orchestration. The observed failures arise when two owners share a DOM boundary, a global resource or an event name, or when a callback completes after its owner changes. A new component framework would leave these issues to solve.

| Observation in the shipped standard and CSP runtimes | User-visible consequence | Priority |
|---|---|---|
| Outer Tabs selected the last **inner** trigger on End. | The outer selection can refer to a panel that does not exist in that tab set. | Fix before 1.0. |
| Disposing a **closed** sibling dialog removed the open dialog's body scroll lock. | Page scrolling changes while the modal is still open. | Fix before 1.0. |
| A destroyed application module still called ready after its init promise settled. | App orchestration runs against a removed element or a reused ID. | Fix before 1.0. |
| Carousel called its vendor constructor with an already-detached viewport. | A widget can be created after its opportunity for normal disposal. | Fix before 1.0. |
| A slow earlier Command response replaced results from a newer query. | Users can select a result for the wrong search. | Fix before 1.0. |
| Inner CalendarProvider's selection event updated both providers' named hidden fields. | The outer field can silently post a different date. | Fix or explicitly reject the unsupported composition before 1.0. |
| A deferred Sheet missed an early targeted command when an eager sibling used the same event name. | A server or app request can appear to do nothing. The same command worked once B initialized. | Fix targeted replay; decide early broadcast semantics. |

Two additional cross-layer checks failed in both builds. DropdownMenu closed on Escape even after a listener canceled the layer's `rz:dismiss` event. Also, an actual Dialog open emitted `rz:modal-after-open` while the public C# constant advertises `rz:dialog-after-open`. These are different defects: one bypasses a veto, the other makes a typed subscription silent. Address both before 1.0.

A delayed same-ID Chart replacement was a useful negative control: only the live replacement constructed a chart. Command's close broadcast is limited to href navigation and the source explicitly intends to release dialogs before a body replacement. Neither warrants the broad rewrite suggested by a superficial scan. Shared accessibility primitives already exist. Fix the demonstrated document lock and tab ownership issues while preserving their focus, dismissal and keyboard contracts.

### Revision and Summit reconciliation

The clean isolated checkout initially matched origin/main. PR #99 addressed sheet focus; #100 merged Summit slices 2–33 in 64255b3 on November 22. #101 added polish and #102 fixed carousel layout. The remote did not advertise feat/summit-remediation as a live branch at inspection. Other advertised heads were feat/code-behind-props-ready, feat/dotnet-new-template, fix/sheet-focus and mat-a11y; their existence is not evidence that main lacks their changes. Both RCL and Docs reference Rizzy 6.0.0-preview.4. The earlier audit brief's SHA happens to equal this checkout's HEAD. [Pinned source](https://github.com/JalexSocial/RizzyUI/tree/9e19d087a26c6b9e08f2bad693da747f808ef36c) · [Merged remediation](https://github.com/JalexSocial/RizzyUI/pull/100) · [Subsequent polish](https://github.com/JalexSocial/RizzyUI/pull/101) · [Carousel change](https://github.com/JalexSocial/RizzyUI/pull/102)

Use the original November 15 decision register, Summit findings, engineering decision analysis and remediation plan for intent. Main already enforces reserved directives, supports valid AsChild forwarding, targeted overlay closes with a retained broadcast form, model-path naming, Calendar fields and opt-in versioned DataTable state. The changelog and current source take precedence over an earlier “open” roadmap statement. The new audit concerns residual composition and timing, plus author guidance. [Original decisions](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/audits/2026-11-15-rizzyui-initial-audit/DECISIONS.md) · [Summit findings ledger](https://github.com/JalexSocial/RizzyUI/blob/9e19d087a26c6b9e08f2bad693da747f808ef36c/docs/engineering/summit-findings.md)

### Reports and evidence

| File | What to use it for |
|---|---|
| [01 · Component inventory](01-component-inventory.md) | All 279 source entries, their families, runtime dependencies, evidence and exclusions. |
| [02 · Events](02-event-architecture-audit.md) | Notifications vs commands, scope, payloads, native events and compatibility. |
| [03 · Resources and lifecycle](03-resource-ownership-and-lifecycle-audit.md) | Owned resources, interrupted initialization and teardown. |
| [04 · Identity and composition](04-component-identity-and-composition-audit.md) | State roots, owned DOM, proxies, synchronization and AsChild scenarios. |
| [05 · Accessibility primitives](05-accessibility-and-interaction-primitives-audit.md) | Existing primitives, consumers and the conditions for adopting them. |
| [06 · HTMX and cross-cutting contracts](06-htmx-and-cross-cutting-contracts-audit.md) | Dynamic HTML, directives, native forms, transport and public API. |
| [07 · Authoring guide](07-authoring-guide-reconciliation.md) | F-01–F-24 dispositions, guide v4 draft language, governance and eight canonical examples. |
| [08 · Testing](08-testing-and-conformance-strategy.md) | Executed commands, CI, limitations and requested acceptance tests. |
| [FINDINGS](FINDINGS.md) | Fifteen traceable entries with severity, evidence and recommended action. |
| [DECISIONS](DECISIONS.md) | Owner choices, alternatives and compatibility tradeoffs. |
| [IMPLEMENTATION-PLAN](IMPLEMENTATION-PLAN.md) | Dependency-ordered work packages, relative effort, tests and stop points. |

The [family ledger](family-conformance.csv), [component records](components.csv), [component details](component-details.json), [bundle map](bundles.csv), [factory index](factories.csv), [navigation](navigation.csv), [named events](event-contracts.csv), [event sites](event-sites.csv), [internal Razor handlers](internal-handlers.csv), [resource sites](resource-sites.csv) and [discovery sites](discovery-sites.csv) are machine-readable. The [inventory generator](inventory.py) and [browser fixture](browser-probe.cjs) allow another maintainer to reproduce them. [Browser observations](browser-results.json) record each outcome separately for each shell.

### Verification and release decision

Local verification passed **186 JavaScript tests** and **63 accessibility fixture tests**, with two homepage cases skipped. Commit-specific CI succeeded in all five jobs, including .NET, real-app browser integration, docs scan, package smoke and Summit. The local .NET restore was blocked by NuGet TLS authentication. The additional audit fixture exercised controlled markup, HTTP timing and vendor constructors in Edge: it is narrower than the real Razor application but makes otherwise rare failures reproducible. A source index, a passing CI workflow and a manual assistive-technology assessment are different levels of evidence.

Approve the release gates and public scope choices in DECISIONS, land narrow fixes with actual Razor regressions, then finalize the authoritative guide. Defer cosmetic event renames, general-purpose lifecycle wrappers, mandatory TypeScript conversion and suite-wide handler migration. The audit directory is the only repository change. No commit, push, production change or replacement of AGENTS.md was made.
