
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The container for the actual items (like SidebarMenu) within a SidebarGroup.
/// </summary>
public partial class SidebarGroupContent : RzComponent<SidebarGroupContent.Slots>
{
    /// <summary>
    /// The content to display inside the group.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "div";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SidebarGroupContent;

    /// <summary>
    /// Defines the slots available for styling the SidebarGroupContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets the base CSS classes applied to the component's root element.
        /// </summary>
        [Slot("sidebar-group-content")]
        public string? Base { get; set; }
    }
}