# Changelog

All notable changes to the `RizzyUI` and `RizzyUI.Templates` NuGet packages and the
`@jalexsocial/rizzyui` npm package are recorded here. The packages are released together, with one
version number, from a `vX.Y.Z`
git tag (see [docs/contributing/releasing.md](docs/contributing/releasing.md)).

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and RizzyUI uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Breaking changes are listed under
"Breaking" with a migration note. Pre-release versions may change between previews.

RizzyUI's version is independent of Rizzy's. The first Rizzy 6 release is `1.0.0-preview.1`;
0.9.x is the last Rizzy 5 / htmx 2 line. Between releases the project version is the next release
with a `-dev` suffix (now `1.0.0-preview.7-dev`), and CI packages append `-ci.<run>.<attempt>`.

Finding IDs (RZUI-0xx) refer to the
[2026-11-15 initial audit](docs/audits/2026-11-15-rizzyui-initial-audit/00-executive-summary.md).

## [Unreleased]

## [1.0.0-preview.7] - 2026-12-10

### Breaking

- **`RzTheme.Radius` has a setter instead of an `init` accessor,** so it can be changed on a copied theme (`theme.With(t => t.Radius = "1rem")`). Source code does not change: object initializers and constructors still set it. Code compiled against an earlier version that sets `Radius` in an object initializer must be recompiled, because the `init` accessor no longer exists. The break is suppressed in `src/RizzyUI/CompatibilitySuppressions.xml`.
- **The styling engine is part of RizzyUI, in the `RizzyUI.Variants` namespace.** RizzyUI no longer depends on the TailwindVariants.NET package. Its upstream has had no release since 0.2.9 (January 2026) and its documentation site is offline, so its code, source generator and tests now live in this repository (MIT; see `THIRD-PARTY-NOTICES.md`). The type names are unchanged (`TvDescriptor`, `TwVariants`, `ISlots`, `ISlottable`, `SlotsMap`, `SlotCollection`, `ClassValue`, `Variant`, `CompoundVariant`, `[Slot]`), but they moved from the `TailwindVariants.NET` namespace and assembly to `RizzyUI.Variants` in `RizzyUI.dll`. The RizzyUI package now ships the slots source generator itself, under `analyzers/dotnet/cs`. Migration: replace `using TailwindVariants.NET;` with `using RizzyUI.Variants;` in custom themes and components, remove any `TailwindVariants.NET` package reference you added yourself, and drop any `AddTailwindVariants()` call, since `AddRizzyUI()` registers the engine. Code compiled against an earlier RizzyUI must be recompiled. The moved types change every `DefaultDescriptor`, every `RzTheme` descriptor property and the `ISlots`/`ISlottable` interfaces on components. Those breaks are suppressed in `src/RizzyUI/CompatibilitySuppressions.xml`.
- **A descriptor that `extends` another now wins its conflicts.** Variants and compound variants apply the parent's classes first and the child's last, as base and slot classes already did and as in tailwind-variants. In TailwindVariants.NET 0.2.9 the parent's variant classes came last, so a child variant could not change what the parent set for the same state. A chain of three or more descriptors also includes each ancestor once; before, a grandparent's classes were added again after the parent's. Built-in components render the same: none of their `extends` children define variants. Migration: a custom descriptor that extends another and defines a variant for a state the parent also styles now gets the child's classes for that state. Remove the child variant if you relied on the parent's.
- **`RzBadge` renders its content directly,** as shadcn/ui's badge does: the `InnerSpan` slot (`badge-inner-span`) and the two wrapping spans are gone. Style the badge's own `class` instead.
- **`RzAlert`'s root is the alert's grid and its Alpine component.** The `InnerContainer` (`alert-inner-container`) and `ContentContainer` (`alert-content-container`) slots are gone: the icon, the content and the close button are direct children of the root, which now carries `x-data="rzAlert"` and `aria-atomic`. Without `Pulse` the icon is no longer wrapped in `alert-icon-container`. Dismissing fades the alert out (`data-state="closed"`) and then sets `hidden`, so the root's `data-state` and `hidden` are the component's; an application can still show and hide an alert with its own `x-show` and `x-transition`. Migration: move classes set on the removed slots (in a theme or with `Classes`) to the root or to the icon, content or close slots, and update CSS that selected `alert-inner-container` or `alert-content-container`.
- **`RzSwitch` is drawn on its input.** The native checkbox (`role="switch"`) is the track, with `data-slot="switch"`, and the thumb (`switch-thumb`) is the element after it. The `Track` slot and the `<label>` around the thumb are gone; the wrapper's `data-slot` is now `switch-wrapper`. Migration: move `Track` classes to the switch's base slot (the input), and change CSS that selected the wrapper by `data-slot="switch"` to `switch-wrapper`.
- **`RzInputCheckbox` renders a wrapper** (`checkbox-wrapper`) around the input and a check mark (`checkbox-indicator`) after it, so the checkbox looks like shadcn/ui's instead of the browser's. Migration: CSS that styled the input through its parent, or placed elements right after it, should account for the wrapper and the indicator.
- **Tabs take their orientation from `RzTabs`.** `RzTabs.Orientation` renders `data-orientation` on the root, as Radix's Tabs root does, and lays the list out; `TabsList.Orientation` is now `Orientation?` and follows the tabs when unset. Move `Orientation="Orientation.Vertical"` from `TabsList` to `RzTabs`.
- **The accordion's chevron is `data-slot="accordion-trigger-icon"`** (was `accordion-chevron-icon`), shadcn/ui's name, which its trigger classes size and color. Accordion items render `data-state="open"`/`"closed"`. Migration: change CSS and theme overrides that use `accordion-chevron-icon` to `accordion-trigger-icon`.
- **`DialogContent.Size` and `AlertDialogContent.Size` are `ModalSize?`, unset by default,** so a dialog takes its style's own width (shadcn/ui's `max-w-md` in Vega) instead of `max-w-lg`. Set `Size` for a wider dialog; `Size="ModalSize.Large"` restores the previous width.
- **Avatars take shadcn/ui's sizes.** `Size.Medium` is 32px (was 40px); Small 24, Large 40, ExtraSmall 20 and ExtraLarge 48. `data-size` is now `xs`, `sm`, `default`, `lg` or `xl` (was the kebab-case size name). Migration: use `Size.Large` where you relied on the old 40px default, and update CSS that selects avatars by `data-size`.
- **`RzCard` renders `data-slot="card"`** (was `card-card`). Migration: update CSS and scripts that select cards by `data-slot`.
- **Some generated `SlotTypes` enums are renumbered.** Slots added or removed for shadcn/ui's markup changed the values of `CommandInput.SlotTypes`, `RzAlert.SlotTypes`, `RzComboboxSlotTypes` and `RzInputOTP.SlotTypes`. The names are unchanged; code that stored a slot's numeric value must use the name. These breaks, and the removed slots, `TabsList.Orientation` and `DialogContent.Size` / `AlertDialogContent.Size` above, are suppressed in `src/RizzyUI/CompatibilitySuppressions.xml`.

