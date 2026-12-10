
using Microsoft.AspNetCore.Components;
using RizzyUI.Extensions;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The primary interactive button inside a SidebarMenuItem.
/// </summary>
public partial class SidebarMenuButton : RzAsChildComponent<SidebarMenuButton.Slots>
{
    /// <summary>
    /// The content of the button.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// Marks the button as the currently active navigation item.
    /// </summary>
    [Parameter]
    public bool IsActive { get; set; }

    /// <summary>
    /// The visual variant of the button. Defaults to Default.
    /// </summary>
    [Parameter]
    public SidebarMenuButtonVariant Variant { get; set; } = SidebarMenuButtonVariant.Default;

    /// <summary>
    /// The size of the button. Defaults to Medium.
    /// </summary>
    [Parameter]
    public Size Size { get; set; } = Size.Medium;

    /// <summary>
    /// An optional tooltip string to display when collapsed. Note: Automatic Tooltip wrapping is currently partially implemented for non-AsChild usage.
    /// </summary>
    [Parameter]
    public string? Tooltip { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override RenderFragment? GetAsChildContent() => ChildContent;

    /// <inheritdoc/>
    protected override Dictionary<string, object?> GetComponentAttributes()
    {
        var attributes = new Dictionary<string, object?>(CopyAdditionalAttributes(), StringComparer.OrdinalIgnoreCase)
        {
            ["id"] = Id,
            ["class"] = SlotClasses.GetBase(),
            ["data-sidebar"] = "menu-button",
            ["data-size"] = Size == Size.Small ? "sm" : Size == Size.Large ? "lg" : "default",
            ["data-active"] = IsActive ? "true" : "false",
            ["data-slot"] = "sidebar-menu-button"
        };

        if (IsActive && !attributes.ContainsKey("aria-current"))
        {
            attributes["aria-current"] = "page";
        }

        return attributes;
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzAsChildComponent<Slots>, Slots> GetDescriptor() => Theme.SidebarMenuButton;

    /// <summary>
    /// Defines the slots available for styling the SidebarMenuButton component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets the base CSS classes applied to the component's root element.
        /// </summary>
        [Slot("sidebar-menu-button")]
        public string? Base { get; set; }
    }
}