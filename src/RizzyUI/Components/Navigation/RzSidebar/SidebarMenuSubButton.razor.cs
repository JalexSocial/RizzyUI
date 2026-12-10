
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A button or link designed for nested submenus within the sidebar.
/// </summary>
public partial class SidebarMenuSubButton : RzAsChildComponent<SidebarMenuSubButton.Slots>
{
    /// <summary>
    /// The content of the submenu button.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// Marks the button as the currently active submenu item.
    /// </summary>
    [Parameter]
    public bool IsActive { get; set; }

    /// <summary>
    /// The size of the button text. Only Small and Medium are supported. Defaults to Medium.
    /// </summary>
    [Parameter]
    public Size Size { get; set; } = Size.Medium;

    /// <inheritdoc/>
    protected override string DefaultElement => "a";

    /// <inheritdoc/>
    protected override RenderFragment? GetAsChildContent() => ChildContent;

    /// <inheritdoc/>
    protected override Dictionary<string, object?> GetComponentAttributes()
    {
        var attributes = new Dictionary<string, object?>(CopyAdditionalAttributes(), StringComparer.OrdinalIgnoreCase)
        {
            ["id"] = Id,
            ["class"] = SlotClasses.GetBase(),
            ["data-sidebar"] = "menu-sub-button",["data-size"] = Size == Size.Small ? "sm" : "md",
            ["data-active"] = IsActive ? "true" : "false",
            ["data-slot"] = "sidebar-menu-sub-button"
        };
        return attributes;
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzAsChildComponent<Slots>, Slots> GetDescriptor() => Theme.SidebarMenuSubButton;

    /// <summary>
    /// Defines the slots available for styling the SidebarMenuSubButton component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets the base CSS classes applied to the component's root element.
        /// </summary>
        [Slot("sidebar-menu-sub-button")]
        public string? Base { get; set; }
    }
}