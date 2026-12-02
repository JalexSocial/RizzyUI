## 8. Accessibility Best Practices

Ensuring components are accessible is paramount. LLMs must generate components that strive to adhere to WCAG standards where applicable.

### 8.0 Preservation-first refactoring

For existing components, accessibility behavior is part of the public contract. Before changing behavior, inspect the component's Razor, C#, JavaScript/Alpine runtime, tests, and documentation. Preserve behavior that already complies with `AGENTS.md`, this accessibility guide, and the component's documented contract.

Do not remove or replace compliant keyboard handling, focus handling, ARIA relationships, live-region behavior, id generation, `rz:` namespaced events, public parameters, data attributes, CSS hooks, slot names, localization keys, docs examples, or generated IDs merely because a shared primitive now exists. Shared primitives in `docs/internal/runtime-primitives/` and `packages/rizzyui/src/js/runtime/a11y/` are tools for consistency, not permission to discard working component behavior.

Replace existing behavior only when it is incomplete, inconsistent, duplicated, inaccessible, untested, or incompatible with the SSR-only and CSP-safe RizzyUI contract. When migrating behavior into a shared primitive, add characterization tests first if existing coverage is missing, then verify the same keyboard, focus, ARIA, announcement, event, and ID behavior still works.

Accessibility hardening must target existing components in place unless the prompt explicitly authorizes new component creation. Use existing names and paths such as `RzNativeSelect`, `RzCombobox`, `RzNavigationMenu`, `RzAlert`, `RzTooltip`, and `RzDataTable`; do not invent replacement components, alternate names, or successor APIs during hardening work.

Mature third-party integrations are also part of the component architecture. Do not replace `RzCombobox`'s Tom Select integration, or similar mature integrations, unless a separate migration has been approved.

* **Semantic HTML:**

  * Use the most appropriate HTML element for the component's role. Override `DefaultElement` (`protected override string DefaultElement => "nav";`) when a more semantic tag like `<nav>`, `<button>` or `<aside>` fits; never assign the `Element` parameter.
  * Example: A navigation component should use `<nav>`, a button should use `<button>` or `<a>` with `role="button"`.

* **ARIA Attributes:**

  * **Roles:** Apply appropriate `role` attributes (e.g., `role="alert"`, `role="dialog"`, `role="menuitem"`, `role="tab"`, `role="switch"`). The root element pattern in `AGENTS.md` and `docs/agents/component-authoring.md` can have its `role` set via `AdditionalAttributes` or directly if static.
  * **Labels & Descriptions:**

    * Every interactive component MUST have an accessible name. This is typically provided via an `AriaLabel` parameter in the `.razor.cs` file. If the component has visible text that serves as its label, ensure it's associated (e.g., `<label for="...">` for form inputs, or `aria-labelledby` pointing to the ID of the visible text element).
    * Use `aria-label` for concise labels when visible text is insufficient or absent (e.g., icon-only buttons).
    * Use `aria-labelledby` to associate the component with existing visible text that acts as its label.
    * Use `aria-describedby` to associate the component with descriptive text that provides more context.
  * **States & Properties:** Use ARIA attributes to convey state:

    * `aria-expanded` (for accordions, dropdowns, collapsible sections)
    * `aria-selected` (for tabs, items in a listbox)
    * `aria-current` (for pagination, breadcrumbs, steps - e.g., `aria-current="page"` or `aria-current="step"`)
    * `aria-pressed` (for toggle buttons)
    * `aria-hidden` (use judiciously, e.g., for purely decorative icons or off-screen content)
    * `aria-modal="true"` (for modal dialogs)
    * `aria-live` (for dynamic content updates, e.g., alerts, status messages)
    * `aria-controls` (to link a control to the region it manages)
    * For inputs: `aria-required`, `aria-invalid`.

* **Keyboard Navigation & Focus Management:**

  * All interactive elements MUST be keyboard operable.
  * Use `tabindex="0"` for custom interactive elements that should be in the tab order.
  * Use `tabindex="-1"` for elements that should be programmatically focusable but not in the default tab order.
  * For composite widgets (like dropdowns, menus, tabs), implement appropriate keyboard navigation patterns (arrow keys, Home/End, Enter/Space). This is often handled by the Alpine.js logic.
  * Ensure a visible focus indicator. RizzyUI themes generally provide this, but be mindful if overriding default focus styles.
  * For modals and dropdowns that trap focus, use Alpine's `x-trap.inert="isOpen"` directive.

* **Screen Reader Text:**

  * Use the `sr-only` Tailwind class (or equivalent CSS) for text that should only be available to screen readers (e.g., providing context for an icon button).

    ```razor
    <button aria-label="@Localizer["RzComponentName.CloseButtonAriaLabel"]">
        <Blazicon Svg="@MdiIcon.Close" aria-hidden="true" />
        <span class="sr-only">@Localizer["RzComponentName.CloseButtonSrText"]</span> @* Alternative if aria-label isn't sufficient *@
    </button>
    ```

* **Images & Icons:**

  * Decorative icons should have `aria-hidden="true"`.
  * Informative icons (if not accompanied by text) need an accessible label (e.g., via `aria-label` on the button or a `sr-only` span).
  * Images (e.g., `RzAvatar`) must have meaningful `alt` text or `aria-label`.

* **Forms:**

  * Associate labels with form controls using `<label for="...">` and matching `id` on the input. `RzFieldLabel` handles this if `For` is provided.
  * Use `fieldset` and `legend` for groups of related controls (e.g., radio button groups).
  * Provide clear validation messages, associated with inputs using `aria-describedby`. `RzValidationMessage` typically handles this.

### 8.1 Shared primitives by capability

