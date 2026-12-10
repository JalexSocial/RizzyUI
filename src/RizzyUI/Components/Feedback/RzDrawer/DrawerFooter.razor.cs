using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The footer of a <see cref="DrawerContent"/>, usually its actions and a <see cref="DrawerClose"/>.
/// </summary>
public partial class DrawerFooter : RzComponent<DrawerFooter.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.DrawerFooter;

    /// <summary>
    /// Defines the slots available for styling in the DrawerFooter component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The element.
        /// </summary>
        [Slot("drawer-footer")]
        public string? Base { get; set; }
    }
}
