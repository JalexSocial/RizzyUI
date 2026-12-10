
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A visual divider within the sidebar.
/// </summary>
public partial class SidebarSeparator : RzComponent<SidebarSeparator.Slots>
{
    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SidebarSeparator;

    /// <summary>
    /// Defines the slots available for styling the SidebarSeparator component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets the base CSS classes applied to the component's root element.
        /// </summary>
        [Slot("sidebar-separator")]
        public string? Base { get; set; }
    }
}