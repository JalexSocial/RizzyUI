using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A scrolling chat transcript, like shadcn/ui's Message Scroller. It opens at the newest message, follows new content while the reader is at the bottom (with <see cref="AutoScroll"/>), stops following as soon as the reader scrolls, and lines a new anchor item, usually the user's own message, up under the top edge. Put a <see cref="MessageScrollerViewport"/> with a <see cref="MessageScrollerContent"/> of <see cref="MessageScrollerItem"/>s inside, and optionally a <see cref="MessageScrollerButton"/>. It fills its parent, so give the parent a height.
/// </summary>
public partial class RzMessageScroller : RzComponent<RzMessageScroller.Slots>
{
    /// <summary>
    /// Defines the default styling for the RzMessageScroller component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "group/message-scroller relative flex size-full min-h-0 flex-col overflow-hidden"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets whether the transcript follows new content while the reader is at the end.
    /// </summary>
    [Parameter]
    public bool AutoScroll { get; set; }

    /// <summary>
    /// Gets or sets where the transcript opens. Defaults to <see cref="MessageScrollerPosition.End"/>.
    /// </summary>
    [Parameter]
    public MessageScrollerPosition DefaultScrollPosition { get; set; } = MessageScrollerPosition.End;

    /// <summary>
    /// Gets or sets how close, in pixels, to an edge counts as being at it. Defaults to 8.
    /// </summary>
    [Parameter]
    public double ScrollEdgeThreshold { get; set; } = 8;

    /// <summary>
    /// Gets or sets how much, in pixels, of the previous message stays visible above a lined-up anchor. Defaults to 64.
    /// </summary>
    [Parameter]
    public double ScrollPreviousItemPeek { get; set; } = 64;

    /// <summary>
    /// Gets or sets extra space, in pixels, above a lined-up anchor, such as the height of a sticky header. Defaults to 0.
    /// </summary>
    [Parameter]
    public double ScrollMargin { get; set; } = 0;

    /// <summary>
    /// Gets or sets whether rows added above the reading position (loading older messages) keep the visible rows in place. Defaults to true.
    /// </summary>
    [Parameter]
    public bool PreserveScrollOnPrepend { get; set; } = true;

    internal bool IsPendingScroll => DefaultScrollPosition != MessageScrollerPosition.Start;

    private string PositionName => DefaultScrollPosition switch
    {
        MessageScrollerPosition.Start => "start",
        MessageScrollerPosition.LastAnchor => "last-anchor",
        _ => "end"
    };

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzMessageScroller;

    /// <summary>
    /// Defines the slots available for styling in the RzMessageScroller component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("message-scroller")]
        public string? Base { get; set; }
    }
}
