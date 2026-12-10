using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Represents a checkable command item inside menubar content.
/// </summary>
public partial class MenubarCheckboxItem : RzComponent<MenubarCheckboxItem.Slots>
{
    /// <summary>
    /// Gets or sets the visible item content.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// Gets or sets optional shortcut content.
    /// </summary>
    [Parameter]
    public RenderFragment? ShortcutContent { get; set; }

    /// <summary>
    /// Gets or sets whether the item is checked by default.
    /// </summary>
    [Parameter]
    public bool Checked { get; set; }

    /// <summary>
    /// Gets or sets the value reported in the <c>rz:menubar:checked-change</c> event's <c>value</c>
    /// (the item's text when not set).
    /// </summary>
    [Parameter]
    public string? Value { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (EffectiveElement.Equals("button", StringComparison.OrdinalIgnoreCase) && (AdditionalAttributes is null || !AdditionalAttributes.ContainsKey("type")))
        {
            AdditionalAttributes ??= new Dictionary<string, object>();
            AdditionalAttributes["type"] = "button";
        }
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.MenubarCheckboxItem;

    /// <summary>
    /// Defines slots for <see cref="MenubarCheckboxItem"/>.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Base slot.
        /// </summary>
        [Slot("menubar-checkbox-item")]
        public string? Base { get; set; }

        /// <summary>
        /// Slot for the check indicator.
        /// </summary>
        [Slot("item-indicator")]
        public string? Indicator { get; set; }
    }
}
