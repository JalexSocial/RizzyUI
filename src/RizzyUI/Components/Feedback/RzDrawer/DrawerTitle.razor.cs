using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The title of a drawer, which names its panel.
/// </summary>
public partial class DrawerTitle : RzComponent<DrawerTitle.Slots>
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
    protected override string DefaultElement => "h2";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.DrawerTitle;

    /// <summary>
    /// Defines the slots available for styling in the DrawerTitle component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The element.
        /// </summary>
        [Slot("drawer-title")]
        public string? Base { get; set; }
    }
}
