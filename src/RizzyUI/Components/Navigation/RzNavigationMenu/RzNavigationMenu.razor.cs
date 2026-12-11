
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A collection of links for navigating a website. This is a root-level component.
/// </summary>
/// <remarks>
/// As a root-level component, its name is prefixed with 'Rz'.
/// </remarks>
public partial class RzNavigationMenu : RzComponent<RzNavigationMenu.Slots>
{
    internal readonly List<NavigationMenuItem> Items = new();

    /// <summary>
    /// Gets or sets the content of the navigation menu, typically a <see cref="NavigationMenuList"/>.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// The orientation of the menu.
    /// </summary>
    [Parameter]
    public Orientation Orientation { get; set; } = Orientation.Horizontal;

    /// <summary>
    /// The accessible name for the navigation menu.
    /// If not set, a default localized label will be applied.
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    /// <summary>
    /// Whether panels open in one shared viewport below the menu, as in shadcn/ui's default navigation menu.
    /// The viewport resizes to fit each panel, and moving between items slides the panels inside it.
    /// When <c>false</c> (the default), each panel opens below its own trigger.
    /// </summary>
    [Parameter]
    public bool Viewport { get; set; }

    /// <summary>
    /// Whether to show a small arrow under the trigger of the open panel, pointing at the panel.
    /// It is decorative and hidden from assistive technology.
    /// </summary>
    [Parameter]
    public bool Indicator { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "nav";

    /// <summary>The <see cref="AriaLabel"/> parameter, or its localized default.</summary>
    protected string EffectiveAriaLabel => AriaLabel ?? Localizer["RzNavigationMenu.DefaultAriaLabel"];

    /// <summary>The id of the shared viewport, rendered when <see cref="Viewport"/> is <c>true</c>.</summary>
    protected string ViewportId => $"{Id}-viewport";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzNavigationMenu;

    internal void AddItem(NavigationMenuItem item)
    {
        if (!Items.Contains(item))
        {
            Items.Add(item);
        }
    }

    /// <summary>
    /// Defines the slots available for styling in the RzNavigationMenu component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        public string? Base { get; set; }

        /// <summary>
        /// The element that places the viewport below the menu.
        /// </summary>
        [Slot("navigation-menu-viewport-wrapper")]
        public string? ViewportWrapper { get; set; }

        /// <summary>
        /// The shared viewport the open panel shows in, when <see cref="RzNavigationMenu.Viewport"/> is <c>true</c>.
        /// </summary>
        [Slot("navigation-menu-viewport")]
        public string? Viewport { get; set; }

        /// <summary>
        /// The strip under the open panel's trigger that holds the arrow, when <see cref="RzNavigationMenu.Indicator"/> is <c>true</c>.
        /// </summary>
        [Slot("navigation-menu-indicator")]
        public string? Indicator { get; set; }

        /// <summary>
        /// The arrow inside the indicator.
        /// </summary>
        [Slot("navigation-menu-indicator-arrow")]
        public string? IndicatorArrow { get; set; }
    }
}