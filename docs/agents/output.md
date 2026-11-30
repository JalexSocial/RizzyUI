## 0. Which mode you are in

* **Direct repository access (the usual mode).** Edit files in place. Do **not** produce an `output`
  block. Report: the files you changed or added, the cross-file edits (theme, configuration,
  localization, navigation) as reviewable snippets, the commands you ran with their results, anything you
  could not run, and any exception you recorded.
* **Copy/paste delivery.** Only when the request asks for source to paste into the repository: use the
  `output` block below and the cross-file edit preface in §14–§15.

## 1. Output-file syntax (copy/paste delivery only)

When the request asks for source to paste, wrap each file in a single **`output` block** so automation
scripts know where to save it.

````markdown
```output
<files>
  <file path="src/RizzyUI/Components/Fancy/RzFancyThing/RzFancyThing.razor">
  <!-- Razor markup -->
  </file>

  <file path="src/RizzyUI/Components/Fancy/RzFancyThing/RzFancyThing.razor.cs">
  <!-- C# code-behind -->
  </file>

  <file path="src/RizzyUI.Docs/Components/Pages/Components/FancyThingInfo.razor">
  <!-- Documentation Page -->
  </file>
</files>
```
````

* Never nest `<files>` elements.
* Always close every `<file>` tag.
* If no new files are needed, **omit** the `output` block entirely.
* Wrap the entire files response in a single markdown `output` block when generating multiple files.

**Agent-mode note (direct repo edits):**

* If you are applying changes directly (not generating copy/paste blocks), you must still adhere to **all** file paths, patterns, conventions, and cross-file edit rules in this document.
* When reporting results back, enumerate which files were changed/added and summarize the edits precisely (a diff-style explanation is acceptable).


---

## 13. The output block example (canonical)

When asked to generate `RzFancyThing` (a non-generic component):

```output
<files>
  <file path="src/RizzyUI/Components/Fancy/RzFancyThing/RzFancyThing.razor">…</file>
  <file path="src/RizzyUI/Components/Fancy/RzFancyThing/RzFancyThing.razor.cs">…</file>
  <file path="src/RizzyUI.Docs/Components/Pages/Components/FancyThingInfo.razor">…</file>
</files>
```

When asked to generate `RzGenericThing<TItem>`:

```output
<files>
  <file path="src/RizzyUI/Components/Generic/RzGenericThing/RzGenericThing.razor">…</file>
  <file path="src/RizzyUI/Components/Generic/RzGenericThing/RzGenericThing.razor.cs">…</file>
  <file path="src/RizzyUI/Components/Generic/RzGenericThing/Styling/RzGenericThingStyles.cs">…</file>
  <file path="src/RizzyUI.Docs/Components/Pages/Components/GenericThingInfo.razor">…</file>
</files>
```

---

## 14. What **not** to place in the `output` block

Changes to **global theme scaffolding** (`RzTheme.cs`, `RzTheme.StyleProviders.cs`), **configuration** (`RizzyUIConfig.cs`, `ServiceCollectionExtensions.cs`), **localization resource files** (`RizzyLocalization.<culture>.resx`), and **navigation menus** (`ComponentList.razor`) go in a **separate, preface section** that appears *before* the `output` block.
That section must identify each existing file and show the lines/entries to insert, either as a diff or as verbatim code snippets/tables.
Never embed these edits in `<file>` tags because CI merges them manually.

**Agent-mode note (direct repo edits):**

* If you are acting as an agent and can modify files directly, you may apply these edits in-place, but you must still present them as **clearly delineated cross-file edits** (diff-style or explicit snippets) in your report so maintainers can review them quickly.

---

## 15. Theme, Localization, Asset, and Documentation Integration (cross-file edits)

Whenever a new component is introduced, instruct the user accordingly:

**Manual Edits Required for Integration:**

**Theme Integration:**

1. **Add to `src/RizzyUI/RzTheme.StyleProviders.cs`**:

   ```csharp
   // For a non-generic component
   public virtual TvDescriptor<RzComponent<RzFancyThing.Slots>, RzFancyThing.Slots> RzFancyThing { get; set; }

   // For a generic component
   public virtual TvDescriptor<RzComponent<RzGenericThingSlots>, RzGenericThingSlots> RzGenericThing { get; set; }
   ```

2. **Add to `src/RizzyUI/RzTheme.cs` constructor**:

   ```csharp
   // For a non-generic component
   RzFancyThing = RizzyUI.RzFancyThing.DefaultDescriptor;

   // For a generic component
   RzGenericThing = RizzyUI.RzGenericThingStyles.DefaultDescriptor;
   ```

**Localization:**

Please add the following English (default culture) entries to `src/RizzyUI/Resources/RizzyLocalization.en.resx (and the other cultures)`:

| Name                            | Value                       | Comment (Optional)                    |
| ------------------------------- | --------------------------- | ------------------------------------- |
| `RzFancyThing.DefaultAriaLabel` | `Fancy interactive element` | `Default ARIA label for RzFancyThing` |

**Asset Management Integration:**

Please add the following default asset URLs to the `PostConfigure` action in `src/RizzyUI/Extensions/ServiceCollectionExtensions.cs`:

| Key (`string`)           | URL (`string`)                                                    |
| ------------------------ | ----------------------------------------------------------------- |
| `"FancyThingCoreScript"` | `"https://cdn.jsdelivr.net/npm/fancylib@1.2.3/dist/fancy.min.js"` |

**JavaScript Integration (if new Alpine component `rzFancyThing` was created):**

1. **Export the factory from one bundle** in `packages/rizzyui/src/js/bundles/`:

   ```javascript
   export { default as rzFancyThing } from '../lib/components/rzFancyThing.js';
   ```
2. **Map it in `packages/rizzyui/src/js/runtime/componentBundleManifest.js`**:

   ```javascript
   rzFancyThing: 'menu-runtime',
   ```
3. Rebuild with `npm run build` in `packages/rizzyui` and include the regenerated `dist/` and
   `src/RizzyUI/wwwroot` files (see `docs/agents/alpine.md`, 10.5).

**Documentation Navigation (if new component):**

1. **Add to `src/RizzyUI.Docs/Components/ComponentList.razor`**:

   ```razor
   <RzSideNavLink Href="components/fancy-thing">Fancy Thing</RzSideNavLink>
   ```