### Added
- **RzSelect** (`SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, `SelectLabel`, `SelectItem`, `SelectSeparator`): shadcn/ui's Select as a WAI-ARIA select-only combobox. Focus stays on the trigger, which points at the highlighted item with `aria-activedescendant`; arrows, Home/End, Page Up/Down, typing to search, Enter, Space, Tab and Escape work as documented. With `Name` a hidden input posts the value and raises `input` and `change`; choosing an item dispatches `rz:select:change`. The `rzSelect` Alpine component is in the advanced-input bundle. Styled from shadcn/ui in every style.
- **RzDrawer** (`DrawerTrigger`, `DrawerContent`, `DrawerHeader`, `DrawerFooter`, `DrawerTitle`, `DrawerDescription`, `DrawerClose`): shadcn/ui's Drawer, a panel that slides up from the bottom with a handle or in from another edge (`Direction`). It runs on the sheet's `rzSheet` component (modal dialog semantics, focus trap and restore, Escape and outside click) and closes on `rz:drawer-close`. Styled from shadcn/ui in every style.
- `ThemeVariant.Link`: link-styled buttons and badges, as in shadcn/ui.
- `PopoverHeader`, `PopoverTitle` and `PopoverDescription`, from shadcn/ui's popover.
- `AlertAction`, a button in an alert's top-right corner, and `AlertDialogMedia`, an icon tile in an alert dialog header, from shadcn/ui.
- **Copying a theme.** `RzTheme.With(Action<RzTheme>)` returns a changed copy and leaves the original alone, so a shared instance such as `RzTheme.VercelTheme` or a theme from `ThemeLoader` can be adjusted safely. A protected copy constructor, `RzTheme(RzTheme source)`, lets a derived theme start from an existing one and set its own `Name` and `ThemeCode`. Every component style definition is copied; `Light`, `Dark` and `AdditionalProperties` are copied rather than shared.
- **Styling Engine docs:** a new sidebar section replaces the offline TailwindVariants.NET site, with six pages: Introduction, Your First Styled Component, Slots and the Source Generator, Variants and Compound Variants, Extending Descriptors, and API Reference. The examples are compiled and run by tests in `RizzyUI.Variants.Tests`, which also documents the order in which classes are merged. The Extending Descriptors page shows how to write a theme style as an `Action<RzTheme>` that extends the theme's current descriptors, so styles stack with `With()`.
- **Theme fonts and spacing.** `RzTheme` has `FontSans`, `FontSerif`, `FontMono` and `Spacing` settings that can be changed on a copy with `With()`. They are written as `--font-sans`, `--font-serif`, `--font-mono` and `--spacing` for light and dark mode, over the fonts in `Light` and `Dark`. `Spacing` is Tailwind's spacing unit (`0.25rem` by default), so a smaller value makes every component more compact. Settings left `null` keep the current values.
- **Component defaults in a theme.** `RzTheme.Defaults` sets a component's default parameter values, for example `theme.Defaults.Set((RzButton b) => b.Size, Size.Small)`. A default applies only when the markup does not set the parameter, applies to derived components, and works for any `[Parameter]` of any component derived from `RzComponent`. `RzComponent` applies them in `SetParametersAsync`, before the markup's values.
- **Theme styles: `RzStyles.Lyra`.** A theme style changes how every component looks, not its colors: `RzTheme.VercelTheme.With(RzStyles.Lyra)`. Lyra, based on the shadcn/ui style of the same name, has square corners, smaller text, shorter controls and thin focus rings. It covers buttons, inputs, text areas, native selects, switches, badges, progress, cards, tabs, alerts, dialogs, dropdown menus, popovers, accordions and tables, and `Radius = "0"` squares the rest.
- **Descriptor overrides.** `TvDescriptor` takes `overrides:`, classes for each slot applied after the variants and compound variants (and before the component's own `Classes` and `class`). A child descriptor can now remove a class every variant sets, such as the buttons' `shadow-xs`, which its base classes could not.
- **Inputs follow the theme's `RzInput`.** `RzTheme.RzInputText`, `RzInputNumber` and `SidebarInput` are built on the theme's own `RzInput` until they are set, so a theme style that changes `RzInput` changes all of them. `With()` keeps that link in the copy. `RzInputText.FromInput`, `RzInputNumberStyles.FromInput` and `SidebarInput.FromInput` build them on any input descriptor.
- **Per-style safelists.** Styles live in `src/RizzyUI/Styles/<Name>/` and are left out of the core CSS and `safelist.js`. The npm build writes `dist/js/safelist-<name>.js` with the classes a style adds (21 for Lyra) and `dist/css/rizzyui-style-<name>.css`, which apps import after `rizzyui-plugin.css`. `npm run build:styles` runs the step on its own.
- **shadcn/ui styles for `RzButton`.** The default button style is shadcn/ui's Vega button, class for class, and `RzStyles` has all eight shadcn/ui styles: `Vega` (the default, so applying it restores the default look), `Nova`, `Maia`, `Lyra`, `Mira`, `Luma`, `Rhea` and `Sera` are generated from shadcn/ui's sources by `tools/shadcn-reference/generate-styles.mjs`. Each style's button is tested against shadcn/ui's classes for every variant and size. Components that are not generated yet keep their current look in every style.
- **Styles gallery** (`/styles` in the docs) with all eight styles side by side and how many of each shadcn/ui component's style hooks RizzyUI maps; `npm run screenshots:styles` in `src/RizzyUI.Docs` captures each style in light and dark mode into `docs/images/styles`.
- **`RzThemeScope`** applies a different theme or style to part of a page: its variables are scoped to the element in light and dark mode, and its descriptors cascade to the components inside (`<RzThemeScope Configure="RzStyles.Lyra">`).
- **Prebuilt per-style stylesheets.** `css/rizzyui.<style>.min.css` is `rizzyui.min.css` with a style's classes added, for apps without a Tailwind build.
- **`RzStyles.Fonts`** sets the fonts shadcn/ui pairs with each style (`RzStyles.Fonts.Lyra` is JetBrains Mono; Sera adds Playfair Display headings), and `css/fonts/rizzyui-font-<style>.css` loads them from Google Fonts.
- **`RzTheme.FontHeading`** (`--font-heading`, the `font-heading` utility): the font for titles shadcn/ui sets in its heading font. Unset, headings use the sans font.
- **`TabsList.Variant`** (`TabsListVariant.Default` or `Line`): shadcn/ui's line tabs, which underline the active tab.
- **`RzSwitch.Size` and `RzNativeSelect.Size`.** `Size.Small` renders `data-size="sm"`: a smaller switch, a shorter select.
- **`RzCard.Size`.** `Size.Small` makes a compact card, rendered as `data-size="sm"`. Card padding and gaps come from the `--card-spacing` variable, as in shadcn/ui.
- **`RzButton.IconOnly`** makes a square button for a single icon, at the height of its `Size`.
- **`RzButton` renders `data-variant` and `data-size`** with shadcn/ui's names (`default`, `outline`, `sm`, `icon-sm` and so on), so CSS and parent components can select a button the way they select a shadcn/ui button.
- **shadcn/ui's state variants** `data-open:`, `data-closed:`, `data-checked:`, `data-unchecked:`, `data-selected:`, `data-disabled:`, `data-active:`, `data-horizontal:` and `data-vertical:` are available in RizzyUI's CSS. Each matches the `data-state` value (as RizzyUI's components set it) or a bare attribute of the same name.
- **Themes page:** new "Fonts, Spacing and Radius" and "Component Defaults" sections, and the Extending Descriptors page shows a theme style that sets them.
- **Every shadcn/ui style hook is mapped** (386 of 386):
  - **`RzCombobox`** gives Tom Select's group headings, group separators, no-results message, selected-option check, chip remove button and single-select chevron the style's classes, in the new `Label`, `Separator`, `Empty`, `ItemIndicator`, `ChipRemove`, `Trigger` and `TriggerIcon` slots. The no-results message is localized (`RzCombobox.NoResults`), the chip's remove button shows an X icon, and the rules these replace are gone from `tom-select.rizzy.css`.
  - **`RzSelect`'s list shows scroll buttons** (`SelectContent`'s `ScrollUpButton` and `ScrollDownButton` slots) at an end it can scroll further toward; resting the pointer on one scrolls the list, as in shadcn/ui. They are hidden from assistive technology, since the keyboard scrolls by moving the highlight. `rzSelect` exposes `canScrollUp` and `canScrollDown`.
  - **`RzChart` shows shadcn/ui's chart tooltip** instead of Chart.js's canvas tooltip: the hovered label and a row per series with its color, name and value, in the new `Tooltip`, `TooltipLabel`, `TooltipItem`, `TooltipIndicator`, `TooltipItemLabel` and `TooltipItemValue` slots. Its descriptor is now generated, so it follows the style.
  - **`SidebarInput` takes the style's sidebar input classes.** `RzTheme.SidebarInputAdditions` holds them, each style sets it, and `RzTheme.SidebarInput` is still the theme's `RzInput` with them, so it follows both.
  - A radio item's custom indicator content takes the style's `cn-radio-group-indicator` classes.
  - **`RzNavigationMenu.Viewport`** opens every panel in one shared viewport below the menu, as shadcn/ui's navigation menu does by default: it resizes to fit each panel, and moving between items slides the panels inside it. **`Indicator`** shows an arrow under the open panel's trigger. New `ViewportWrapper`, `Viewport`, `Indicator` and `IndicatorArrow` slots. With a viewport, Tab moves from an open trigger into its panel, from the panel's end to the next trigger and back to the trigger with Shift+Tab, since the panel sits after the list.
  - **`RzCalendar.CaptionLayout`** (`Label`, `Dropdown`, `DropdownMonths`, `DropdownYears`) shows month and year dropdowns in the header, as shadcn/ui's calendar with `captionLayout="dropdown"` does. Each is a native select with a localized name (new `RzCalendar.ChooseMonth` and `RzCalendar.ChooseYear` strings), over a label in the new `Dropdowns`, `DropdownRoot`, `Dropdown` and `CaptionLabel` slots; choosing one raises `rz:calendar:click-month` or `rz:calendar:click-year`. A calendar showing several months gets dropdowns in each month's header.

### Changed
- **The build has no warnings.** The .NET build fixes or explains its last library warnings and turns off BL0005 in the test projects, which build components directly to check their styling. Tailwind CSS is updated to 4.3.5, which no longer uses the `module.register()` API Node.js deprecated.
- **`LICENSE.md` holds RizzyUI's own license.** The notices for loadjs, BlazorJsComponents, Dice UI, RazorKit ChartJs and Magic UI moved to `THIRD-PARTY-NOTICES.md`, in its format; PenguinUI's is removed, as RizzyUI no longer uses it.
- **A chart's tooltip is the theme's HTML tooltip unless its options say otherwise.** Chart.js's tooltip color, font and padding options style only its canvas tooltip; set `.Tooltip(t => t.Enabled(true))` to keep that one. `Enabled(false)` and an `External` handler still leave the tooltip to Chart.js.
- **Dependencies updated to their latest releases:** Blazicons 4.0.21, Blazicons.Lucide 3.2.13, Blazicons.Ionicons 5.0.4, Blazicons.MaterialDesignIcons 4.0.3, Markdig 1.6.0 and TailwindMerge.NET 1.5.0. Lucide 3 renames some icons: RizzyUI's alert and command empty state use `Lucide.CircleExclamationPoint` (was `CircleAlert`), and the starter template's error pages `Lucide.TriangleExclamationPoint` (was `TriangleAlert`). Apps that use Lucide icons directly may need the same renames; `Bold`, `Smile` and `Trash2` are now `LetterB`, `FaceSlightlySmiling` and `Trash`. The source generator and the build task keep their Roslyn and MSBuild references, because those set the oldest .NET SDK an app can build with.
- **Components without a shadcn/ui counterpart follow the selected style too.** Their look comes from the nearest shadcn control, so they change with the style like the rest: `RzDarkModeToggle` and `RzSearchButton` are outline buttons, `RzBackToTop` the style's icon button in its variants, the file input's trigger an outline button and its remove button a ghost icon button, the checkbox group's boxes and the data table's selection checkboxes take the checkbox's size, radius and focus ring, `RzFormSection` and the checkbox group's legend take the field legend and description type, `RzDateEdit` the input, `RzColorSwatch` and `RzInputColor` the control radius, and `RzCodeViewer`, `RzBrowser` and `RzEventViewer` the card radius with ghost icon buttons. `ProgressLabel`, `AttachmentAction` and the `RzMessageScroller` parts now come from their shadcn hooks. The class names of these components' default (Vega) look changed accordingly; layout and behavior did not.
- The agent authoring guides (`AGENTS.md`, `docs/agents/`) describe descriptors generated from shadcn/ui: the mapping, generator, theme styles, parity and coverage tests (`styling.md` §8), and the checklist item for them.
- **Toast** corners follow the theme's style (shadcn/ui's toast radius): `rounded-2xl` in the default style, square in Lyra and Sera. Toast behavior, positions, tints and motion are unchanged. `RzToastProviderStyles.StructureDescriptor` holds the shared classes; `DefaultDescriptor` adds the radius.
- The docs Styles gallery shows a toggle group, slider, item, pagination, chat messages and a range calendar in every style.
- **Combobox** generated from shadcn/ui in every style. `RzComboboxSlots` gains `Control`, `Chip`, `Dropdown`, `List` and `Option`, which RzCombobox passes to Tom Select as its class names; the highlighted option carries `data-highlighted`, and a single combobox checks its selected option. The invalid state now follows the select's `aria-invalid`. The bundled Tom Select stylesheet keeps only behavior and plugin rules, in the `components` layer.
- **Calendar** generated from shadcn/ui in every style: the style's cell size and radius, ghost navigation buttons, shadcn's caption and day buttons, and a muted band behind a selected range. Inside `RzCalendar`, vanilla-calendar-pro's own sizing (padding, radii, fonts, button sizes) now gives way to the calendar's classes; disabled days are dimmed rather than struck through.
- **Questionnaire** generated from shadcn/ui in every style; its previous, skip, next and submit buttons are shadcn buttons.
- **Code block** generated from shadcn/ui in every style; its copy button is shadcn's extra-small ghost icon button.
- **Attachment** and **Trace** generated from shadcn/ui in every style.
- **Bubble**, **Message**, **Marker** and the message scroller's content generated from shadcn/ui, so each style gives them its own radius, spacing and type.
- **Sidebar** generated from shadcn/ui in every style. A floating sidebar is ringed rather than bordered, the plain sidebar's edge border is drawn only for the `Sidebar` variant (as in shadcn), and `SidebarTrigger` is shadcn's small ghost icon button.
- **Scroll area**, **Resizable** handle and **Carousel** buttons generated from shadcn/ui in every style. A resizable grip is shadcn's plain bar (the grip icon is hidden), and carousel buttons are shadcn's small outline icon buttons.
- **Navigation menu** generated from shadcn/ui in every style, as shadcn's menu without a viewport (the root carries `data-viewport="false"`): each panel opens under its trigger. The trigger's chevron is a new `Icon` slot.
- **Command** generated from shadcn/ui in every style. `CommandInput` frames its search icon and input in an input group, as shadcn does, with new `Group` and `Addon` slots; group headings carry `cmdk-group-heading`. `RzCommandDialog` sits a third of the way down the screen, as in shadcn, and its `Command` slot is empty by default.
- **Context menu** and **Menubar** generated from shadcn/ui in every style. Context menu check and radio indicators sit on the right, as in shadcn v4 and the dropdown menu; menubar indicators stay on the left. An unchecked menubar item hides its indicator rather than making it transparent.
- **Slider** generated from shadcn/ui in every style; its track, range and thumbs carry `data-orientation`, as Radix's do.
- **Input OTP** generated from shadcn/ui in every style. A selected slot shows the focus ring while the input has focus, as in shadcn; the element that holds the slot groups is a new `Control` slot (`contents`), so the style's gap spaces the groups.
- **Input group** generated from shadcn/ui in every style: addon padding, button sizes and the group's focus ring follow shadcn.
- **Empty, item and pagination** generated from shadcn/ui in every style. `RzItem` sizes follow shadcn (`Size.ExtraSmall` renders `data-size="xs"`), item separators use `my-2`, and pagination links are ghost buttons with the current page outlined.
- **Toggle, toggle group and button group** generated from shadcn/ui in every style. A pressed toggle is `bg-muted` (was `bg-accent`), joined toggle-group items use `px-2`, and button-group items keep their own shadow.
- **Field family** (`Field`, `FieldLabel`, `FieldContent`, `FieldDescription`, `FieldError`, `FieldLegend`, `FieldTitle`, `FieldSeparator`, `RzFieldGroup`, `RzFieldSet`) generated from shadcn/ui in every style. `FieldLabel` takes shadcn's label classes too, and highlights a checked control inside it; `FieldDescription` no longer adjusts its margins by position.
- **Radius scale follows shadcn/ui.** `--radius-sm` to `--radius-4xl` are multiples of `--radius` (0.6, 0.8, 1, 1.4, 1.8, 2.2, 2.6), so `rounded-2xl` to `rounded-4xl` follow the theme's radius too. `rounded-sm` and `rounded-md` are slightly rounder than before at small radii.
- **Badges, alerts, skeletons, keyboard keys and labels look like their shadcn/ui counterparts,** generated and parity-tested in every style. A default badge is shadcn/ui's outline badge, a destructive badge is a soft red, and a skeleton is `bg-muted`. Alerts are a grid with a card background; `Destructive` and `Primary` alerts color their text, and `Information`, `Success` and `Warning` alerts tint the background and color the icon and border. `AlertTitle` takes its color from the alert, so its `Variant` no longer changes the default styles.
- **Tables, avatars and breadcrumbs look like shadcn/ui's** in every style, generated and parity-tested. Every Lyra style now comes from the generator except its square radius.
- **Popovers, tooltips, hover cards and dropdown menus look like shadcn/ui's** in every style. Tooltips are inverted (`bg-foreground`) instead of primary-colored, menus use a ring instead of a border, and the dropdown's check and radio marks sit on the right (the radio mark is a check, as in shadcn/ui v4). shadcn/ui's opt-in translucent menu is not applied.
- **Dialogs, alert dialogs and sheets look like shadcn/ui's** in every style: their close buttons and the alert dialog's action and cancel are shadcn/ui buttons, the sheet renders `data-side` and the alert dialog `data-size` (`Small` is shadcn/ui's small alert dialog).
- **Tabs, progress bars and accordions look like shadcn/ui's** in every style, generated and parity-tested. The accordion chevron turns as the item opens before Alpine loads (`group-aria-expanded`).
- **Inputs, textareas, native selects, checkboxes, switches and radio groups look like shadcn/ui's,** generated and parity-tested in every style. The checkbox, switch and radio are still native inputs: RizzyUI's `data-checked:`, `data-unchecked:` and `data-disabled:` variants also match a checkbox or radio input's `:checked` and `:disabled` states and the elements after it, so shadcn/ui's classes apply without a script. Textareas can be resized again, as in shadcn/ui.
- **Cards look like shadcn/ui cards**, generated and parity-tested like the button: a 1-pixel ring instead of a border, a medium-weight title, and padding from `--card-spacing`. `RzCard` renders `data-slot="card"` instead of `card-card` (see Breaking).
- **`RzButton` looks like a shadcn/ui button.** Sizes are 24, 32, 36 and 40 pixels high with tighter padding (extra large is 48), the default button is shadcn/ui's outline button, `Destructive` is a soft red, and focus rings are 3 pixels wide. A pressed button moves down a pixel instead of shrinking, so `Animate` now defaults to `false`; set it to `true` for the shrink as well.
- **The Themes page's button examples extend the existing descriptor** instead of copying its base, variants and slots: the component customization example extends `RzButton.DefaultDescriptor`, and the "Copying a Theme" example extends `theme.RzButton` inside `With()`. The old examples dropped the button's compound variants, so outline buttons lost their styling.

### Fixed
- **Contrast and target size in the shadcn/ui styles.** Inactive tabs use `text-muted-foreground` (shadcn's `text-foreground/60` is 3.6:1 on the list with RizzyUI's foreground); trace descriptions use `text-muted-foreground` (shadcn's `/70` is below 4.5:1) and a pending trace step fades only its icon (shadcn fades the whole line to 2.5:1); the destructive button and badge darken their light-mode text, a mix of `--destructive`, to reach 4.5:1 on their tint; and `SidebarMenuAction` stays 24px (shadcn's is 20px), the WCAG 2.2 minimum target size.
- **A pulsing alert icon pulses at the icon's size.** Its container spans the alert's two grid rows and stretched to the alert's height, so the pulse was a tall oval; it now aligns to the start of the row.
- **Alerts and pagination inside prose look as they did before.** The generated styles had dropped `not-prose` from `RzAlert` and `RzPagination`, so in a Tailwind Typography article (as on the docs pages) an alert's title took heading size and margins and its description paragraph margins, and the pagination list took list padding.
- **Floating panels open where they belong.** `duration-*` sets a transition duration, and CSS's initial `transition-property` is `all`, so the hover card, popover, select, dropdown, context menu, menubar and navigation menu panels slid from the page's corner to their trigger on their first open. They now have `transition-none`; their open and close effects are animations, which it does not affect.
- **`RzEmbeddedPreview` (and so `RzBrowser`) is as tall as its content.** It measured the content when it initialized and when the iframe's width changed, so content that grew later (stylesheets, fonts, Alpine) was cut off. It now follows the content's size. Its fields are also declared in its data: Alpine had been writing them to the outermost enclosing scope, where the previews on a page shared them and only one preview was resized.
- **Menubar, sheet, data table and dropdown submenu keep their state to themselves.** They assigned fields their data did not declare, which Alpine writes to the outermost enclosing `x-data` scope, so two of them on one page shared those fields: a second menubar or sheet replaced the first one's document and window listeners, and destroying either removed the other's. Every component's fields are now declared, and a test checks all of them.
- **Solid buttons and linked badges hover at 90% opacity.** shadcn's `hover:bg-primary/80` assumes a near-black primary; on a mid-tone theme color (the Summit sample's violet) the light text fell to 4.37:1. The Primary, Information, Success and Warning buttons and the matching solid badges hover at `/90` (5.4:1 there), as RizzyUI's button did before.
- **Highlighting an option no longer throws in Chrome.** The active-descendant helper scrolled options into view with `behavior: 'nearest'`, which is not a scroll behavior; it now uses `auto`.
- **`npm run build` gives the same output every time.** The per-style safelists from the previous build were left in place while Tailwind scanned the library, so each build's CSS and safelists differed from the last one's.
- `RzCalendar` passed its weekday row classes to vanilla-calendar-pro under the wrong keys (`weekdays`, `weekday` instead of `week`, `weekDay`), so they never applied; and a single selected date was not filled, because the library marks it without `aria-selected`.
- **Command**: rendered groups take the `CommandGroup` classes; they had none, so a group's padding and heading styles were lost.
- **Slider**: a single thumb fills the range from the start (the end when inverted) to the thumb; it showed no range.
- **Input OTP**: the visually hidden native input no longer takes `@tailwindcss/forms` padding.
- **Checkbox, switch and native select** no longer show `@tailwindcss/forms` check marks and chevrons under their own indicator and icon.
- **Size classes on icons take effect.** The rule that sizes Blazicon icons to the text (`svg[blazicon] { width: 1em; height: 1em }`) was outside Tailwind's layers, so it beat every utility: `<Blazicon class="size-4">` and a parent's `[&_svg]:size-4` did nothing. It is now in the base layer.
- **`SidebarInput` gets the input's styling.** Its base slot is named `sidebar-input`, and the input descriptor it extends names its base slot `input`, so it inherited none of the input's classes (border, padding, focus ring). A descriptor that extends one with a differently named base slot now puts the parent's base classes in its own base slot.
- **`RzTheme.Radius` takes effect.** The theme's radius was written before the light and dark variants' own `Radius`, which replaced it, so setting `theme.Radius` (as the Themes page showed) changed nothing in themes such as `ArcticTheme` that set both. It is now written after them, in both modes. A theme whose variants deliberately use a different radius from the theme's should set the theme's `Radius` to that value, or to an empty string to keep the variants' values.
- **Builds of projects without `.razor` files:** a project that references RizzyUI but has no `.razor` files (a class library of plain C# helpers, for example) no longer fails with `MSB4184: The expression "[System.IO.File]::ReadAllText('')" cannot be evaluated` from `RizzyUI.targets`. The `[RzAlpineCodeBehind]` module check now skips an empty set of `.razor` files, as it already did for `.razor.cs` files.

## [1.0.0-preview.6] - 2026-12-07

### Added

- **Dropdown Menu checkbox and radio items:** `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup` and `DropdownMenuRadioItem`. Picking one updates its checked state in place and dispatches `rz:dropdown-menu:checked-change` (`{ itemId, value, checked }`) or `rz:dropdown-menu:value-change` (`{ group, value, text }`), from submenus too.
- **AI Elements docs:** a new sidebar section with 20 recipes for agent and chat interfaces, built from existing components: Chain of Thought, Chat, Checkpoint, Confirmation, Context, File Tree, Inline Citation, Model Selector, Plan, Prompt Input, Queue, Reasoning, Sources, Stack Trace, Subagent, Suggestion, Task, Terminal, Test Results and Tool. Each page has a working example and notes on rendering it from the server with htmx.
- **Twelve components ported from shadcn/ui**, each with a docs page and bUnit and runtime tests:
  - **`RzContextMenu`**: a menu that opens at the pointer on right-click, long-press, or the ContextMenu key or Shift+F10. It supports checkbox and radio items, submenus with a pointer grace area, typeahead, shortcuts and destructive items. It dispatches `rz:context-menu:select` (cancelable), `checked-change`, `value-change` and `open-change`.
  - **`RzHoverCard`**: a preview card for a link that opens on hover or focus after a delay and stays open while the pointer is on it. Taps on touch screens follow the link.
  - **`RzResizablePanelGroup`** with `ResizablePanel` and `ResizableHandle`: resizable layouts in percent, with minimum, maximum and collapsible panels, a keyboard-operable separator (APG Window Splitter) and an optional saved layout (`AutoSaveId`). It dispatches `rz:resizable:layout-change`. Sizes are applied through the CSSOM, so it works under a strict CSP.
  - **`RzToggleGroup`**: single or multiple toggle buttons with roving focus, the outline variant joined into one control, and form posting by `Name`. It dispatches `rz:toggle-group:change`.
  - **Chat primitives:** `RzMessage`, `RzBubble`, `RzAttachment` (upload states), `RzMarker` and `RzTrace` (agent steps with expandable details).
  - **`RzMessageScroller`**: a chat transcript that follows new content, lines up anchor messages and keeps the reading position when older rows are prepended. It includes a scroll-to-end button.
  - **`RzCodeBlock`**: a header, line numbers, added, removed and highlighted lines, wrapping, and a copy button with an announced result.
  - **`RzQuestionnaire`**: a native form that shows one question at a time. It checks answers, supports Skip and letter or number shortcuts, and posts the answers by question name.
- **CSS utilities from shadcn/ui** (`rizzyui-utilities.css`): `no-scrollbar`, `scrollbar-thin`, `scrollbar-gutter-stable`, `scroll-fade-*` and `shimmer`. The shimmer stops under `prefers-reduced-motion`.
- **Localized strings** for the new components in all six languages.

### Fixed

- **Browser autofill no longer makes comboboxes fight over focus** (SF-093, [Summit findings](docs/engineering/summit-findings.md)). When autofill filled two `RzCombobox` fields at once (Summit's Company and Country), both opened their lists and took focus from each other in a loop. Text that arrives in a combobox while it is not focused is now applied as a pick (the matching option, ignoring case, or a new entry with `Create`) without opening the list or moving focus, and a value set on the hidden posted select (which autofill can also do) is shown in the combobox with one `rz:combobox:change`.

## [1.0.0-preview.5] - 2026-12-07

### Added

- **Dutch translation** (`RizzyLocalization.nl.resx`) of every localized string, contributed by [GuidoNeele](https://github.com/GuidoNeele) (#103). The docs app offers `nl` as a culture.
- **`RzSlider` dispatches a bubbling `change`** from its state element once per committed change: a key press, a press on the track, the end of a drag, or an assignment to `values`. Nothing is sent during a drag, for the initial value, or when nothing changed, so a form with `hx-trigger="change"` reacts without script.
- **`RzCombobox` `setValue(value)`** selects a value (or values) as a pick in the list does, so application code no longer reaches into Tom Select.

### Changed

- **Alpine API docs say what you may assign** (decision CSC-D1). Each interactive component's page lists its Alpine state in one table with a *Writable* column, and its methods in another. Anything not listed is internal; handlers and helpers such as `initTomSelect`, `syncSelectedState`, `onListKeydown` and `handleWindowEscape` are no longer documented. The Parent Property Synchronization page lists the writable properties.
- **Tooltip Escape goes through the shared dismissable layer stack.** An open tooltip is a transient layer: Escape closes it first, wherever focus is (WCAG 1.4.13), and a cancelable `rz:dismiss` is dispatched on its content. Inside a dialog, Escape now closes the showing tooltip, and only the next Escape closes the dialog. Outside clicks still go to the layer below. The tooltip no longer binds element `keydown` listeners.

### Removed

- **The unused `rzColorPicker` Alpine component** (CSC-D7). No RizzyUI component used it and it was not documented; `RzColorPickerProvider` is the color picker.
- **Docs app:** 35 example components under `src/RizzyUI.Docs/Components/Examples` that no page rendered. Each component's docs page has its own examples; the 17 examples the home page and Table page render are kept. Not part of any package.

### Fixed

- **Writing a component's state from application code updates the component** (decision CSC-D2, [state contract review](docs/audits/2026-12-06-component-state-contract-review/README.md)). Assigning `values` on `RzSlider` (through `x-syncprop` or `Rizzy.$data`) moved nothing: the thumbs, `aria-valuenow` and the posted inputs kept the old value, so the form posted it (RZUI-063). It now snaps, clamps and orders the values and updates all of these. Likewise `value` on `RzInputOTP` now goes through `setValue()` (RZUI-064), `value`/`values` on `RzCombobox` select the options in Tom Select and the posted select (RZUI-065), and `selectedTab` on `RzTabs` sends `rz:tabs-change` and rejects a value that is not an enabled tab (RZUI-066).
- **Change events fire once per real change** (decision CSC-D3). `RzToggle` no longer sends `rz:toggle:change` on page load when it starts pressed. `RzCalendarProvider` no longer repeats `change` when its dates are assigned the value they already have. `RzColorPickerProvider` now sends `rz:colorpicker:onchange` when `colorPicker.value` is assigned or `setValue` is called, not only when the user picks, and no longer repeats it for an unchanged color.
- **Menubar and Sheet work inside a modal Dialog.** Their teleported content is no longer hidden from assistive technology. Focus moves into a menu or sheet and stays there: a nested focus trap pauses the dialog's. Escape closes one layer at a time, so a menubar menu no longer closes the dialog. Menubar menus now teleport into one per-menubar element in `<body>` (`data-slot="menubar-portal"`) rather than directly into `<body>`.
- **Menubar keyboard support follows the APG menubar pattern.** In an open menu, ArrowDown/Up and Home/End move between items, and ArrowLeft/Right open the adjacent menu. Tab returns to the menubar. Escape closes one level: a submenu, then the menu. The Menubar is now a dismissable layer, so `rz:dismiss` can veto its Escape and outside-click dismissal like other overlays.
- **A dropdown menu closed or replaced while it was being positioned no longer throws** ("Cannot read properties of null (reading 'style')"): the position is applied only if the menu is still open with the same content.
- **Code-behind components work after a build that reuses another location's `obj` folder** (#72). RizzyUI's build targets added the code-behind assembly attribute (which holds the project folder) after the SDK had decided whether `AssemblyInfo.cs` was up to date, so the attribute was not part of that check. A project copied with its `obj` folder (a Docker `COPY` without a `.dockerignore`, a moved or renamed folder) kept the old folder in the attribute, and every code-behind component failed with "does not start with prefix". The attribute is now part of the up-to-date check; the csproj workaround from the issue is no longer needed.

## [1.0.0-preview.4] - 2026-11-30

### Breaking

- **`Constants.CalendarEvents.ChangeView` and `SelectDate` are removed** (CAC-015). `RzCalendar` never raised `rz:calendar:change-view` or `rz:calendar:select-date`, so a listener bound through them never ran. Migration: listen for `ClickArrow`/`ClickMonth`/`ClickYear` (view changes), `ClickDay`, or `change` on an `RzCalendarProvider`. The removal is suppressed in `src/RizzyUI/CompatibilitySuppressions.xml`.
- **`Constants.Events.Dialog*` lifecycle constants name the events dialogs raise** (CAC-015). `DialogInitialized`, `DialogBeforeOpen`, `DialogAfterOpen`, `DialogBeforeClose` and `DialogAfterClose` were `rz:dialog-*`, which no component raised, so a listener bound through them never ran. They are now `rz:modal-initialized`, `rz:modal-before-open`, `rz:modal-after-open`, `rz:modal-before-close` and `rz:modal-after-close`, the names `RzDialog` and `RzAlertDialog` have always raised; the wire events are unchanged. Constant values are compiled into the calling assembly: rebuild code that uses them. Code that listened for the literal `rz:dialog-after-open` etc. never received anything and should use the constants or the `rz:modal-*` names.
- **`RzCollapsible` derives from `RzAsChildComponent`** (Summit SF-080). It supports `AsChild` now, so its base type and theme descriptor changed: `RzCollapsible.DefaultDescriptor` and `RzTheme.RzCollapsible` are typed for the new base. Markup is unaffected; a custom theme that overrides `RzCollapsible` builds its descriptor for `RzAsChildComponent<RzCollapsible.Slots>`. The break is suppressed in `src/RizzyUI/CompatibilitySuppressions.xml`.
- **`RzDateEdit` has no default accessible name** (Summit SF-068). Its input had `aria-label="Select date"`, which screen readers announced instead of the field's `FieldLabel`, and the wrapper was a group labelled "Date picker". A labelled field now gets its name from the label. Migration: set the new `AriaLabel` parameter on a date field without a visible label.
- **Alpine directive rules on components** (decisions D-24 and D-27). `x-data`, `x-init` and `x-load` passed to a RizzyUI component throw a descriptive exception instead of being silently replaced: put application state on an ancestor element. `x-model` throws on components without a model value (form inputs, input-group inputs, `CommandInput` and `RzColorSwatch` accept it); `x-show`, `x-cloak` and `x-transition` throw on components that manage their own visibility (overlay and collapsible content); `x-ref` throws for the ref names a component uses itself; an `x-bind` of an attribute the component computes (for example `aria-pressed` on `RzToggle`) is dropped with a Development warning. Migration: move `x-data` to a wrapper element (`<span x-data class="contents">`), and use `x-syncprop` or the component's events instead of `x-model`. See the new docs page "Parent Property Synchronization".
- **An `AsChild` child cannot declare its own Alpine scope** (decision D-25). `x-data`, `x-init` or `x-load` on the child of an `AsChild` component (element, component or markup child) throws a descriptive exception; the component puts its behavior on the child, and the child's scope used to replace it silently. A component's own `x-data` forwarded to a component child (`<RzClipboard AsChild><RzButton>`) is still allowed.
- **Every input posts the model path** (decision D-28, Summit SF-009). `RzCheckboxGroup`, `RzRadioGroup`, `RzCombobox`, `RzFileInput` and `RzInputOTP` posted the bare property name (`Country`) while Blazor-based inputs posted `Model.Country`, so in one form half the fields did not bind with `[SupplyParameterFromForm]` or `[FromForm(Name = "Model")]`. They now post the model path. Migration: actions that bind those fields by bare name (simple parameters, a differently named model, unprefixed minimal API `[FromForm]`) either bind the model with its prefix or set `Name="Country"` on the component.

### Added

- **Development warning for an interactive child inside a trigger** (component architecture follow-up). A component that renders its own `<button>` or `<a>` (`DialogTrigger`, `PopoverTrigger`, `DropdownMenuTrigger`, `SheetClose`, ...) without `AsChild`, around an `RzButton`, `RzLink`, `<button>` or `<a>`, renders invalid HTML that browsers split into an empty trigger and an inert child. RizzyUI now logs a Development warning (`RizzyUI.Composition`) that names the component and the fix (`AsChild`).
- **`ChartBuilder.Type(...)`** sets a chart's type; without it `RzChart` uses the first dataset's type (Summit SF-059).
- **`<RzThemeHeadOutlet />`** renders the theme of `RzThemeProvider` in `<head>` (Summit SF-034). Place it next to `<RzHeadOutlet />` when `RzThemeProvider` wraps the page body; the starter template does.
- **`RzButton AsChild`** (Summit SF-018): renders its single child, typically `<a href>`, with the button's styling and attributes instead of a `<button>`. Before, `AsChild` became an unknown attribute and the link was nested inside a button (invalid, two tab stops); the starter template's 404 page did this.
- **`RzToastProvider ServerErrorToasts`** (Summit SF-041): shows a localized error toast when an htmx request fails, for Rizzy's `rz:server-error` (a 5xx that `UseHtmxErrorHandling` did not swap) and htmx's `htmx:error` (the request could not be sent). Without it, every app needed its own listener, or the user saw nothing. The messages can be set with `ServerErrorTitle`, `ServerErrorText` and `NetworkErrorText`.
- **`rz:toggle:change` and `RzToggle Name`/`Value`** (Summit SF-015, SF-030; decision D-24): the toggle reports its pressed state with a bubbling event and can post a value while pressed.
- **`rz:menubar:checked-change`** (Summit SF-067): menubar checkbox and radio items report changes with `{ type, value, checked, group }`, on the item and on the menubar element (the menu content is teleported). `MenubarCheckboxItem` gains `Value`. The events are declared in `rizzyui.d.ts`.
- **`RzGetForm`** (Summit SF-028): a GET form for searches and filters that RizzyUI's inputs work in, without `EditForm`'s antiforgery token and `_handler` field in the query string.
- **`RzFocusFirstInvalid`** (Summit SF-045): placed in a form, focuses the first invalid field when the form renders with validation errors (after a 422 swap), including composite controls.
- **`RzInputSlider<TValue>`** (Summit SF-070): a single-value slider bound to a numeric model property with `For`, posting the model path like the other inputs.
- **`RzInputOTP InputAttributes`** (Summit SF-064): attributes for the real input, such as `autofocus` (htmx 4 honors it after a swap).
- **Sheet events** (Summit SF-002, SF-032): `RzSheet` takes `EventTriggerName`, `CloseEventName` (default `rz:sheet-close`) and `InitialFocus`, and dispatches `rz:sheet:open` and `rz:sheet:close`; `RzDialog` takes `InitialFocus`.
- **`RzCalendarProvider` is a form field** (decision D-32, Summit SF-058): `Name` for single and multiple selection, `StartName`/`EndName` for ranges; it renders hidden inputs that follow its dates and raises a bubbling `change` when the value is complete, so `hx-trigger="change"` sends a date-range filter without script.
- **`CommandItem.Href`** (Summit SF-016): an item that navigates when chosen, like a boosted link; data items take `href` (`ICommandItemData.Href`, default `null`).
- **`RzCommandDialog` remote items and `Shortcut`** (Summit SF-007): `ItemsUrl`, `FetchTrigger` and `ServerFiltering` reach the inner `RzCommand`; `Shortcut="k"` opens the dialog with Ctrl+K / Cmd+K.
- **`RzAlertLiveRegionMode.None`** (Summit SF-022) for static callouts; **`RzCheckboxGroup.LegendVisible`** and a legend from `[Display(Name)]` (SF-029); **`RzAvatar.Decorative`** (SF-031); **`SidebarGroup.AriaLabel`** (SF-075).
- **`RzCollapsible.AsChild`** (Summit SF-080): the collapsible's behavior goes on its child, so `<RzCollapsible AsChild><SidebarMenuItem>` keeps a sidebar menu a list of items.
- **`RizzyUIConfig.LocalAssetPath` and `RizzyUIAssets.Vendor`** (Summit SF-012): serve the widget libraries (Chart.js, Tom Select, flatpickr, vanilla-calendar-pro, Coloris, Embla, rough-notation) from your own site, in jsDelivr's `{package}@{version}/{file}` layout, with the same integrity hashes.
- **Events sent before a component starts are kept** (Summit SF-039): a dialog's or sheet's `EventTriggerName` event that arrives while its code is still loading opens it once it starts. `Rizzy.componentsReady()` and the `rz:ready` document event tell tests and apps when the page's components have started.
- **`RzDataTable` state transport** (decision D-31, Summit SF-001): `StateInputName` keeps a hidden input with the table's sorting, page, filters and column visibility (and, with `IncludeSelectionInState`, the selection) as versioned JSON; bind it as `RzDataTableState` and rebuild the table from `ToInitialState()` so it keeps the user's place.
- **`RzTable.AriaLabel`** (Summit SF-063): the scroll container is focusable for keyboard scrolling, and a named region with `AriaLabel`.
- **`DataTableHeaderRows` and `DataTableBodyRows`** (Summit SF-056): helpers that write a DataTable's standard header and body rows (sorting, selection, flex rendering) while the table stays headless; the docs also explain the row objects in templates (SF-050).

### Changed

- **Carousel buttons sit outside the slides, and slides have a gap** (Summit SF-091), as in shadcn/ui. `CarouselPrevious` and `CarouselNext` were at the left and right edges of the slides, on top of them; they are now 48px outside, or above and below, rotated, in a vertical carousel (`CarouselOptions.Axis = "y"`, which the root reports as `data-orientation`). `CarouselContent` has `-ml-4` and each `CarouselItem` `pl-4` (`-mt-4`/`pt-4` and a column when vertical), a 16px gap. Migration: leave room for the buttons around the carousel (for example `mx-12`), or keep them inside with `class="left-2"` and `class="right-2"`; a vertical carousel no longer needs `flex-col`, `-mt-4` and `pt-4`; for no gap, set `ml-0` on the content and `pl-0` on the items.
- **`RzChart` sizing** (Summit SF-061): the chart fills the height of a parent that has one instead of overflowing it, and is 2:1 (width to height) in a parent without a height; the fixed `min-h-[300px]` is gone. Set a height class on the chart or its parent for another size.
- **Date components follow the request culture** (Summit SF-073). `RzCalendar`, `RzCalendarProvider` and `RzDateEdit` default to `CultureInfo.CurrentCulture` instead of English; `RzDateEdit` loads flatpickr's locale file for it (65 languages, registered as assets `FlatpickrLocale.{file}` with SRI hashes, for example `FlatpickrLocale.de`, so they can be self-hosted). Set `Locale` in the options to keep a fixed language. `VanillaCalendarOptions.Locale` is now `string?` (null means the request culture).
- **`DataTableSortToggle` is named by its label** (Summit SF-053). Every sort button was named "Sort ascending", leaving out the column and hiding its visible text (WCAG 2.5.3); it is now named by its content, with the direction on the header's `aria-sort`. An icon-only toggle gets the column name from the new `sort.columnName(header)`; `sort.nextLabel(header)` is no longer the button's name.
- **A caller's `x-on:*` runs alongside the component's own handler** (decision D-24, Summit SF-030, SF-069). It was silently replaced when the component used the same event (`RzToggle`, `MenubarItem`); it now renders as Alpine's `@event` form, which Alpine binds as a separate listener.
- **`x-syncprop` on RizzyUI components** (decision D-24). On a component root without its own state (`RzSlider`, `RzChart`, ...) the directive moves to the element that holds the component's state, and "parent" is the nearest state that is not a RizzyUI component's, so a component inside a dialog or sheet syncs with the application's state. `data-syncprop-parent="#selector"` names the parent, and `.direct` keeps the closest state (RizzyUI's sidebar uses it).
- **`AsChild` children keep their handlers and ids** (decisions D-25 and D-26). The component's `x-on:*` handlers go onto the child in Alpine's `@event` form, so a handler the child declares (`<PopoverTrigger AsChild><button x-on:click="track()">`) runs alongside instead of replacing the trigger's. A binding the component computes (`x-bind:aria-expanded`) wins over the child's, with a Development warning. A child that declares an `id` keeps it, and `PopoverContent`, `DropdownMenuContent` and `TabsContent` reference it in `aria-labelledby` instead of the generated trigger id.
- **`rz:dialog-close` and `rz:sheet-close` take an optional target id** (decision D-29, Summit SF-003): `HX-Trigger: {"rz:dialog-close": {"id": "edit"}}` closes only the dialog with that id; without an id every open dialog closes, as before.
- **The Arctic theme meets WCAG AA contrast** (Summit SF-078, SF-036): darker light-mode `--primary`, `--destructive` and `--muted-foreground`, lighter dark-mode `--primary` and `--destructive` with dark text on them, and status colors that keep 4.5:1 as text on their own tint (also the theme JSON defaults). Apps that relied on the exact old values may see slightly different shades. The status theme keys are documented.
- **Accessibility defaults** (Summit SF-026, SF-031, SF-037, SF-066): `FieldError` around child content has no `role="alert"`; `RzAvatar` has no role or "Avatar" label unless `AriaLabel` is set (and takes `Decorative`); the file input's trigger is named by its visible text unless `AriaLabel` is set; `RzIndicator` is `role="img"` with an `AriaLabel` and decorative without one. Tests that found these elements by the old names need updating.
- **Built-in icons are Lucide icons** (Summit SF-023): Material Design icons rendered fixed ids (`id="mdi-..."`), duplicated on every page with two of them. `RzCheckboxGroup.CheckedIcon` defaults to `Lucide.Check`.
- **Dropped toasts are a Warning in Development** (Summit SF-006): `UseRzToast()` logs when toasts queued on a normal request or an htmx redirect cannot be delivered.
- **Requires Rizzy 6.0.0-preview.4** (Summit SF-017, SF-020, SF-043, SF-044, SF-047): absolute client script URL, htmx redirects that survive status code pages, `HtmxResponse` setters that are no-ops outside htmx requests (decision D-30), model state for list item fields, and radio inputs without an empty `id`. The starter template's `StatusPages` no longer needs its own redirect handling.

### Deprecated

- **`TableRequestModel`** (decision D-31): use `RzDataTableState`; it will be removed after 1.0.

### Fixed

- **Component composition and lifetime** ([2026-11-24 component architecture audit](docs/audits/2026-11-24-component-architecture-consistency/README.md); progress in [docs/engineering/component-architecture-consistency](docs/engineering/component-architecture-consistency/README.md)):
  - A code-behind module's `ready()` no longer runs after its component was removed while `init()` or an eager child was still loading; child polling stops on removal (CAC-003).
  - Removing a closed dialog no longer unlocks page scrolling while another dialog is open. The page scroll lock is shared by all open dialogs and, when the last one closes, restores the page's own `overflow-hidden` class and `--page-scrollbar-width` (CAC-002).
  - An open event with `detail.id`, sent before its sheet started, reaches that sheet although a started sheet shares the event name, and is never taken by a sibling. Untargeted early events keep their behavior (CAC-007).
  - Home, End and the arrow keys in an outer `RzTabs` list no longer select a trigger of a tab set nested in one of its panels (CAC-001).
  - `RzCarousel`, `RzCalendar` and `RzCombobox` no longer create their widget when they were removed while its script loaded (CAC-004, CAC-012).
  - `RzChart`, `RzConfetti`, `RzHighlighter`, `RzColorPicker`, `RzColorPickerProvider` and `RzCodeViewer` also skip their setup when removed while their script loads (CAC-012 class); a removed `RzConfetti` used to add a window listener and `RzHighlighter` an annotation and observers that nothing released.
  - Arrow keys, Home and End in an `RzAccordion` stay within its own triggers when another accordion is nested in an item (CAC-001 class).
  - Two `RzMenubar`s that use the same `MenubarMenu Value` (for example `file`) each open and focus their own menu; the teleported content is now matched to its menubar (`data-menubar`).
  - `RzCommand` with `ItemsUrl` shows the results of the latest search when an older request answers last, aborts superseded requests, and stops a pending search when removed (CAC-005).
  - An `RzCalendarProvider` nested in another keeps its own dates and form field: the outer provider no longer adopts the inner calendar's selection (CAC-006). The `rz:calendar:*` events still bubble to application listeners.
  - `RzDropdownMenu` stays open when a listener cancels `rz:dismiss` for Escape (CAC-014).
  - A dropdown submenu is its own dismissable layer: Escape closes the submenu alone and honors a canceled `rz:dismiss` (CAC-014 follow-up). The submenu's layer registration existed but was never called.
  - A dropdown menu or popover inside a modal dialog works from the keyboard and is exposed to assistive technology. Their content is teleported to `<body>`, outside the dialog's focus trap, which pulled focus back to the trigger, and the dialog's inert trap left the content `aria-hidden`. While open inside a modal they now hold a nested focus trap, and any open dismissable layer clears `aria-hidden` on itself (CAC-F3).
  - `Rizzy.$data(element)` returns the component's own data for a component wrapper whose state lives on an inner element (Tabs, Calendar, Chart), and `undefined` for an element inside a component that has not started; both returned the parent scope's data. The module's `waitForRoot` no longer resolves early for an unstarted root (CAC-011).
  - A binding a component computes wins in both Alpine spellings (CAC-008). A caller's `:aria-selected` on `TabsTrigger` (or on its `AsChild` element, markup or component child) used to survive next to the component's `x-bind:aria-selected`, and Alpine applied both. The directive-rules generator now also reads bindings that components build in C# (`GetComponentAttributes`), adding `TabsTrigger`, `PopoverTrigger`, `DropdownMenuTrigger`, `CollapsibleTrigger`, `RzCollapsible`, `TooltipTrigger` and `CarouselPrevious`/`Next`; the caller's binding is dropped with the usual Development warning.
  - A trigger with `AsChild` whose child is an `RzButton` or `<button>` without a `type` (for example a date-picker popover in a form) no longer submits the form: the child gets `type="button"`, as the trigger's own button has. An explicit `type` wins; close and action components (`DialogClose`, `AlertDialogAction`) keep the native default (CAC-F2).
- **Vertical tabs stack at their own height** (Summit SF-087). `TabsList Orientation="Vertical"` only set `aria-orientation`; the list kept its horizontal height and every trigger kept `flex-1` and full height, so next to a panel the triggers stretched with it. A vertical list now renders `data-orientation="vertical"`, stacks its triggers and is as tall as they are.
- **A collapsed icon sidebar shows only icons** (Summit SF-086). `SidebarMenuButton` and `SidebarMenuSubButton` had two classes run together (`truncate[&>svg]:size-4`), so icons were 24px and labels did not truncate, and a sliver of each label showed beside the icon. A unit test now checks every component's classes for this.
- **The shine border follows rounded corners** (Summit SF-085). `RzShineBorder`'s root did not inherit its parent's radius, so the ring was square and a rounded, `overflow-hidden` card cut off its corners.
- **A sheet opened from its trigger takes focus and traps Tab** (Summit SF-074). `RzSheet` activated its
  focus scope before the panel was visible, so focus stayed on the trigger behind the overlay and Tab
  walked the page. Sheets opened with `DefaultOpen` were not affected.
- **Charts survive theme changes and replacement** (Summit SF-062, SF-005). `RzChart` kept its Chart.js instance in Alpine's reactive state, so toggling dark mode threw and a replaced chart stayed registered with Chart.js. The instance now lives outside Alpine, and CSS-variable colors are resolved again on `rz:theme-change`.
- **A doughnut or pie chart lists each slice in its legend** (Summit SF-059): the chart type now reaches Chart.js.
- **Components inside a removed wrapper are destroyed.** Alpine only cleans up removed elements it initialized, so components inside a plain element that was removed (an htmx swap of a region) never ran `destroy()` and kept their listeners and third-party instances. RizzyUI now destroys those trees.
- **A calendar inside a popover works with its `RzCalendarProvider`** (Summit SF-057). The popover teleports its content to `<body>`, so the calendar's events never reached the provider around the popover: picking days changed nothing, and the docs "Range Popover" example did not work. The calendar now finds its provider through Alpine's scope, and `rz:calendar:range-complete` also reaches markup around a teleported calendar.
- **Numbers in markup are culture-independent** (Summit SF-060). Under a culture with a decimal comma (de-DE), `RzNumberTicker` wrote `data-value="96356,2"`, which its script read as 0, and `RzShineBorder` and `RzSlider` wrote their sizes, steps and `aria-value*` the same way. They are written with the invariant culture now; a test renders every component with a fractional parameter under de-DE.
- **A page's own `HeadContent` no longer removes the theme** (Summit SF-034). `RzThemeProvider` injected its CSS variables through `HeadContent`, and Blazor shows only the last `HeadContent`, so any page with its own silently fell back to the default palette. The theme now renders into `RzThemeHeadOutlet`, or at the start of the provider's output when the page has no outlet.
- **`RzCommand` renders data-driven items** (Summit SF-040). `Items` and `ItemsUrl` with a `CommandItemTemplate` showed nothing ("No data template found"): the template reported its id after the command had rendered `data-template-id`. The command now derives the id itself.
- **`RzInputTextArea` is styled like the other inputs** (Summit SF-052): it rendered without border, background, padding or focus ring.
- **Content inside a tinted alert is readable** (Summit SF-065). The Information, Success and Warning alerts colored their content with the status's `*-foreground`, made for a solid fill; on the 10% tint it was near-white on near-white. They use `text-foreground` now.
- **Starter template: links and forms are boosted** (Summit SF-021). `<body hx-boost="true">` boosts nothing in htmx 4, which inherits only `hx-boost:inherited`; every link was a full page load.
- **Starter template: error pages keep their status and leave htmx alone** (Summit SF-020). `UseStatusCodePagesWithReExecute("/not-found")` turned every empty 4xx into "Page not found" (404), swapped a whole error page into htmx partial targets and replaced htmx redirects from an expired session. The template's `UseStatusPages()` renders `/status/{code}` only for full-page requests without `HX-Redirect`.
- **Starter template: a clean build with TypeScript code-behind** (Summit SF-042). The npm and Tailwind targets ran `BeforeTargets="Build"`, after the code-behind bundling that needs `node_modules`; they run before `BeforeBuild` now.
- **A caller's `id` on `InputGroupInput` and `InputGroupTextarea` is kept** (decision D-26, Summit SF-033), so a hand-written `<label for>` reaches the input; radio items give their input an id.
- **`RzInputOTP` works under a strict `style-src`** (Summit SF-013): its hidden input used an inline style.
- **`RzSidebarProvider` renders the persisted state** (Summit SF-010): it reads its cookie on the server, so a collapsed sidebar no longer renders open and then collapses. `SidebarInset` has `min-w-0` (SF-049), so wide content scrolls inside it.
- **Dialog docs name the real close event** (Summit SF-004): `rz:dialog-close` (`Constants.Events.DialogClose`), not `rz:modal-close`.
- **Enter right after typing chooses the match** in `RzCommand` (Summit SF-025) and `RzCombobox` (SF-046: no refresh throttle for local options).
- **Tab leaves a multiple `RzCombobox`** (Summit SF-055): its option checkboxes are out of the tab order, so focus no longer falls to `<body>`.
- **Calendar weekday headers and days outside the month meet contrast** (Summit SF-077).
- **ARIA fixes** found by axe (Summit SF-035, SF-038, SF-071, SF-075, SF-076, SF-079, SF-084): `RzAuroraText` renders its label as hidden text and needs no inline style by default; `RzItem` is a list item inside `RzItemGroup`; `RzClipboard` is at least 24 px; `SidebarGroup` no longer points at a missing label; `RzPopover`'s label names its content; an empty `CommandList` is not a listbox; Markdown code blocks are focusable.
- **Sidebar action buttons meet the 24 px target size** (Summit SF-080): `SidebarMenuAction` and `SidebarGroupAction` are `w-6`.
- **No MODULE_TYPELESS_PACKAGE_JSON warning** from `@jalexsocial/rizzyui/testing` (Summit SF-072): the package's ES module folders declare `"type": "module"`.
- **`hx-*` in DataTable row templates works** (Summit SF-048): the table processes the rows Alpine renders.
- **No repeated ids in DataTable rows** (Summit SF-054): row-template helpers render an id only when given one, and the table drops generated ids copied from its `x-for` templates.
- **Docs** (Summit SF-008, SF-019, SF-027, SF-051): pages for `RzIdScope`, `RzFormSection`, `RzSearchButton`, `RzDarkModeToggle` and `RzEmbeddedPreview`; the navigation menu example renders one link per item; upload progress with htmx 4 and the state input's name are documented.
- **`RzConfetti` honors `UseWorker` in global mode** (Summit SF-083): it used canvas-confetti's default instance, which starts a `blob:` worker that a Content Security Policy blocks.
- **`InputGroupButton` keeps its size in a narrow input group** (`shrink-0`): an icon button shrank below the 24 px target size.
- **Docs examples are accessible and CSP-safe** (Summit SF-081, SF-082, SF-083): readable API tables, named icon-only buttons (`AssistiveLabel` on `RzButton`), labeled inputs, no inline handlers or scripts, no external images.

## [1.0.0-preview.3] - 2026-11-20

Still on **Rizzy 6** (`6.0.0-preview.3`) and **htmx 4**. Alpine code-behind (`RzAlpineComponent`
with a `Component.razor.js` module) is reworked: it works in the initial page, in htmx swaps and
under a strict CSP, loads modules from fingerprinted URLs, keeps props under their C# names, adds a
`ready()` hook, and comes with types, a test helper, an item template and an optional esbuild
pipeline. `RzProgress` is redesigned after shadcn/ui. Coming from 1.0.0-preview.2, see
[Changes in 1.0.0-preview.3](docs/migration/rizzy5-to-rizzy6.md#changes-in-100-preview3) in the
migration guide and [docs/engineering/alpine-code-behind.md](docs/engineering/alpine-code-behind.md).

### Breaking

- **`RzProgress` is a track with a `ProgressIndicator` inside, like shadcn/ui.** `CurrentValue`,
  `MinValue` and `MaxValue` are now `Value` (`double?`; `null` is indeterminate), `Min` and `Max`.
  `Label`, `LabelPosition` and `ProgressLabelPosition` are gone: put a visible label in markup and
  reference it with `aria-labelledby`, set `ValueText` for `aria-valuetext`, or add a
  `ProgressLabel` for text on the bar. `AriaLabel` has no English default ("Progress Bar") any
  more. The theme slots `OuterBar`, `InnerBar` and the label slots are replaced by the
  `RzProgress` (track), `ProgressIndicator` and `ProgressLabel` descriptors. `role="progressbar"`
  is on the root element.
- **`RzAlpineComponent` renders no scripts.** The module is referenced with `x-load-src` on the
  root and loaded by async-alpine; props are in a `data-rz-props` attribute instead of a
  `<script type="application/json">` referenced by `data-props-id`. `Rizzy.props(el)` reads both.
- **`Name` is optional and generated by default** (`rzcb_{Type}_{hash of the module URL}`). Set it
  only when other markup refers to the component by name.
- **A `For` component without `[RzAlpineCodeBehind]` throws** with instructions, instead of
  rendering a component whose module never loads.
- **`AsChild` with a plain markup child keeps the child's own attribute values** when they conflict
  with the component's (`id`, `x-data`, `aria-*`, ...), as the element path already did. Values used
  to be joined with a space (`id="rzX1 mine"`).
- **Props keep the names written in C#.** `Props="@(new { InitialCount = 10 })"` is read as
  `this.$props.InitialCount`; it used to be converted to camelCase (`initialCount`). Set
  `RizzyUIConfig.CodeBehindPropsSerializerOptions` to
  `new JsonSerializerOptions(JsonSerializerDefaults.Web)` to keep camelCase for the whole app.

### Added

- **`RzProgress`**: `ProgressIndicator` and `ProgressLabel` subcomponents styled per instance with
  `class`, decimal values and any range, an indeterminate state (with reduced-motion support),
  `ValueText`, and `setIndeterminate()` in the client API (`setProgress(value, valueText)`,
  `increment()`, `decrement()` remain).
- **`this.$props` / `$props`**: an Alpine magic for the component's props, in any method and in
  markup, with the standard and the CSP build.
- **`ready()` in code-behind modules**: runs after `init()` and after the components inside the
  component that load eagerly (RizzyUI's default) have started, so a module can get a child
  component (`Rizzy.$data(this.$refs.dialog)`) without waiting ticks itself. `init()` is unchanged.
- **`RizzyUIConfig.CodeBehindPropsSerializerOptions`**: the `JsonSerializerOptions` used for
  `Props` (naming policy, converters such as `JsonStringEnumConverter`).
- **Fingerprinted module URLs** with `MapStaticAssets()`: modules are cached for a year and new
  deployments get new data names, so pages left open load the new module for new markup. Also in
  htmx fragments rendered by minimal APIs. Without a manifest the plain URL is used.
- **`<link rel="modulepreload">`** for eagerly loaded modules, once per request (`Preload`).
- **Loader errors and deployments**: a failed fingerprinted URL is retried with the plain URL; a
  module that cannot load is reported once by name and dispatches `rz:module-error`; two modules
  with the same `Name` are reported.
- **Build warning `RZUI1001`** for a component marked `[RzAlpineCodeBehind]` without a module.
- **TypeScript declarations** (`types/rizzyui.d.ts`: the `Rizzy` global, `AlpineCodeBehind<TProps>`,
  `this.$props`): exported by the npm package and copied to `obj/rizzyui/` by the NuGet package.
- **Optional build pipeline** (`<RizzyUICodeBehindBuild>esbuild</RizzyUICodeBehindBuild>`):
  `Component.razor.ts` modules, npm and relative imports bundled per module, minified in Release
  (never property names), source maps in Debug.
- **`@jalexsocial/rizzyui/testing`**: `mountCodeBehind(factory, { props, html })` to test modules in
  Node with a DOM such as happy-dom.
- **`dotnet new rizzyui-codebehind`** item template (`--typescript` for a `.razor.ts` module), and a
  code-behind component in the starter template, which now uses `MapStaticAssets()` and
  `WithStaticAssets()` for fingerprinted URLs.

### Fixed

- **`RzEmbeddedPreview` (and `RzBrowser` previews) under the CSP build.** `x-data` was on the
  `<iframe>`, which the CSP build of Alpine refuses ("Evaluating expressions on an iframe is
  prohibited"), so every page with a preview logged an error. The Alpine component is now on the
  wrapper element, which also gets the component's `id`.
- **`RzProgress` no longer measures the page.** The bar was sized from script and the inside label
  positioned with a `ResizeObserver` and `clientWidth` (flicker, layout work on every resize). The
  indicator now moves with one CSS `translate` binding, and the label is centered with CSS. The
  meaningless `nonce` attribute on a `div` is gone.
- **Code-behind components in the initial page never started.** Rizzy 6 defines `window.Rizzy`
  before RizzyUI loads, so the inline registration script called a function that did not exist yet.
  This broke every code-behind example on the documentation site.
- **`[RzAlpineCodeBehind]` in a `.razor.cs` file** pointed to `Component.razor.razor.js`.

- **`RzQuickReference` lists heading text, not markup.** An `RzHeading` without `QuickReferenceTitle`
  was listed with its tags as literal text (`Sorting API (<code>sort.*</code>)`). The outline now
  shows the text a reader sees (`Sorting API (sort.*)`), with entities decoded once. `RzHeading` no
  longer overwrites its `QuickReferenceTitle` parameter with the derived title.

## [1.0.0-preview.2] - 2026-11-18

Still on **Rizzy 6** (`6.0.0-preview.3`) and **htmx 4**. This preview collects the changes planned
before 1.0: components tested in the browser under the standard and CSP runtimes, the accessibility
fixes those tests found, a smaller download, and the breaking changes that had to land before a
stable release. Coming from 1.0.0-preview.1, see
[Changes in 1.0.0-preview.2](docs/migration/rizzy5-to-rizzy6.md#changes-in-100-preview2) in the
migration guide.

### Breaking

- **`RzCombobox` sends only `value` and `text` to the browser by default.** It used to write every
  public property of each item into the page (`data-item`), including fields the page never shows.
  If your `OptionTemplate` or `ItemTemplate` reads other fields, choose them with the new
  `ItemDataSelector` parameter, for example
  `ItemDataSelector="@(u => new { u.Name, u.Email, u.Photo })"` (property names become camelCase,
  as before). (RZUI-033)
- **`RzSwitch` and `RzInputOTP` no longer set a default `aria-label`.** The default ("Toggle",
  "One-time password") replaced the name a `<label>` or `FieldLabel` gave the control, so screen
  readers announced the generic text instead of the field's name. Label them with `FieldLabel For`
  (or a `<label for>`); a control with no visible label needs `aria-label` passed explicitly.
- **The toast runtime loads on first use.** `Rizzy.toast` is still available immediately, but the
  toast manager and renderer (about 6 KB gzipped) load when a toast is first shown, or when the
  browser is idle on a page with an `RzToastProvider`. Calls made before that are queued and run in
  order; they return a handle with the toast's final id, `dismiss()` and `clear()` return
  `undefined`, and `configure()`/`registerProvider()` return `Rizzy.toast` instead of the manager.
  Await `Rizzy.toast.ready()` if you need the manager or a return value. (RZUI-056)
- **The `CanvasConfetti` asset key is removed** and `RzConfetti.ComponentAssetKeys` defaults to
  empty. canvas-confetti is bundled with the component's script; the key loaded a second copy from
  a CDN. Remove `CanvasConfetti` from any `ComponentAssetKeys` you set. (RZUI-056)
- **The packages no longer ship component sources under `dist/js/lib`** (npm) and
  `_content/RizzyUI/js/lib` (NuGet), about 0.6 MB that nothing loaded. The stylesheets that
  `rizzyui-theme.css` imports and the highlight.js Razor grammar remain. Import from the package
  entry points instead of `dist/js/lib/...`. (RZUI-056)
- **The vendored highlight.js is a smaller build.** `HighlightJsCore` now loads
  `vendor/highlightjs/highlight.min.js` (164 KB, was the 1.75 MB unminified build of every
  language), which has highlight.js's common languages plus PowerShell, Dockerfile, F#, HTTP, nginx
  and properties; Razor still comes from `HighlightJsRazor`. Every other language ships as
  `vendor/highlightjs/languages/<name>.min.js`: register it as an asset and list its key after
  `HighlightJsCore` (see `vendor/highlightjs/README.md`). The unused ESM build, unminified files and
  500 theme stylesheets are gone; the `RizzyUI` package is 2.9 MB (was 6.1 MB) with 246 files (was 1,444). (RZUI-062)

### Added

- `RzCombobox.ItemDataSelector` chooses the item data option and item templates can read (see
  Breaking).
- `Rizzy.toast.ready()` resolves when the toast runtime has loaded (see Breaking).
- `x-indeterminate="expression"` keeps a checkbox's `indeterminate` property in sync with an
  expression. It replaces `x-effect="$el.indeterminate = ..."`, a property assignment that the
  CSP build (`rizzyui-csp.js`) rejects, and works with both runtimes.
- `RzIdScope Prefix="..."` gives the components inside it deterministic ids (`{Prefix}-1`,
  `{Prefix}-2`, ... in render order), so the same markup renders the same ids: for fragments that
  are re-rendered and swapped, morph swaps and snapshot tests. (RZUI-061)
- The runtime logs a console warning when the page already has another Alpine.js instance; RizzyUI
  bundles and starts Alpine itself, and a second copy initializes components twice. (RZUI-058)

### Fixed

- Toasts appear after an htmx swap replaces the region that holds `RzToastProvider`. The runtime
  kept the removed provider and sent later toasts to its detached stacks. (RZUI-027)
- A lazy component bundle or asset that fails to load (for example during a network blip) is
  retried the next time it is needed, instead of failing from a cached error until the page
  reloads. The console error names the bundle and component. (RZUI-031)
- Components that load assets work on plain HTTP. `Rizzy.require` hashed bundle ids with
  `crypto.subtle`, which browsers only provide on HTTPS and localhost. (RZUI-026)
- `RzSlider` no longer loads `rizzyui.js` a second time as a classic script (which failed with a
  console error). Its default `ComponentAssetKeys` is now empty and the `SliderScript` asset key is
  gone. (RZUI-030)
- Apps hosted under a path base (`app.UsePathBase("/app")`) load RizzyUI's own assets and Alpine
  code-behind modules from under that base. Root-relative asset URLs get the request's `PathBase`
  when rendered; absolute URLs are unchanged. (RZUI-038)
- Alpine code-behind modules registered by `RzAlpineComponent` work when the library was built on
  Windows and runs on Linux, and component names with quotes or non-ASCII characters register
  correctly. (RZUI-054)
- `RzInputColor` works with the CSP build (`rizzyui-csp.js`). Its `x-model` bindings compiled to
  property assignments, which the Alpine CSP build rejects, so every change logged an error and the
  swatch never updated. An `x-model` passed to `RzColorSwatch` is now applied one way. (RZUI-032)
- Popover positioning, color swatches and `RzShineBorder` set their styles through the CSSOM
  instead of a `style` attribute, so they work under a Content Security Policy that does not allow
  inline styles.
- Components show English text instead of resource keys (for example an `aria-label` of
  `RzSheet.CloseButtonAriaLabel`) in apps that do not call `AddLocalization()`, including apps made
  from the `dotnet new rizzyui` template. RizzyUI uses its embedded resources when ASP.NET Core
  localization is not configured.
- Localization overrides (`LocalizationResourceType`, `LocalizationResourceLocation`) apply whether
  `AddLocalization()` is called before or after `AddRizzyUI()`. Calling it afterwards used to
  disable RizzyUI's localization. (RZUI-037)
- Calling `AddRizzyUI()` more than once registers RizzyUI's services once (each call's configure
  action still applies), and the Vercel theme is listed once in `AvailableThemes`. (RZUI-036)
- The `RzSpinner` status is announced: `role="status"` and its label are on the wrapper instead of
  an `aria-hidden` SVG. (RZUI-047)
- `RzToggle` renders its initial `aria-pressed` state on the server.
- `AsChild` with an element child no longer throws when the component passes `Id` or `Href`, and
  merges classes with TwMerge like the markup path. On both paths the child's own classes now win
  Tailwind conflicts (for example `<button class="px-6">` keeps `px-6` over a component's `px-2`);
  the markup path used to let the component's classes win. (RZUI-039)
- `RzDialog`, `RzAlertDialog` and `RzCommandDialog` render attributes you pass (for example
  `data-testid` or `aria-describedby`) on their root element; they were dropped. They cannot
  replace the component's own attributes. (RZUI-053)
- `RzCarousel` escapes `<`, `>` and `&` in its configuration script, so a `</script>` in an option
  string cannot end the script element. (RZUI-034)
- `RzMarkdown`, `RzCodeViewer` and `RzHeading` (its quick-reference title) render child content
  that comes from a Razor expression, for example `<RzMarkdown>@model.Text</RzMarkdown>`; it was
  dropped. (RZUI-050)
- `ConfigureClasses` no longer modifies the `Classes` instance you pass, so a shared instance does
  not accumulate changes across components or renders. (RZUI-055)
- Toasts queued with `IRzToastService` during a non-htmx request are logged at Debug level when
  discarded (toasts travel in htmx response headers). (RZUI-052)
- `RzNumberTicker`, `RzProgress` and `RzEmbeddedPreview` release their observers and timers when
  an htmx swap removes them. `RzEmbeddedPreview` also no longer starts a new, never-cleared interval
  on each resize attempt while its iframe is loading. (RZUI-029)
- Tooltips are announced correctly: the tooltip element was labelled by its trigger, so the
  trigger's description repeated the trigger's own text (a "Save" button was described as "Save")
  instead of the tooltip text.
- Popovers and dropdown menus keep a valid `aria-labelledby` when the trigger child has its own
  `id` (common with `AsChild`); it pointed at an element that did not exist. (RZUI-048)
- Opening a dropdown menu with Enter, Space or the arrow keys moves focus to the first (or last)
  item; focus stayed on the trigger.
- The destructive color meets WCAG AA contrast with white text (4.8:1, was 3.8:1) in the Arctic
  theme and the Vercel light theme. It is now `oklch(0.577 0.245 27.325)`.
- `RzNavigationMenu` follows the disclosure navigation pattern: moving focus onto a trigger (for
  example with Tab) no longer opens its panel, and triggers no longer announce a menu
  (`aria-haspopup` removed). Panels open with Enter, Space, click or hover. (RZUI-059)
- `RzMenubar`: ArrowLeft/ArrowRight move between top-level menus (the handler searched the wrong
  element and did nothing); opening a menu with Enter, Space or ArrowDown focuses its first item;
  Escape and choosing an item return focus to the menu's trigger.
- `RzCommand` points `aria-activedescendant` at the rendered option (`role="option"`), not at the
  item's hidden source element.
- Dialogs, alert dialogs and sheets without a title or description no longer reference missing
  elements in `aria-labelledby`/`aria-describedby`, also while closed. (RZUI-048)
- `RzTabs` values with spaces or other characters that are invalid in an HTML id (for example
  `Value="first tab"`) produce valid ids, so `aria-controls`/`aria-labelledby` work. Values made of
  letters, digits, `-` and `_` keep their current ids. (RZUI-049)
- `RzDataTable` row selection works with `rizzyui-csp.js`. `DataTableRowSelectCheckbox` and
  `DataTableSelectAllCheckbox` (and so `DataTableSelectionCell`/`DataTableSelectionHeaderCell`) set
  the indeterminate state with `$el.indeterminate = ...`, which the CSP build rejects on every
  render; they now use `x-indeterminate`. The DataTable documentation's column-visibility example
  had the same expression. Every other documented DataTable expression already worked under the CSP
  build, which is now tested in the browser.
- `AsChild` with a plain-markup child shows caller attribute values as typed: `&`, `<` and `>` are
  encoded along with quotes, so `title="Tom &amp; Jerry"` is no longer shown as "Tom & Jerry". Values
  merged from the child's markup are decoded first, so nothing is encoded twice. (RZUI-015)
- `FieldLabel For` names `RzCombobox` and `RzInputOTP`. Their inputs had ids no label could target;
  they now use the form field's id, like the other inputs. The combobox's hidden native `<select>`
  is hidden from assistive technology once the widget starts, so it no longer shows as a second,
  unnamed combobox.
- Subtle success, warning and information toasts show their title and text in the foreground color
  (the status color stays on the icon). The status-colored text measured 2.9:1 on the tinted
  background, below WCAG AA.

### Changed

- `Element` is honored on every component. 55 components (for example `RzSeparator`,
  `DialogTitle`, `SheetTrigger`, `CardContent`, `RzCheckboxGroup`) replaced it with their own tag;
  they now use it when it is set. Components no longer write their default tag into the `Element`
  parameter: derived components override `DefaultElement` instead. (RZUI-053)
- Components no longer write localized defaults into their parameters (`AriaLabel ??= ...` in 41
  components). The rendered output is unchanged; code that read, for example, `AriaLabel` from a
  component instance after rendering now sees the value that was passed (or `null`). (RZUI-053)
- A dictionary passed directly as `AdditionalAttributes` with keys that differ only by case no
  longer throws ("An item with the same key has already been added") in 29 components; the last
  key wins, as it does for markup attributes. (RZUI-053)
- **Attribute precedence is the same on every component**: `role`, `data-slot` and `type` (buttons)
  can be overridden with attributes; everything else a component computes (`class`, `id`, `x-*`,
  ARIA state, `aria-label`, configuration `data-*`, `href`) wins over attributes, so change those
  through the component's parameters. This fixes `Label`, `RzAspectRatio`, `RzCombobox` and
  `RzCalendarProvider`, where a `class` attribute replaced the component's classes instead of being
  merged, and `RzDropdownMenu` and `RzCalendarProvider`, where attributes could replace `x-data`.
  `RzAvatar`, `RzAlert` and `RzToastProvider` no longer take `aria-label`/`aria-live` from attributes
  (use `AriaLabel`, `RzAlert.LiveRegionMode` and `RegionAriaLabel`). `RzSidebar` renders caller attributes when it is
  collapsible (they were dropped). Wrapping components now set the `data-slot` they declare on the
  component they render (for example the `RzInputColor` swatch is `thumbnail`). (RZUI-053)
- Ids that components derive (dialog and sheet titles and descriptions, dialog body and footer,
  accordion sections, checkbox and radio group legends, command group headings, sidebar group labels,
  the code viewer's code element, calendar and date edit elements, Markdown heading anchors) are now
  `{Id}-<part>` instead of separately generated, and a component given an `Id` no longer generates
  one it does not use. (RZUI-061)
- Every component's root has a `data-slot`; 16 did not (`RzSwitch`, `RzLink`, `RzCarousel` and its
  parts, `RzDateEdit`, `RzSteps`, `RzSearchButton`, `RzDarkModeToggle`, `RzFormSection` and others).
  (RZUI-053)
- The README, Getting Started, the theme guide, the migration guide and the `dotnet new rizzyui`
  template load the minified runtime (`rizzyui.min.js`, `rizzyui-csp.min.js`), about half the bytes
  of `rizzyui.js`. The unminified files remain for debugging. (RZUI-056)
- The eager runtime is 33.0 KB gzipped (standard) and 36.7 KB (CSP), down from 37.0 and 40.6 KB.
- The DataTable documentation states the component's contract (headless and composable; the
  application decides what `Items` exposes), adds grouped columns with custom cells, DTO projection,
  events, htmx swaps and a tested Strict CSP section, and documents the runtime projections and
  `x-flexrender`. The engineering contract is in `docs/engineering/rzdatatable-architecture.md`.

### Removed

- `RizzyUI` no longer depends on `Scrutor`, and it no longer decorates the application's
  `IStringLocalizerFactory`; it registers its own `IStringLocalizer<RizzyLocalization>`.
- `@jalexsocial/rizzyui` no longer depends on `shadcn-prose` (deprecated) or `tailwindcss-inset`.
  Neither was imported by the package's CSS or JavaScript. If your own stylesheet imports one of
  them, add it to your `package.json`.

### Security

- Removed unused build tooling (`repomix`, `webpack`, `babel`, `eslint` 8 and others) and updated
  `vite`, `esbuild` and `postcss`, which clears the npm audit findings, including every critical one,
  in the repository's lockfiles. None of these packages ship to users. The one remaining finding,
  a ReDoS in `picomatch` (GHSA-fc5q-39xc-vjpf), has no patched release; the build passes it only
  patterns from its own configuration.
- The test project uses bUnit 2.15.2, which brings AngleSharp 1.10.1 (fixes GHSA-pgww-w46g-26qg).

## [1.0.0-preview.1] - 2026-11-17

RizzyUI now targets **Rizzy 6** (`6.0.0-preview.3`) and **htmx 4**. See the
[migration guide](docs/migration/rizzy5-to-rizzy6.md).

### Breaking

- **Rizzy 6 and htmx 4 are required.** The `RizzyUI` package depends on `Rizzy` 6.0.0-preview.3,
  which targets htmx 4.0.1 or later. Follow Rizzy's
  [htmx 2 to htmx 4 guide](https://github.com/JalexSocial/Rizzy/blob/main/docs/migration/htmx2-to-htmx4.md)
  for your own markup, then RizzyUI's [migration guide](docs/migration/rizzy5-to-rizzy6.md).
- **htmx is no longer an npm dependency of `@jalexsocial/rizzyui`.** It is an optional peer
  dependency (`htmx.org` `^4.0.1`). The RizzyUI bundle never imported htmx; load it with Rizzy's
  `<RzScripts />` or install `htmx.org` yourself. (RZUI-003)
- **`antiforgerySnippet.js` is deprecated and does nothing.** It relied on htmx 2 events that htmx 4
  does not raise. Rizzy 6 attaches the antiforgery token itself; remove the script tag. The file and
  its package export remain for now and log a warning. (RZUI-007)
- **`RzButton` no longer renders a default `aria-label`.** Buttons were labelled "Action Button" for
  assistive technology whatever their visible text, and an `aria-label` passed as an attribute was
  overwritten. The visible text now names the button. Set `AssistiveLabel` (or `aria-label`) on
  icon-only buttons. (RZUI-013)
- **Dialog triggers use `x-on:click` instead of an inline `onclick`.** `DialogTrigger` and
  `AlertDialogTrigger` still raise the dialog's `EventTriggerName` window event, so code listening
  for it keeps working, but markup tests that looked for the `onclick` attribute must be updated.
  (RZUI-012)

- **`RzMarkdown` no longer renders raw HTML or Markdig generic attributes by default.** HTML in the
  Markdown is escaped and shown as text, and `{onclick=...}` attribute blocks are not parsed, so
  user-supplied Markdown cannot inject scripts or live Alpine/htmx attributes. Set the new
  `AllowUnsafeHtml="true"` parameter for trusted content that needs HTML. A custom `Pipeline` is
  used as-is. In every mode, Markdown links, images and autolinks with a `javascript:`,
  `vbscript:` or `data:` URL (except raster images) are reduced to their text. The default
  pipelines are now built once and shared. (RZUI-017)

### Added

- **`dotnet new rizzyui`.** The new `RizzyUI.Templates` NuGet package (released with RizzyUI, same
  version) creates an ASP.NET Core app with a collapsible sidebar layout, light and dark mode, a
  dashboard, a searchable and paged table, a validated form posted with htmx, 404 and error
  pages, `RzController` pages and minimal API fragment endpoints, and Tailwind CSS v4 built with
  npm. Options: `--framework net10.0|net11.0`, `--theme Arctic|Vercel`. The template pins the
  `RizzyUI` and `@jalexsocial/rizzyui` versions it was released with. CI and the release workflow
  generate, build, publish and run the app (`eng/template-test.sh`).

### Fixed

- Form inputs render the value of the field named by `For` when `Value` is not passed. Before,
  `<RzInputText For="@(() => Model.Email)" />` rendered an empty control unless `Value` was also
  set, so a form re-rendered after a failed post (422) lost what the user entered. This applies to
  every input built on `InputBase` (`RzInputText`, `RzInputTextArea`, `RzInputNumber`,
  `RzInputCheckbox`, `RzSwitch`, `RzNativeSelect`, `RzInputColor`, `RzCombobox`, `SidebarInput`).
  A `Value` you pass, including `null`, still wins. `RzCombobox` keeps using
  `SelectListItem.Selected` when the field is null, an empty string or an empty collection.
- `@jalexsocial/rizzyui` lists `tw-animate-css` as a dependency. `rizzyui-theme.css` imports it,
  so compiling `rizzyui-plugin.css` with Tailwind in an app failed with an unresolved import unless
  the app installed it itself. The package check now fails when the package's CSS imports a
  package it does not depend on.
- `FieldLabel` with `For` points at its input whether it comes before or after it. RizzyUI inputs
  rendered their own id on the control while Rizzy registered a different, generated one for the
  field, so the label's `for` never matched, and a label before its input found no id at all. Text,
  number, text area, native select, switch, checkbox, sidebar and input-group inputs and
  `RzDateEdit` now use the id registered or reserved for the field (an explicit `Id` is kept and
  registered). Requires Rizzy 6.0.0-preview.3 (`GetOrReserveFieldId`). A label for a field no
  RizzyUI input renders (a checkbox or radio group) should use `ForId` or omit `For`.
- The carousel wheel-gestures plugin loads. Its default URL pointed at
  `embla-carousel-wheel-gestures@8.1.7`, a version that does not exist (that package has its own
  version line); it now uses 8.1.0 from `dist/`. Canvas confetti loads the published
  `dist/confetti.browser.js` rather than a file jsDelivr minifies on request. (RZUI-018)
- Dialogs, alert dialogs and sheets close on Escape, trap focus with their focus scope and return
  focus to the trigger. The panels are teleported to `<body>`, and the runtime looked for them
  inside the component, so this behavior never activated. (RZUI-010, RZUI-011)
- htmx attributes inside dialog, sheet, popover and dropdown content now work. That content is
  teleported to `<body>` after htmx has processed the page, so a form with `hx-post` in a dialog
  submitted as a normal page post. (RZUI-009)
- `window.Rizzy` is shared with Rizzy's client instead of being replaced by a copy, and
  `window.Rizzy.validation` is no longer always `undefined`. (RZUI-008)
- Components no longer render raw resource keys (for example
  `aria-label="RzSheet.CloseButtonAriaLabel"`). Missing English strings were added, and partial
  translations (de, es, fr, pt) fall back to English. (RZUI-014)
- Attribute values passed to `AsChild` components with plain markup children are escaped, so a quote
  cannot end the attribute. (RZUI-015)
- The Markdown code-fence language is HTML-encoded in the generated `class` attribute. (RZUI-016)
- Sheets and dropdown menus release their dismissable layer and focus listeners when removed (for
  example by an htmx swap) while open. (RZUI-028)
- The npm package's `main`, `module` and `exports` point at files that exist;
  `@jalexsocial/rizzyui/dist/*` (CSS) can be imported. (RZUI-002)
- The npm package no longer declares a `file:` dependency on the documentation project, which left
  a dangling link in consumers' `node_modules`. (RZUI-001)
- Neither package ships unit tests, and the NuGet package no longer adds RizzyUI's own
  `package.json`, `package-lock.json` and tool configuration files to consuming projects.
  (RZUI-021, RZUI-022)
- `RzDateEdit` passes its `Options` to Flatpickr. They were silently dropped, so format, locale and
  min/max dates had no effect. The picker is destroyed when the field is removed (for example by an
  htmx swap), so calendars and their document listeners no longer pile up, and missing or invalid
  data attributes no longer throw. (RZUI-025)
- `RzDateEdit` renders its value in the configured `DateFormat` (it rendered `Y-0-20` for
  `Y-m-d`), sends dates to the browser so a custom `DateFormat` cannot misread them, includes the
  time in the default date, and no longer writes `DefaultDate` into a shared `Options` instance.
- `RzDateEdit` values are submitted with their form. The input had no `name` attribute; it now has
  the name Blazor's own inputs use (for example `Model.StartDate`), is registered for labels and
  validation messages, and gets validation attributes such as `[Required]`.
- Packing `RizzyUI.Tasks` from a clean checkout produced a package without the task assembly
  (`tasks/<tfm>/` was collected before the build ran). The files are now collected after the build.
- `RizzyUI.Tasks` targets `netstandard2.0` again, as the published 1.3.5 does, so the task also loads
  in .NET Framework MSBuild (Visual Studio). The source had moved to `net10.0` without a version
  bump; the package checker now requires `tasks/netstandard2.0/`.

### Changed

- Default CDN assets are pinned to exact versions and load with Subresource Integrity
  (`integrity` plus `crossorigin="anonymous"`). The previously unpinned defaults are pinned at the
  versions they resolved to: flatpickr 4.6.13, Chart.js 4.6.1, Coloris 0.25.1, rough-notation
  0.5.1 and vanilla-calendar-pro 3.4.0. New `RizzyUIConfig.AssetIntegrity` maps a URL to its hash;
  an overridden `AssetUrls` entry does not inherit the default hash. The client loader accepts
  `{ src, integrity }` entries as well as URL strings. (RZUI-018)
- Documentation app and examples use `<RzHeadOutlet />` and `<RzScripts />` (Rizzy 6) and htmx 4
  syntax (`show:top showTarget:window`). (RZUI-005, RZUI-006)
- CI runs on every pull request and never publishes. Releases are published by a separate,
  tag-triggered workflow that requires approval. The documentation site deploys from its own
  workflow. (RZUI-019)
- Removed the `InstallClientPackages` and `BuildClientAssets` MSBuild targets from
  `RizzyUI.csproj`. They never ran (they hooked a target that only multi-targeted projects have).
  The client bundles stay committed, and CI checks them against a fresh build. (RZUI-020)
- The project version is `1.0.0-preview.1-dev` in both `RizzyUI.csproj` and the npm manifest
  (previously `0.9.2-alpha` and `0.9.2`). (RZUI-042)
- `RizzyUI.Tasks` is released by the same tag as `RizzyUI`, pushed first and only when its version
  is not on nuget.org yet. Its version is set once, in `src/Directory.Build.props`. CI and the docs
  workflow pack it and restore from the local package, and the package checker verifies it.
  (RZUI-042)
