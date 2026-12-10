## 6. Styling with the styling engine (RizzyUI.Variants)

Class precedence for `AsChild` children and caller classes is in `docs/agents/component-authoring.md` §3–§4.

RizzyUI uses its own **Tailwind 4 plugin** that defines a palette of **CSS custom-property tokens** (e.g., `--background`, `--primary`).

### 6.1 Semantic tokens, not raw palette colors

You never hard-code `text-blue-600` or `bg-slate-900`. Instead, you write utilities that reference the semantic tokens:

```
bg-background
text-foreground
hover:bg-accent
ring-primary
```

Because the token names stay identical across light and dark modes, you do **not** need `dark:` prefixes for these semantic tokens.

### 6.2 Where utilities live

All styling logic—base classes, slot-specific classes, and conditional variants—belongs in the component's
`TvDescriptor`. A component with a shadcn/ui counterpart gets its descriptor **generated** from shadcn's
classes (§8): `StructureDescriptor` and `DefaultDescriptor` in a `.Default.g.cs` partial next to the
component, plus one descriptor per theme style. Write a `DefaultDescriptor` by hand (in the `.razor.cs`, or
`Styling/ComponentNameStyles.cs` for generics, as in §7) only for a component or slot shadcn/ui has no
counterpart for, such as a state-only root (`@base: "contents"`).

### 6.3 Automatic Class Merging

The `RzComponent<TSlots>` base class automatically handles merging classes. The `TwVariants.Invoke` method combines classes from the `TvDescriptor` with any `class` attribute provided by the user on the component tag. You do not need to manually call `TwMerge`.

### 6.4 Defining Variants in the Descriptor

Variants are defined within the `variants` property of the `TvDescriptor`. They map a component parameter's value to a set of CSS classes.

```csharp
// In the TvDescriptor
variants: new()
{
    [c => ((RzFancyThing)c).Size] = new Variant<Size, Slots>
    {
        [Size.Small] = new() { [s => s.Base] = "text-xs py-1 px-2" },
        [Size.Medium] = new() { [s => s.Base] = "text-sm py-2 px-3" }
    }
}
```

### 6.5 Handling Nullable Enum Parameters in Variants

When a component `[Parameter]` is a **nullable enum** (e.g., `public SemanticColor? TextColor { get; set; }`), the corresponding `Variant` definition in the `TvDescriptor` **MUST** use the **non-nullable** enum type for its generic parameter. The library automatically handles `null` values by not applying a variant class.

**❌ WRONG:** The generic type `Variant<SemanticColor?, Slots>` is nullable.

```csharp
// This is incorrect and will cause issues.
[c => ((RzHeading)c).TextColor] = new Variant<SemanticColor?, Slots> { ... }
```

**✅ CORRECT:** The generic type `Variant<SemanticColor, Slots>` is non-nullable.

```csharp
// This is the correct pattern.
[c => ((RzHeading)c).TextColor] = new Variant<SemanticColor, Slots> { ... }
```

---

## 7. The TvDescriptor Pattern (Styling Providers)

The styling system is based on the `TvDescriptor`, which encapsulates all styling logic for a component. The implementation pattern differs depending on whether the component is generic.

### 7.1 For Non-Generic Components (Self-Contained Pattern)

For a non-generic component like `RzButton`, the `Slots` class is defined directly within the component's
`.razor.cs` file, and so is a hand-written `DefaultDescriptor`. When the descriptor is generated (§8), the
`.razor.cs` keeps only the `Slots` class and `GetDescriptor()`; the generated partial adds the descriptors.

```csharp
// src/RizzyUI/Components/Form/RzButton/RzButton.razor.cs
public partial class RzButton : RzComponent<RzButton.Slots>
{
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(/* ... */);

    // ... parameters ...

    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzButton;

    public sealed partial class Slots : ISlots
    {
        [Slot("button")]
        public string? Base { get; set; }
    }
}
```

### 7.2 For Generic Components (External Styling Pattern)

If a component is generic (e.g., `TableHeaderCell<TItem>`) or requires decoupled styling, you **MUST** NOT define the `Slots` or `TvDescriptor` in the main `.razor.cs` file. Instead, use the External Styling Pattern.

**1. Create the Styles File:**
Create a file named `Styling/{ComponentName}Styles.cs` within the component's directory.

**2. Define Three Types in the Styles File:**
This file MUST contain exactly these three types:

* **A Styling Interface:** `public interface IHas{ComponentName}StylingProperties` containing only the properties needed for variants.
* **The Slots Class:** `public sealed partial class {ComponentName}Slots : ISlots` with all `[Slot]` decorated properties.
* **A Static Styles Class:** `public static class {ComponentName}Styles` containing the `DefaultDescriptor`, or `public static partial class {ComponentName}Styles` with no descriptor of its own when it is generated (§8).

