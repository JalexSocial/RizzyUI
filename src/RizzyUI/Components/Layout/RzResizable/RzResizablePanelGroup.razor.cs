using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A group of panels that the user can resize by dragging the handles between them, like shadcn/ui's
/// Resizable (react-resizable-panels). Place <see cref="ResizablePanel"/>s with
/// <see cref="ResizableHandle"/>s between them as direct children. Panel sizes are percentages of the group.
/// The <c>rzResizablePanelGroup</c> Alpine component implements dragging and the WAI-ARIA window splitter
/// keyboard pattern.
/// </summary>
public partial class RzResizablePanelGroup : RzComponent<RzResizablePanelGroup.Slots>
{
    /// <summary>
    /// Defines the default styling for the RzResizablePanelGroup component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "flex h-full w-full overflow-hidden data-[orientation=vertical]:flex-col"
    );

    /// <summary>
    /// Gets or sets the panels and handles.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the direction the panels are laid out in. Defaults to <see cref="RizzyUI.Orientation.Horizontal"/>.
    /// </summary>
    [Parameter]
    public Orientation Orientation { get; set; } = Orientation.Horizontal;

    /// <summary>
    /// Gets or sets a key for saving the layout in <c>localStorage</c>, so the panels keep their sizes across
    /// page loads. When null, the layout is not saved.
    /// </summary>
    [Parameter]
    public string? AutoSaveId { get; set; }

    /// <summary>
    /// Gets or sets how far, in percent, an arrow key moves a focused handle. Defaults to 10.
    /// </summary>
    [Parameter]
    public double KeyboardStep { get; set; } = 10;

    internal bool IsVertical => Orientation == Orientation.Vertical;

    private string OrientationName => IsVertical ? "vertical" : "horizontal";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzResizablePanelGroup;

    /// <summary>
    /// Defines the slots available for styling in the RzResizablePanelGroup component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the group element.
        /// </summary>
        [Slot("resizable-panel-group")]
        public string? Base { get; set; }
    }
}
