using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The submenu of a <see cref="ContextMenuSub"/>. It is teleported to <c>&lt;body&gt;</c> and opens beside its
/// <see cref="ContextMenuSubTrigger"/>, flipping to the other side near the edge of the viewport.
/// </summary>
public partial class ContextMenuSubContent : RzComponent<ContextMenuSubContent.Slots>
{
    [CascadingParameter]
    internal ContextMenuSub? Sub { get; set; }

    /// <summary>
    /// Gets or sets the submenu's items.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Sub is null)
            throw new InvalidOperationException($"{nameof(ContextMenuSubContent)} must be used within a {nameof(ContextMenuSub)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ContextMenuSubContent;

    /// <summary>
    /// Defines the slots available for styling in the ContextMenuSubContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the submenu element.
        /// </summary>
        [Slot("context-menu-sub-content")]
        public string? Base { get; set; }
    }
}
