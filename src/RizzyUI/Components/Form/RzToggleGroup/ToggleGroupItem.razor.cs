using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// One toggle button inside an <see cref="RzToggleGroup"/>. It takes its variant, size and spacing
/// from the group and reports <see cref="Value"/> when pressed.
/// </summary>
public partial class ToggleGroupItem : RzComponent<ToggleGroupItem.Slots>
{
    [CascadingParameter]
    private RzToggleGroup? Group { get; set; }

    /// <summary>
    /// Gets or sets the value this item stands for. Required and unique within the group.
    /// </summary>
    [Parameter, EditorRequired]
    public string Value { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets whether this item is disabled.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    /// <summary>
    /// Gets or sets the accessible name, needed when the item shows only an icon.
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    /// <summary>
    /// Gets or sets the item's content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>The group's variant.</summary>
    internal ToggleVariant EffectiveVariant => Group?.Variant ?? ToggleVariant.Default;

    /// <summary>The group's size.</summary>
    internal ToggleSize EffectiveSize => Group?.Size ?? ToggleSize.Default;

    /// <summary>Whether the item renders pressed.</summary>
    protected bool Pressed => Group?.IsInitiallyPressed(Value) == true;

    /// <summary>Whether the item renders disabled.</summary>
    protected bool IsDisabled => Disabled || Group?.Disabled == true;

    /// <summary>Whether the group allows one pressed item (the item is then a radio).</summary>
    protected bool IsSingle => Group?.Type != ToggleGroupType.Multiple;

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc />
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Group is null)
            throw new InvalidOperationException($"{nameof(ToggleGroupItem)} must be used within an {nameof(RzToggleGroup)} component.");
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ToggleGroupItem;

    /// <summary>
    /// Defines the slots available for styling in the ToggleGroupItem component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the item button.
        /// </summary>
        [Slot("toggle-group-item")]
        public string? Base { get; set; }
    }
}