**Example: `Styling/TableHeaderCellStyles.cs`**

````csharp
using RizzyUI.Variants;

namespace RizzyUI;

// 1. Styling Interface
public interface IHasTableHeaderCellStylingProperties
{
    public bool Sortable { get; }
    public SortDirection CurrentSortDirection { get; }
}

// 2. Slots Class
public sealed partial class TableHeaderCellSlots : ISlots
{
    [Slot("table-header-cell")]
    public string? Base { get; set; }
    [Slot("sort-indicator")]
    public string? SortIndicator { get; set; }
}

// 3. Static Styles Class
public static class TableHeaderCellStyles
{
    public static readonly TvDescriptor<RzComponent<TableHeaderCellSlots>, TableHeaderCellSlots> DefaultDescriptor = new(
        @base: "...",
        variants: new()
        {
            // Cast to the interface in variant expressions
            [c => ((IHasTableHeaderCellStylingProperties)c).Sortable] = new Variant<bool, TableHeaderCellSlots> { ... }
        }
    );
}```

**3. Update the Component (`.razor.cs`):**
The component must then inherit from `RzComponent<{ComponentName}Slots>` and implement the styling interface.

```csharp
public partial class TableHeaderCell<TItem> : RzComponent<TableHeaderCellSlots>, IHasTableHeaderCellStylingProperties
{
    // ... implementation ...
    protected override TvDescriptor<RzComponent<TableHeaderCellSlots>, TableHeaderCellSlots> GetDescriptor() => Theme.TableHeaderCell;
}
````

---

## 8. Descriptors generated from shadcn/ui

RizzyUI's look is shadcn/ui's, in all eight of its theme styles (Vega, the default, Nova, Maia, Lyra, Mira,
Luma, Rhea, Sera). Each shadcn/ui component writes an element's classes as one string of structural classes
and `cn-*` **hooks** (`cn-button inline-flex shrink-0 …`); each style's CSS fills the hooks in. RizzyUI
generates its descriptors from that reference rather than copying classes by hand.

### 8.1 The pieces

