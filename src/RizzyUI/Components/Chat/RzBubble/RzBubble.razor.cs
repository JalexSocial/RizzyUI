using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A chat bubble, like shadcn/ui's Bubble. Put the text in a <see cref="BubbleContent"/>; the <see cref="Variant"/> colors it, and <see cref="BubbleReactions"/> can overlap its edge.
/// </summary>
public partial class RzBubble : RzComponent<RzBubble.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the bubble's color treatment. Defaults to <see cref="BubbleVariant.Default"/>.
    /// </summary>
    [Parameter]
    public BubbleVariant Variant { get; set; } = BubbleVariant.Default;

    /// <summary>
    /// Gets or sets which side the bubble aligns to when it is not inside an <see cref="RzMessage"/>. Defaults to <see cref="MessageAlign.Start"/>.
    /// </summary>
    [Parameter]
    public MessageAlign Align { get; set; } = MessageAlign.Start;

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzBubble;

    /// <summary>
    /// Defines the slots available for styling in the RzBubble component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("bubble")]
        public string? Base { get; set; }
    }
}
