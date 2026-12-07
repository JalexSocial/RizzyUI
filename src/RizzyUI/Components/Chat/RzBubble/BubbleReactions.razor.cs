using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// Reactions that overlap the top or bottom edge of an <see cref="RzBubble"/>, such as emoji counts.
/// </summary>
public partial class BubbleReactions : RzComponent<BubbleReactions.Slots>
{
    /// <summary>
    /// Defines the default styling for the BubbleReactions component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "absolute z-10 flex w-fit shrink-0 items-center justify-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-sm ring-3 ring-card has-[button]:p-0",
        variants: new()
        {
            [c => ((BubbleReactions)c).Side] = new Variant<BubbleReactionsSide, Slots>
            {
                [BubbleReactionsSide.Top] = "top-0 -translate-y-3/4",
                [BubbleReactionsSide.Bottom] = "bottom-0 translate-y-3/4"
            },
            [c => ((BubbleReactions)c).Align] = new Variant<MessageAlign, Slots>
            {
                [MessageAlign.Start] = "left-3",
                [MessageAlign.End] = "right-3"
            }
        }
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets which edge the reactions overlap. Defaults to <see cref="BubbleReactionsSide.Bottom"/>.
    /// </summary>
    [Parameter]
    public BubbleReactionsSide Side { get; set; } = BubbleReactionsSide.Bottom;

    /// <summary>
    /// Gets or sets which corner the reactions sit in. Defaults to <see cref="MessageAlign.End"/>.
    /// </summary>
    [Parameter]
    public MessageAlign Align { get; set; } = MessageAlign.End;

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.BubbleReactions;

    /// <summary>
    /// Defines the slots available for styling in the BubbleReactions component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("bubble-reactions")]
        public string? Base { get; set; }
    }
}
