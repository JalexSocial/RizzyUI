using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// An option in a <see cref="SelectContent"/> (<c>role="option"</c>). The selected item shows a check.
/// </summary>
public partial class SelectItem : RzComponent<SelectItem.Slots>
{
    /// <summary>
    /// Gets the parent <see cref="RzSelect"/>.
    /// </summary>
    [CascadingParameter]
    protected RzSelect ParentSelect { get; set; } = default!;

    /// <summary>
    /// Gets or sets the value the select takes when this item is chosen. Required.
    /// </summary>
    [Parameter, EditorRequired]
    public string Value { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the item's text when its content is not plain text: the trigger shows it once the item is chosen,
    /// and typing to find an item matches it. Defaults to the content's text.
    /// </summary>
    [Parameter]
    public string? TextValue { get; set; }

    /// <summary>
    /// Gets or sets whether the item can't be chosen. Keyboard navigation skips it.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    /// <summary>
    /// Gets or sets the item's content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets whether this item holds the select's value.
    /// </summary>
    protected bool IsSelected => ParentSelect.HasValue && string.Equals(ParentSelect.Value, Value, StringComparison.Ordinal);

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentSelect == null)
        {
            throw new InvalidOperationException($"{nameof(SelectItem)} must be used within an {nameof(RzSelect)}.");
        }
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SelectItem;

    /// <summary>
    /// Defines the slots available for styling in the SelectItem component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The option element.
        /// </summary>
        [Slot("select-item")]
        public string? Base { get; set; }

        /// <summary>
        /// The box holding the check, shown on the selected item.
        /// </summary>
        [Slot("select-item-indicator")]
        public string? Indicator { get; set; }

        /// <summary>
        /// The check icon.
        /// </summary>
        [Slot("select-item-indicator-icon")]
        public string? IndicatorIcon { get; set; }

        /// <summary>
        /// The item's text.
        /// </summary>
        [Slot("select-item-text")]
        public string? Text { get; set; }
    }
}