| Piece | Path | Role |
|---|---|---|
| Reference | `src/RizzyUI.Tests/Parity/shadcn-reference.json` | shadcn's class strings (`literals`) and every style's hook classes (`styles`). Regenerated from a shadcn/ui checkout with `node tools/shadcn-reference/generate.mjs <checkout>`; never edited by hand. |
| Mapping | `tools/shadcn-reference/mapping/*.mjs`, joined in `mapping/index.mjs` | Which RizzyUI descriptor and slot takes which shadcn class string or hook. |
| Generator | `node tools/shadcn-reference/generate-styles.mjs` | Writes the files below and prints the hook coverage. |
| Default layer | `<Component>.Default.g.cs` (or `Styling/<Component>Styles.Default.g.cs`) | `StructureDescriptor` (classes every style shares) and `DefaultDescriptor` (the structure with Vega's classes), as a `partial` of the component or styles class. |
| Theme styles | `src/RizzyUI/Styles/<Style>/RzStyles.<Style>.g.cs` | Each style's descriptors, applied with `RzStyles.<Style>` (see the Themes and Styles docs pages). |
| Parity | `src/RizzyUI.Tests/Parity/parity-manifest.json`, `DescriptorParityTests` | Resolves every mapped descriptor in every style and compares it with shadcn's merged classes. |
| Coverage | `style-coverage.json`, `unported-hooks.txt`, `StyleCoverageTests`; docs `StyleCoverage.g.cs` | Every hook is either mapped or listed as not mapped yet. |

All of these outputs are generated: change the mapping and rerun the generator; never edit a `.g.cs`,
`parity-manifest.json` or `style-coverage.json` by hand.

### 8.2 Adding or changing a mapping

1. Find the shadcn class strings and hooks for the component in `shadcn-reference.json`
   (`literals["cn-select-item"]`, `styles.vega["cn-select-item"]`).
2. Make the class the generator extends `partial`, and leave out any hand-written `DefaultDescriptor`
   (a generic component's `Styling/<Component>Styles.cs` becomes `public static partial class`).
3. Add entries to a mapping file with the helpers in `mapping/helpers.mjs`:
   * `simple(dir, 'SelectItem', baseSpec, options)` for a non-generic component with a nested `Slots` class;
   * `styled(dir, 'RzCombobox', baseSpec, options)` for a component styled through
     `Styling/<Component>Styles.cs` and `<Component>Slots`.

   `options` takes `description`, `slotSpecs: { Slot: spec }` for the other slots, `variants` (accessor, enum
   type and a spec per value; slot-targeted values use `{ slots: { Slot: spec } }`), `parity` (for a generic
   component, `{ type: 'RizzyUI.RzCombobox`2', typeArguments: [...] }`), `skipParity: true` and
   `handWrittenStructure: true` (below).
4. Run `node tools/shadcn-reference/generate-styles.mjs`, remove the hooks it now maps from
   `unported-hooks.txt`, register a new component in `RzTheme.cs` / `RzTheme.StyleProviders.cs` (its
   `DefaultDescriptor`, as for any component), and build.
5. Run the tests (`DescriptorParityTests`, `StyleCoverageTests`), then `npm run build` in `packages/rizzyui`
   and `npm run build:css` in `src/RizzyUI.Docs`, and check the component in the docs Styles gallery, which
   shows every style side by side.

### 8.3 Spec forms

| Spec | Resolves to |
|---|---|
| `{ literal: 'cn-x' }` | shadcn's class string for an element: its plain classes become structure, its hooks the style's classes. `add` appends RizzyUI structure classes. |
| `'cn-x'` | One hook: the style's classes only. |
| `{ structure: '…' }` | RizzyUI's own structural classes, the same in every style. |
| `{ classes: '…' }` | Classes placed after the hooks, in the style layer. |
| `{ from: spec, replace: { word: 'other' }, add }` | Another spec with words of its style classes replaced; the parity test does not compare such a slot. |
| `{ from: spec, keep: ['rounded'], drop: ['img'] }` | Another spec cut down to the utilities that start with `keep`'s prefixes (variants such as `dark:` aside), without the classes that contain `drop`'s texts; `replace` and `add` then apply. |
| `[spec, …]` | The specs joined in order. |

The generator puts structure before style classes, and Tailwind merge keeps the **last** conflicting class.
Where shadcn's own class follows a hook and must win (a literal's `fixed` after a style's `relative`), repeat
it with `{ classes }` after the literal; the parity test reports these as missing or extra classes.

### 8.4 Adapting shadcn's assumptions

* **Components shadcn/ui does not have.** Every component with a descriptor follows the style, not only
  shadcn's. A RizzyUI-only component keeps its layout as structure and takes its look from the nearest shadcn
  control in `mapping/derived.mjs`: a button-like element takes `cn-button` and a variant and size hook
  (`RzDarkModeToggle`, `RzBackToTop`), a frame takes the card's radius (`{ from: 'cn-card', keep: ['rounded'] }`,
  `RzCodeViewer`), a small control the input's (`RzColorSwatch`), a box beside a hidden input the checkbox's
  classes keyed to the input (`replace: { 'data-checked': 'group-has-[.peer:checked]' }`). These entries set
  `skipParity: true`; `DerivedStyleTests` checks a sample of them in every style. Leave a component on its
  hand-written descriptor only when it has no look of its own to change (layout, typography or an effect).

* **State attributes.** shadcn's `data-open:` / `data-closed:` variants read RizzyUI's `data-state`
  (`packages/rizzyui/src/css/rizzyui-utilities.css` defines them; `data-checked:` also matches a native
  input's `:checked`, so native checkboxes take shadcn's classes unchanged); bind
  `x-bind:data-state` where an element animates. Render the attributes shadcn's classes select on
  (`data-size`, `data-side`, `data-placeholder`, `data-vaul-drawer-direction`, `data-variant`) rather than
  rewriting the classes.
* **Focus versus highlight.** Where shadcn's Radix items take focus (`focus:bg-accent`) and RizzyUI keeps
  focus on a trigger with `aria-activedescendant`, mark the active item `data-highlighted` and map the
  classes with `{ from, replace: { focus: 'data-highlighted' } }` (`SelectItem`).
* **Radix custom properties.** Classes such as `max-h-(--radix-select-content-available-height)` stay as they
  are; the component's script sets the custom property (`rzSelect` sets the trigger width, available height
  and transform origin).
* **Third-party widgets.** Pass the slot classes to the widget (Tom Select's class options in `RzCombobox`) and
  keep the widget's own stylesheet to behavior, in the `components` layer. An unlayered widget stylesheet beats
  utilities; neutralize its visual rules with `revert-layer` (`RzCalendar`).
* **Hand-written structure.** A component whose layout is RizzyUI's own (status tints, motion) keeps a
  hand-written `StructureDescriptor` and takes only the style hooks (`handWrittenStructure: true`, with
  `skipParity: true` because its slots are not shadcn's whole class strings). `RzToastProvider` does this for
  the toast radius.
* **Quotes.** A Tailwind arbitrary value inside a generated C# string cannot contain `""`; write
  `group-data-[vc-date-selected='']:…` with single quotes.
* **Not mapped.** A hook with no RizzyUI counterpart (shadcn's select scroll buttons) stays in
  `unported-hooks.txt`; the docs Coverage table shows what remains.
