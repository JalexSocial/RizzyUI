using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The header of a <see cref="DrawerContent"/>, usually a <see cref="DrawerTitle"/> and a <see cref="DrawerDescription"/>.
/// </summary>
public partial class DrawerHeader : RzComponent<DrawerHeader.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.DrawerHeader;

    /// <summary>
    /// Defines the slots available for styling in the DrawerHeader component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The element.
        /// </summary>
        [Slot("drawer-header")]
        public string? Base { get; set; }
    }
}
