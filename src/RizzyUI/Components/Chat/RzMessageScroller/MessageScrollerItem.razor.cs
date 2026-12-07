using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// One row of a <see cref="MessageScrollerContent"/>. Set <see cref="ScrollAnchor"/> on the rows the transcript should line up under the top edge when they are added, usually the user's own messages.
/// </summary>
public partial class MessageScrollerItem : RzComponent<MessageScrollerItem.Slots>
{
    /// <summary>
    /// Defines the default styling for the MessageScrollerItem component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "min-w-0 shrink-0 [contain-intrinsic-size:auto_10rem] [content-visibility:auto]"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets a stable id for the message, used by <c>scrollToMessage</c>.
    /// </summary>
    [Parameter]
    public string? MessageId { get; set; }

    /// <summary>
    /// Gets or sets whether the row is lined up under the top edge when it is added while the transcript follows new content.
    /// </summary>
    [Parameter]
    public bool ScrollAnchor { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.MessageScrollerItem;

    /// <summary>
    /// Defines the slots available for styling in the MessageScrollerItem component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("message-scroller-item")]
        public string? Base { get; set; }
    }
}
