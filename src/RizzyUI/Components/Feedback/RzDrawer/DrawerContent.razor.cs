using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The panel of an <see cref="RzDrawer"/>, with the overlay behind it. It is moved to the end of
/// <c>&lt;body&gt;</c>. A bottom drawer shows a handle above its content.
/// </summary>
public partial class DrawerContent : RzComponent<DrawerContent.Slots>
{
    /// <summary>
    /// Gets the parent <see cref="RzDrawer"/>.
    /// </summary>
    [CascadingParameter]
    protected RzDrawer ParentDrawer { get; set; } = default!;

    /// <summary>
    /// Gets or sets the panel's content, usually a <see cref="DrawerHeader"/> and a <see cref="DrawerFooter"/>.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the panel's accessible name, when it has no <see cref="DrawerTitle"/>.
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    /// <summary>
    /// Gets or sets the id of the element that names the panel. Defaults to the <see cref="DrawerTitle"/>'s.
    /// </summary>
    [Parameter]
    public string? AriaLabelledBy { get; set; }

    /// <summary>
    /// Gets or sets the id of the element that describes the panel. Defaults to the
    /// <see cref="DrawerDescription"/>'s.
    /// </summary>
    [Parameter]
    public string? AriaDescribedBy { get; set; }

    /// <summary>
    /// Gets the id of the element that names the panel.
    /// </summary>
    protected string EffectiveAriaLabelledBy => AriaLabelledBy ?? ParentDrawer.AriaLabelId;

    /// <summary>
    /// Gets the id of the element that describes the panel.
    /// </summary>
    protected string EffectiveAriaDescribedBy => AriaDescribedBy ?? ParentDrawer.AriaDescriptionId;

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentDrawer == null)
        {
            throw new InvalidOperationException($"{nameof(DrawerContent)} must be used within an {nameof(RzDrawer)}.");
        }
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.DrawerContent;

    /// <summary>
    /// Defines the slots available for styling in the DrawerContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The panel.
        /// </summary>
        [Slot("drawer-content")]
        public string? Base { get; set; }

        /// <summary>
        /// The overlay behind the panel.
        /// </summary>
        [Slot("drawer-overlay")]
        public string? Overlay { get; set; }

        /// <summary>
        /// The handle at the top of a bottom drawer.
        /// </summary>
        [Slot("drawer-handle")]
        public string? Handle { get; set; }
    }
}
