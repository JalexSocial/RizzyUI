
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A container that groups related buttons together with consistent styling.
/// Supports horizontal and vertical orientations and manages border/radius merging for children.
/// </summary>
public partial class RzButtonGroup : RzComponent<RzButtonGroup.Slots>
{
    /// <summary>
    /// Gets or sets the content of the button group.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the orientation of the button group. Defaults to Horizontal.
    /// </summary>
    [Parameter]
    public Orientation Orientation { get; set; } = Orientation.Horizontal;

    /// <summary>
    /// Gets or sets the theme variant to be cascaded to child buttons.
    /// If set, child buttons with no explicit Variant will use this value.
    /// </summary>
    [Parameter]
    public ThemeVariant? GroupVariant { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "div";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzButtonGroup;

    /// <summary>
    /// Defines the slots available for styling in the RzButtonGroup component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the button group container.
        /// </summary>
        [Slot("button-group")]
        public string? Base { get; set; }
    }
}