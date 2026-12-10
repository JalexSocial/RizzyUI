using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A menu item that toggles a checked state, shown with a check mark. Choosing it flips
/// <c>aria-checked</c>, raises <c>rz:context-menu:checked-change</c> and then <c>rz:context-menu:select</c>.
/// </summary>
public partial class ContextMenuCheckboxItem : RzComponent<ContextMenuCheckboxItem.Slots>
{
    /// <summary>
    /// Gets or sets the item's content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets whether the item starts checked.
    /// </summary>
    [Parameter]
    public bool Checked { get; set; }

    /// <summary>
    /// Gets or sets the value reported in the item's events.
    /// </summary>
    [Parameter]
    public string? Value { get; set; }

    /// <summary>
    /// Gets or sets the text that typeahead matches. Defaults to the item's text content.
    /// </summary>
    [Parameter]
    public string? TextValue { get; set; }

    /// <summary>
    /// Gets or sets whether the item is disabled.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ContextMenuCheckboxItem;

    /// <summary>
    /// Defines the slots available for styling in the ContextMenuCheckboxItem component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the item element.
        /// </summary>
        [Slot("context-menu-checkbox-item")]
        public string? Base { get; set; }

        /// <summary>
        /// The box that holds the check mark.
        /// </summary>
        [Slot("context-menu-item-indicator")]
        public string? Indicator { get; set; }

        /// <summary>
        /// The check mark icon.
        /// </summary>
        [Slot("context-menu-item-indicator-icon")]
        public string? Icon { get; set; }
    }
}
