using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A menu item in a <see cref="DropdownMenuRadioGroup"/>, shown with a dot when it is the group's checked item.
/// </summary>
public partial class DropdownMenuRadioItem : RzComponent<DropdownMenuRadioItem.Slots>
{
    [CascadingParameter]
    private DropdownMenuRadioGroup? Group { get; set; }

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
            throw new InvalidOperationException($"{nameof(DropdownMenuRadioItem)} must be used within a {nameof(DropdownMenuRadioGroup)}.");
    }

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.DropdownMenuRadioItem;

    /// <summary>
    /// Defines the slots available for styling in the DropdownMenuRadioItem component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the item element.
        /// </summary>
        [Slot("dropdown-menu-radio-item")]
        public string? Base { get; set; }

        /// <summary>
        /// The box that holds the dot.
        /// </summary>
        [Slot("dropdown-menu-item-indicator")]
        public string? Indicator { get; set; }

        /// <summary>
        /// The dot icon.
        /// </summary>
        [Slot("dropdown-menu-item-indicator-icon")]
        public string? Icon { get; set; }
    }
}
