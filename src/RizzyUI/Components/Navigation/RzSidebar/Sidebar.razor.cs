
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A collapsible sidebar component that renders an off-canvas sheet on mobile and a structured layout on desktop.
/// </summary>
public partial class Sidebar : RzComponent<Sidebar.Slots>
{
    /// <summary>
    /// Gets the parent provider context.
    /// </summary>
    [CascadingParameter]
    protected RzSidebarProvider? ParentProvider { get; set; }

    /// <summary>
    /// The content of the sidebar.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// The side of the screen where the sidebar appears. Defaults to Left.
    /// </summary>
    [Parameter]
    public SidebarSide Side { get; set; } = SidebarSide.Left;

    /// <summary>
    /// The visual variant of the sidebar. Defaults to Sidebar.
    /// </summary>
    [Parameter]
    public SidebarVariant Variant { get; set; } = SidebarVariant.Sidebar;

    /// <summary>
    /// Accessible label for the sidebar.
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "div";

    /// <summary>The <see cref="AriaLabel"/> parameter, or its localized default.</summary>
    protected string EffectiveAriaLabel => AriaLabel ?? Localizer["RzSidebar.DefaultAriaLabel"];

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentProvider == null)
        {
            throw new InvalidOperationException($"{nameof(Sidebar)} must be used within an {nameof(RzSidebarProvider)}.");
        }
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.Sidebar;

    /// <summary>
    /// Defines the slots available for styling the Sidebar component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets the base CSS classes applied to the component's root element.
        /// </summary>
        [Slot("sidebar")]
        public string? Base { get; set; }

        /// <summary>
        /// Gets or sets the classes for the spacing gap proxy element on desktop.
        /// </summary>
        [Slot("sidebar-gap")]
        public string? Gap { get; set; }

        /// <summary>
        /// Gets or sets the classes for the desktop bounding container.
        /// </summary>
        [Slot("sidebar-container")]
        public string? DesktopContainer { get; set; }

        /// <summary>
        /// Gets or sets the classes for the inner panel of the desktop sidebar.
        /// </summary>
        [Slot("sidebar-inner")]
        public string? DesktopInner { get; set; }
    }
}