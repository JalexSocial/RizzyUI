using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The description of a drawer, which describes its panel.
/// </summary>
public partial class DrawerDescription : RzComponent<DrawerDescription.Slots>
{
    /// <summary>
    /// Gets the parent <see cref="RzDrawer"/>, if any.
    /// </summary>
    [CascadingParameter]
    protected RzDrawer? ParentDrawer { get; set; }

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "p";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.DrawerDescription;

    /// <summary>
    /// Defines the slots available for styling in the DrawerDescription component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The element.
        /// </summary>
        [Slot("drawer-description")]
        public string? Base { get; set; }
    }
}
