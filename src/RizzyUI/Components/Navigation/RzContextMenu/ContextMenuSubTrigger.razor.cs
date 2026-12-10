using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The item that opens a <see cref="ContextMenuSub"/>'s submenu. It shows a chevron and stays highlighted
/// while its submenu is open.
/// </summary>
public partial class ContextMenuSubTrigger : RzComponent<ContextMenuSubTrigger.Slots>
{
    [CascadingParameter]
    internal ContextMenuSub? Sub { get; set; }

    /// <summary>
    /// Gets or sets the trigger's content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the text that typeahead matches. Defaults to the item's text content.
    /// </summary>
    [Parameter]
    public string? TextValue { get; set; }

    /// <summary>
    /// Gets or sets whether the trigger is disabled.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    /// <summary>
    /// Gets or sets whether the trigger is indented to line up with checkbox and radio items.
    /// </summary>
    [Parameter]
    public bool Inset { get; set; }

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Sub is null)
            throw new InvalidOperationException($"{nameof(ContextMenuSubTrigger)} must be used within a {nameof(ContextMenuSub)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ContextMenuSubTrigger;

    /// <summary>
    /// Defines the slots available for styling in the ContextMenuSubTrigger component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the trigger element.
        /// </summary>
        [Slot("context-menu-sub-trigger")]
        public string? Base { get; set; }

        /// <summary>
        /// The chevron icon.
        /// </summary>
        [Slot("context-menu-sub-trigger-chevron")]
        public string? Chevron { get; set; }
    }
}
