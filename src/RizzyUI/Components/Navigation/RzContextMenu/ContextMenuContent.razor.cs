using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The menu of an <see cref="RzContextMenu"/>. It is teleported to <c>&lt;body&gt;</c>, opens at the pointer
/// on the right side of it (flipping to the left near the edge of the viewport), and holds
/// <see cref="ContextMenuItem"/>, <see cref="ContextMenuCheckboxItem"/>, <see cref="ContextMenuRadioGroup"/>,
/// <see cref="ContextMenuSub"/> and the other menu parts.
/// </summary>
public partial class ContextMenuContent : RzComponent<ContextMenuContent.Slots>
{
    /// <summary>
    /// Defines the default styling for the ContextMenuContent component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "fixed top-0 left-0 z-50 max-h-(--rz-context-menu-content-available-height) min-w-[8rem] origin-(--rz-context-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md outline-hidden data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
    );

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
