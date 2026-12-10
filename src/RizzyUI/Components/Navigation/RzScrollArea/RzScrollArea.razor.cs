using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A styled scroll area wrapper inspired by shadcn/ui and Radix ScrollArea.
/// </summary>
public partial class RzScrollArea : RzComponent<RzScrollArea.Slots>
{
    /// <summary>
    /// The content rendered inside the scroll area viewport.
    /// </summary>
    [Parameter] public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// The primary scrolling orientation.
    /// </summary>
    [Parameter] public Orientation Orientation { get; set; } = Orientation.Vertical;

    /// <summary>
    /// Scrollbar visibility mode.
    /// </summary>
    [Parameter] public ScrollAreaType Type { get; set; } = ScrollAreaType.Hover;

    /// <summary>
    /// Delay in milliseconds before hiding hover/scroll scrollbars.
    /// </summary>
    [Parameter] public int ScrollHideDelay { get; set; } = 600;

    /// <summary>
    /// Whether to render the default built-in scrollbar(s).
    /// </summary>
    [Parameter] public bool ShowDefaultScrollBar { get; set; } = true;

    /// <summary>
    /// Whether a perpendicular scrollbar should also be rendered.
    /// </summary>
    [Parameter] public bool ShowBothScrollbars { get; set; }

    /// <summary>
    /// True when the vertical scrollbar should be rendered.
    /// </summary>
    protected bool ShowVertical => ShowDefaultScrollBar && (ShowBothScrollbars || Orientation == Orientation.Vertical);

    /// <summary>
    /// True when the horizontal scrollbar should be rendered.
    /// </summary>
    protected bool ShowHorizontal => ShowDefaultScrollBar && (ShowBothScrollbars || Orientation == Orientation.Horizontal);

    /// <summary>
    /// The initial state for scrollbar visibility data attributes.
    /// </summary>
    protected string InitialScrollbarState => Type == ScrollAreaType.Always ? "visible" : "hidden";

    /// <inheritdoc/>
    protected override string DefaultElement => "div";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzScrollArea;

    /// <summary>
    /// Defines style slots for <see cref="RzScrollArea"/>.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>The base slot for the root element.</summary>
        [Slot("scroll-area")] public string? Base { get; set; }
        /// <summary>The slot for the scrollable viewport.</summary>
        [Slot("scroll-area-viewport")] public string? Viewport { get; set; }
        /// <summary>The slot for the viewport content wrapper.</summary>
        [Slot("scroll-area-viewport-content")] public string? ViewportContent { get; set; }
        /// <summary>The shared slot for scrollbar tracks.</summary>
        [Slot("scroll-area-scrollbar")] public string? Scrollbar { get; set; }
        /// <summary>The slot for the vertical scrollbar track.</summary>
        [Slot("scroll-area-scrollbar-vertical")] public string? ScrollbarVertical { get; set; }
        /// <summary>The slot for the horizontal scrollbar track.</summary>
        [Slot("scroll-area-scrollbar-horizontal")] public string? ScrollbarHorizontal { get; set; }
        /// <summary>The slot for draggable thumbs.</summary>
        [Slot("scroll-area-thumb")] public string? Thumb { get; set; }
        /// <summary>The slot for the bottom corner fill when both scrollbars render.</summary>
        [Slot("scroll-area-corner")] public string? Corner { get; set; }
    }
}
