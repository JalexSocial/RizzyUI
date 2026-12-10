using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Reactions that overlap the top or bottom edge of an <see cref="RzBubble"/>, such as emoji counts.
/// </summary>
public partial class BubbleReactions : RzComponent<BubbleReactions.Slots>
{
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
