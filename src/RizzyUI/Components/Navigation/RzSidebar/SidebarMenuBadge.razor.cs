
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A badge displayed at the trailing end of a SidebarMenuButton.
/// </summary>
public partial class SidebarMenuBadge : RzComponent<SidebarMenuBadge.Slots>
{
    /// <summary>
    /// The content of the badge.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "div";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SidebarMenuBadge;

    /// <summary>
    /// Defines the slots available for styling the SidebarMenuBadge component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets the base CSS classes applied to the component's root element.
        /// </summary>
        [Slot("sidebar-menu-badge")]
        public string? Base { get; set; }
    }
}