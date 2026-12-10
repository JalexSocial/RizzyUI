using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Visual indicator displayed for a checked <see cref="RadioGroupItem{TValue}"/>.
/// </summary>
public partial class RadioGroupItemIndicator : RzComponent<RadioGroupItemIndicator.Slots>
{
    [CascadingParameter] private IRadioGroupItem? ParentItem { get; set; }
    [CascadingParameter(Name = "ShowIndicators")] private bool ShowIndicators { get; set; } = true;

    /// <summary>
    /// Gets or sets the custom content to be rendered inside the indicator when the item is checked.
    /// If not provided, a default dot will be rendered.
    /// </summary>
    [Parameter] public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc />
    protected override void OnInitialized()
    {
        base.OnInitialized();
        ParentItem?.RegisterIndicator();
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RadioGroupItemIndicator;

    /// <summary>
    /// Slot definitions for the radio indicator component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets classes for the indicator wrapper.
        /// </summary>
        [Slot("indicator-wrapper")]
        public string? Base { get; set; }

        /// <summary>
        /// Gets or sets classes for the default indicator dot.
        /// </summary>
        [Slot("indicator")]
        public string? Dot { get; set; }

        /// <summary>
        /// Gets or sets classes for custom indicator content wrapper.
        /// </summary>
        [Slot("custom-indicator")]
        public string? CustomContentWrapper { get; set; }
    }
}