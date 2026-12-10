
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A menu container (typically a list) within the sidebar.
/// </summary>
public partial class SidebarMenu : RzComponent<SidebarMenu.Slots>
{
    /// <summary>
    /// The menu items.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "ul";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SidebarMenu;

    /// <summary>
    /// Defines the slots available for styling the SidebarMenu component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets the base CSS classes applied to the component's root element.
        /// </summary>
        [Slot("sidebar-menu")]
        public string? Base { get; set; }
    }
}