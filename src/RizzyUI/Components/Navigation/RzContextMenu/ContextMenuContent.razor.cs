using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The menu of an <see cref="RzContextMenu"/>. It is teleported to <c>&lt;body&gt;</c>, opens at the pointer
/// on the right side of it (flipping to the left near the edge of the viewport), and holds
/// <see cref="ContextMenuItem"/>, <see cref="ContextMenuCheckboxItem"/>, <see cref="ContextMenuRadioGroup"/>,
/// <see cref="ContextMenuSub"/> and the other menu parts.
/// </summary>
public partial class ContextMenuContent : RzComponent<ContextMenuContent.Slots>
{
    [CascadingParameter]
    internal RzContextMenu? Parent { get; set; }

    /// <summary>
    /// Gets or sets the menu's items.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Parent is null)
            throw new InvalidOperationException($"{nameof(ContextMenuContent)} must be used within an {nameof(RzContextMenu)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ContextMenuContent;

    /// <summary>
    /// Defines the slots available for styling in the ContextMenuContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the menu element.
        /// </summary>
        [Slot("context-menu-content")]
        public string? Base { get; set; }
    }
}
