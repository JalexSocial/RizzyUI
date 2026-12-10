
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A list container for nested submenu items.
/// </summary>
public partial class SidebarMenuSub : RzComponent<SidebarMenuSub.Slots>
{
    /// <summary>
    /// The submenu items.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "ul";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SidebarMenuSub;

    /// <summary>
    /// Defines the slots available for styling the SidebarMenuSub component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets the base CSS classes applied to the component's root element.
        /// </summary>
        [Slot("sidebar-menu-sub")]
        public string? Base { get; set; }
    }
}