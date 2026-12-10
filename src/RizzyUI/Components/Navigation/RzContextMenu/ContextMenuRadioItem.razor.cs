using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A menu item in a <see cref="ContextMenuRadioGroup"/>, shown with a dot when it is the group's checked item.
/// </summary>
public partial class ContextMenuRadioItem : RzComponent<ContextMenuRadioItem.Slots>
{
    [CascadingParameter]
    private ContextMenuRadioGroup? Group { get; set; }

    /// <summary>
    /// Gets or sets the item's content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the item's value. Required.
    /// </summary>
    [Parameter, EditorRequired]
    public string Value { get; set; } = default!;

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

    private bool IsChecked => Group?.Value is { } value && string.Equals(value, Value, StringComparison.Ordinal);

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Group is null)
            throw new InvalidOperationException($"{nameof(ContextMenuRadioItem)} must be used within a {nameof(ContextMenuRadioGroup)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ContextMenuRadioItem;

    /// <summary>
    /// Defines the slots available for styling in the ContextMenuRadioItem component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the item element.
        /// </summary>
        [Slot("context-menu-radio-item")]
        public string? Base { get; set; }

        /// <summary>
        /// The box that holds the dot.
        /// </summary>
        [Slot("context-menu-item-indicator")]
        public string? Indicator { get; set; }

        /// <summary>
        /// The dot icon.
        /// </summary>
        [Slot("context-menu-item-indicator-icon")]
        public string? Icon { get; set; }
    }
}
