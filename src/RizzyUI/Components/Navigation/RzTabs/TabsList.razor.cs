
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A container for the trigger buttons of an <see cref="RzTabs"/> component.
/// </summary>
public partial class TabsList : RzComponent<TabsList.Slots>
{
    /// <summary>
    /// The content of the list, which should be a series of <see cref="TabsTrigger"/> components.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// The accessible name for the tab list. Defaults to a localized "Tabs".
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    [CascadingParameter]
    private RzTabs? ParentTabs { get; set; }

    /// <summary>
    /// The orientation of the tab list, which decides the arrow keys that move between tabs. Leave it unset to
    /// follow <see cref="RzTabs.Orientation"/>; set the orientation on <see cref="RzTabs"/>, which also lays the
    /// list out beside or above the panels.
    /// </summary>
    [Parameter]
    public Orientation? Orientation { get; set; }

    /// <summary>
    /// The list's look: <see cref="TabsListVariant.Default"/> draws the tabs as segments on a muted background,
    /// <see cref="TabsListVariant.Line"/> underlines the active tab. Rendered as <c>data-variant</c>.
    /// </summary>
    [Parameter]
    public TabsListVariant Variant { get; set; } = TabsListVariant.Default;

    /// <summary>The list's orientation: its own, or the tabs' orientation.</summary>
    public Orientation EffectiveOrientation => Orientation ?? ParentTabs?.Orientation ?? RizzyUI.Orientation.Horizontal;

    /// <summary>The variant name rendered as <c>data-variant</c>: <c>default</c> or <c>line</c>.</summary>
    public string DataVariant => Variant == TabsListVariant.Line ? "line" : "default";

    /// <inheritdoc/>
    protected override string DefaultElement => "div";

    /// <summary>The <see cref="AriaLabel"/> parameter, or its localized default.</summary>
    protected string EffectiveAriaLabel => AriaLabel ?? Localizer["RzTabs.DefaultAriaLabel"];

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.TabsList;

    /// <summary>
    /// Defines the slots available for styling in the TabsList component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        [Slot("tabs-list")]
        public string? Base { get; set; }
    }
}