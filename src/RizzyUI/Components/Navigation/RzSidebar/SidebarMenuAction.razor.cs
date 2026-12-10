
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A secondary action button inside a SidebarMenuItem (e.g., a dropdown trigger).
/// </summary>
public partial class SidebarMenuAction : RzAsChildComponent<SidebarMenuAction.Slots>
{
    /// <summary>
    /// The content of the action, usually an icon.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// If true, the action is only visible when its parent menu item is hovered.
    /// </summary>
    [Parameter]
    public bool ShowOnHover { get; set; }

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
            ["data-sidebar"] = "menu-action",
            ["data-slot"] = "sidebar-menu-action"
        };
        return attributes;
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzAsChildComponent<Slots>, Slots> GetDescriptor() => Theme.SidebarMenuAction;

    /// <summary>
    /// Defines the slots available for styling the SidebarMenuAction component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets the base CSS classes applied to the component's root element.
        /// </summary>
        [Slot("sidebar-menu-action")]
        public string? Base { get; set; }
    }
}