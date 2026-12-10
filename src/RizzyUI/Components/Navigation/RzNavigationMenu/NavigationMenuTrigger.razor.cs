
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The trigger that opens the content of a <see cref="NavigationMenuItem"/>. This is a nested component.
/// </summary>
public partial class NavigationMenuTrigger : RzComponent<NavigationMenuTrigger.Slots>
{
    /// <summary>
    /// The parent NavigationMenuItem component.
    /// </summary>
    [CascadingParameter]
    protected NavigationMenuItem? ParentItem { get; set; }

    /// <summary>
    /// The text or other content to display in the trigger.
    /// </summary>
    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    /// <summary>
    /// The unique ID of the trigger element.
    /// </summary>
    protected string TriggerId => $"{ParentItem?.Id}-trigger";

    /// <summary>
    /// The ID of the content panel this trigger controls.
    /// </summary>
    protected string ContentId => $"{ParentItem?.Id}-content";

    /// <summary>
    /// Trigger XRef is used to reference the trigger element in Alpine.js.
    /// </summary>
    protected string TriggerXRef => $"trigger_{ParentItem?.Id}";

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
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.NavigationMenuTrigger;

    /// <summary>
    /// Defines the slots available for styling in the NavigationMenuTrigger component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        [Slot("navigation-menu-trigger")]
        public string? Base { get; set; }

        /// <summary>
        /// The chevron icon, which turns while the menu is open.
        /// </summary>
        [Slot("navigation-menu-trigger-icon")]
        public string? Icon { get; set; }
    }
}