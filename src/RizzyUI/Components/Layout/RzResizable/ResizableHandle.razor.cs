using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The draggable divider between two <see cref="ResizablePanel"/>s. It is a focusable
/// <c>role="separator"</c>: arrow keys move it, Home and End move it as far as the panels allow, and
/// Enter collapses or restores the panel before it when that panel is collapsible.
/// </summary>
public partial class ResizableHandle : RzComponent<ResizableHandle.Slots>
{
    /// <summary>
    /// Defines the default styling for the ResizableHandle component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "relative flex w-px shrink-0 items-center justify-center bg-border after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:outline-hidden aria-[orientation=vertical]:cursor-ew-resize aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:cursor-ns-resize aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-1 aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0 aria-[orientation=horizontal]:after:-translate-y-1/2 data-[disabled]:cursor-default touch-none [&[aria-orientation=horizontal]>div]:rotate-90",
        slots: new()
        {
            [s => s.Grip] = "z-10 flex h-4 w-3 items-center justify-center rounded-xs border bg-border",
            [s => s.GripIcon] = "size-2.5"
        }
    );

    [CascadingParameter]
    internal RzResizablePanelGroup? Group { get; set; }

    /// <summary>
    /// Gets or sets whether a visible grip is drawn on the handle.
    /// </summary>
    [Parameter]
    public bool WithHandle { get; set; }

    /// <summary>
    /// Gets or sets whether the handle is fixed in place.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Group is null)
            throw new InvalidOperationException($"{nameof(ResizableHandle)} must be used within an {nameof(RzResizablePanelGroup)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ResizableHandle;

    /// <summary>
    /// Defines the slots available for styling in the ResizableHandle component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the separator element.
        /// </summary>
        [Slot("resizable-handle")]
        public string? Base { get; set; }

        /// <summary>
        /// The visible grip drawn when <see cref="WithHandle"/> is true.
        /// </summary>
        [Slot("resizable-handle-grip")]
        public string? Grip { get; set; }

        /// <summary>
        /// The grip icon.
        /// </summary>
        [Slot("resizable-handle-grip-icon")]
        public string? GripIcon { get; set; }
    }
}