Use the shipped primitives in `packages/rizzyui/src/js/runtime/a11y/` for the capability they provide.
Adopt one only when it gives the component a behavior it needs; do not migrate working behavior for
uniformity, and keep tests at the component boundary.

| Capability | Primitive | Current users | Check |
|---|---|---|---|
| Escape and outside interaction for stacked overlays | `dismissableLayer.js` | Dialog, Sheet, DropdownMenu and submenus, Popover | top layer only; cancelable `rz:dismiss`; no second Escape path |
| Modal focus entry, containment, restoration | `focusScope.js` | Dialog, modal Sheet | entry, Tab wrap, restore to a live trigger |
| Focusable discovery | `focusable.js` | NavigationMenu and others | hidden/disabled/inert excluded |
| Arrow-key movement in a group | `rovingFocusGroup.js` | DropdownMenu | the caller passes only its own, non-nested items |
| Trigger/panel references | `triggerReference.js` | Sheet, Popover, Dropdown | references pruned when a target id is missing |
| Announcements | `liveAnnouncer.js` / `ariaAnnouncer.js` | DataTable (local), toasts | one announcement per action; never destroy the shared regions |
| Active descendant, typeahead | `activeDescendant.js`, `typeahead*.js` | available | adopt only with a demonstrated behavior gain (Tom Select owns Combobox) |
| Page scroll lock | `runtime/documentScrollLock.js` | Dialog / AlertDialog | owner-counted; restores the page's own state |

### 8.2 Layers inside a modal dialog

A modal dialog traps focus (`x-trap.inert`) and hides the rest of the page from assistive technology.
Floating content that is teleported to `<body>` (dropdown menus, popovers) is "the rest of the page".
Components with such content MUST stay usable inside a modal:

* An open dismissable layer clears `aria-hidden="true"` on its own root (done by `registerDismissableLayer`).
* While open inside an `[aria-modal="true"]` ancestor, the component activates its own nested focus trap
  (`x-trap="trapActive"`); the dialog's trap pauses and resumes on close. Move focus into the content once
  the trap is active; on close focus returns to the trigger.
* Escape closes one layer at a time: submenu, menu, then the dialog.
* Test it with the keyboard only, in both runtimes (`composition.ts` has the pattern).

Known limits are listed in composability §5 (Tooltip Escape inside a dialog; Menubar or Sheet opened from
inside a modal Dialog).

---

## 9. Localization

All user-facing strings within components (default labels, ARIA labels, titles, placeholders, etc.) MUST be localizable.

* **Accessing Localizer:**

  * The `RzComponent` base class injects `IStringLocalizer<RizzyLocalization> Localizer`. Use this to retrieve localized strings.

* **Resource Key Convention:**

  * Resource keys should follow the pattern: `ComponentName.ResourceKeyName`.
  * Example: For a default ARIA label in `RzFancyThing`, the key would be `RzFancyThing.DefaultAriaLabel`.
  * Example: For a "Close" button text, `RzModal.CloseButtonText`.

* **Parameter Defaults & Localization:**

  * Component parameters that accept user-facing strings (e.g., `AriaLabel`, `Title`, `Placeholder`) should allow users to provide their own values.
  * If the user does *not* provide a value for such a parameter (i.e., it remains `null` or its default), the component should attempt to load a localized default string.
  * Expose the effective value through a read-only property that the markup reads. **Never assign a
    default to the parameter itself**: Blazor may set parameters again, and an assigned default hides
    whether the caller supplied a value.

    ```csharp
    // In RzFancyThing.razor.cs
    [Parameter] public string? AriaLabel { get; set; }
    [Parameter] public string? PlaceholderText { get; set; }

    protected string EffectiveAriaLabel => AriaLabel ?? Localizer["RzFancyThing.DefaultAriaLabel"];
    protected string EffectivePlaceholder => PlaceholderText ?? Localizer["RzFancyThing.DefaultPlaceholder"];
    ```

* **Providing New Resource Strings (LLM Output):**

  * When generating a new component that introduces new localizable strings, the LLM MUST provide the English (default culture) versions of these strings.
  * These should be presented in a clear key-value format, suitable for a developer to copy into the `src/RizzyUI/Resources/RizzyLocalization.en.resx (and the other cultures)` file.
  * This information should be provided *outside* the main `output ... ` block, typically alongside the "Manual Edits Required for Theme Integration" section.

  **Example Presentation for New Resource Strings:**

  ````markdown
  **New English Localization Strings for `RizzyLocalization.en.resx`:**

  Please add the following entries to `src/RizzyUI/Resources/RizzyLocalization.en.resx (and the other cultures)`:

  | Name                               | Value                         | Comment (Optional)                  |
  |------------------------------------|-------------------------------|-------------------------------------|
  | `RzFancyThing.DefaultAriaLabel`    | `Fancy interactive element`   | `Default ARIA label for RzFancyThing` |
  | `RzFancyThing.DefaultPlaceholder`  | `Enter fancy text here...`    | `Placeholder for RzFancyThing input`  |
  | `RzAnotherComponent.SomeText`      | `Another default string`      |                                     |

  Alternatively, in raw .resx XML format:
  ```xml
  <data name="RzFancyThing.DefaultAriaLabel" xml:space="preserve">
    <value>Fancy interactive element</value>
    <comment>Default ARIA label for RzFancyThing</comment>
  </data>
  <data name="RzFancyThing.DefaultPlaceholder" xml:space="preserve">
    <value>Enter fancy text here...</value>
    <comment>Placeholder for RzFancyThing input</comment>
  </data>
  <data name="RzAnotherComponent.SomeText" xml:space="preserve">
    <value>Another default string</value>
  </data>
  ```
  ````

