
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A wrapper for the main content area that automatically adjusts its margin based on the sidebar's state.
/// </summary>
public partial class SidebarInset : RzComponent<SidebarInset.Slots>
{
    /// <summary>
    /// The content of the inset area, typically the main application view.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "main";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SidebarInset;

    /// <summary>
    /// Defines the slots available for styling the SidebarInset component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets the base CSS classes applied to the component's root element.
        /// </summary>
        [Slot("sidebar-inset")]
        public string? Base { get; set; }
    }
}