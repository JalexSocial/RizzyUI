using Blazicons;
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Represents the trigger item that opens a submenu.
/// </summary>
public partial class MenubarSubTrigger : RzComponent<MenubarSubTrigger.Slots>
{
    /// <summary>
    /// Gets or sets trigger content.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// Gets or sets an optional icon.
    /// </summary>
    [Parameter]
    public SvgIcon? Icon { get; set; }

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
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.MenubarSubTrigger;

    /// <summary>
    /// Defines slots.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Base slot.
        /// </summary>
        [Slot("menubar-sub-trigger")]
        public string? Base { get; set; }

        /// <summary>
        /// Leading icon slot.
        /// </summary>
        [Slot("icon")]
        public string? Icon { get; set; }

        /// <summary>
        /// Chevron icon slot.
        /// </summary>
        [Slot("chevron")]
        public string? Chevron { get; set; }
    }
}
