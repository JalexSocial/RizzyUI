using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The submenu of a <see cref="ContextMenuSub"/>. It is teleported to <c>&lt;body&gt;</c> and opens beside its
/// <see cref="ContextMenuSubTrigger"/>, flipping to the other side near the edge of the viewport.
/// </summary>
public partial class ContextMenuSubContent : RzComponent<ContextMenuSubContent.Slots>
{
    /// <summary>
    /// Defines the default styling for the ContextMenuSubContent component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "fixed top-0 left-0 z-50 max-h-(--rz-context-menu-content-available-height) min-w-[8rem] origin-(--rz-context-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-lg outline-hidden data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
    );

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
