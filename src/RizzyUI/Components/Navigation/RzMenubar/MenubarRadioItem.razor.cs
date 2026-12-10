using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Represents a selectable radio item within <see cref="MenubarRadioGroup"/>.
/// </summary>
public partial class MenubarRadioItem : RzComponent<MenubarRadioItem.Slots>
{
    /// <summary>
    /// Gets the parent radio group.
    /// </summary>
    [CascadingParameter]
    protected MenubarRadioGroup? ParentRadioGroup { get; set; }

    /// <summary>
    /// Gets or sets the item content.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// Gets or sets the item value.
    /// </summary>
    [Parameter, EditorRequired]
    public string Value { get; set; } = default!;

    /// <summary>
    /// Gets or sets whether this item is checked by default.
    /// </summary>
    [Parameter]
    public bool Checked { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentRadioGroup is null)
            throw new InvalidOperationException($"{nameof(MenubarRadioItem)} must be used within {nameof(MenubarRadioGroup)}.");
        if (EffectiveElement.Equals("button", StringComparison.OrdinalIgnoreCase) && (AdditionalAttributes is null || !AdditionalAttributes.ContainsKey("type")))
        {
            AdditionalAttributes ??= new Dictionary<string, object>();
            AdditionalAttributes["type"] = "button";
        }
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.MenubarRadioItem;

    /// <summary>
    /// Defines slots for <see cref="MenubarRadioItem"/>.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Base slot.
        /// </summary>
        [Slot("menubar-radio-item")]
        public string? Base { get; set; }

        /// <summary>
        /// Indicator slot.
        /// </summary>
        [Slot("item-indicator")]
        public string? Indicator { get; set; }
    }
}
