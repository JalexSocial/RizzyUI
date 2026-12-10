using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The visual style of a <see cref="ContextMenuItem"/>.
/// </summary>
public enum ContextMenuItemVariant
{
    /// <summary>A regular item.</summary>
    Default,

    /// <summary>An item for a destructive action, drawn in the destructive color.</summary>
    Destructive
}

/// <summary>
/// An item in a <see cref="ContextMenuContent"/> or <see cref="ContextMenuSubContent"/>. Choosing it raises
/// <c>rz:context-menu:select</c> on the menu root and closes the menu, unless a listener cancels the event.
/// Render it as a link with <c>Element="a"</c> and an <c>href</c>.
/// </summary>
public partial class ContextMenuItem : RzComponent<ContextMenuItem.Slots>
{
    /// <summary>
    /// Gets or sets the item's content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the value reported in the <c>rz:context-menu:select</c> event. Defaults to the item's text.
    /// </summary>
    [Parameter]
    public string? Value { get; set; }

    /// <summary>
    /// Gets or sets the text that typeahead matches. Defaults to the item's text content.
    /// </summary>
    [Parameter]
    public string? TextValue { get; set; }

    /// <summary>
    /// Gets or sets whether the item is disabled. A disabled item is skipped by the keyboard and ignores clicks.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    /// <summary>
    /// Gets or sets whether the item is indented to line up with checkbox and radio items.
    /// </summary>
    [Parameter]
    public bool Inset { get; set; }

    /// <summary>
    /// Gets or sets the item's visual style. Defaults to <see cref="ContextMenuItemVariant.Default"/>.
    /// </summary>
    [Parameter]
    public ContextMenuItemVariant Variant { get; set; } = ContextMenuItemVariant.Default;

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ContextMenuItem;

    /// <summary>
    /// Defines the slots available for styling in the ContextMenuItem component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the item element.
        /// </summary>
        [Slot("context-menu-item")]
        public string? Base { get; set; }
    }
}
