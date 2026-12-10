
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;
using System;

namespace RizzyUI;

/// <summary>
/// A loading skeleton placeholder for a sidebar menu item.
/// </summary>
public partial class SidebarMenuSkeleton : RzComponent<SidebarMenuSkeleton.Slots>
{
    private string _width = "100%";

    /// <summary>
    /// If true, renders a placeholder block for an icon.
    /// </summary>
    [Parameter]
    public bool ShowIcon { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "div";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        _width = $"{Random.Shared.Next(50, 90)}%";
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SidebarMenuSkeleton;

    /// <summary>
    /// Defines the slots available for styling the SidebarMenuSkeleton component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets the base CSS classes applied to the component's root element.
        /// </summary>
        [Slot("sidebar-menu-skeleton")]
        public string? Base { get; set; }

        /// <summary>
        /// Gets or sets the classes for the icon placeholder.
        /// </summary>
        [Slot("sidebar-menu-skeleton-icon")]
        public string? Icon { get; set; }

        /// <summary>
        /// Gets or sets the classes for the text placeholder.
        /// </summary>
        [Slot("sidebar-menu-skeleton-text")]
        public string? Text { get; set; }
    }
}