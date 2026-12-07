using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The scrolling region of an <see cref="RzMessageScroller"/>. It is a focusable, labelled region, so keyboard users can scroll it; until the starting position is applied it stays invisible to avoid a jump.
/// </summary>
public partial class MessageScrollerViewport : RzComponent<MessageScrollerViewport.Slots>
{
    /// <summary>
    /// Defines the default styling for the MessageScrollerViewport component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "size-full min-h-0 min-w-0 scroll-fade-b scrollbar-thin scrollbar-gutter-stable overflow-y-auto overscroll-contain contain-content outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-autoscrolling:scrollbar-none data-pending-scroll:invisible"
    );

    [CascadingParameter]
    internal RzMessageScroller? Scroller { get; set; }

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the region's accessible name. Defaults to the localized "Messages".
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    private string EffectiveAriaLabel => AriaLabel ?? Localizer["MessageScrollerViewport.AriaLabel"];

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Scroller is null)
            throw new InvalidOperationException($"{nameof(MessageScrollerViewport)} must be used within an {nameof(RzMessageScroller)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.MessageScrollerViewport;

    /// <summary>
    /// Defines the slots available for styling in the MessageScrollerViewport component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("message-scroller-viewport")]
        public string? Base { get; set; }
    }
}
