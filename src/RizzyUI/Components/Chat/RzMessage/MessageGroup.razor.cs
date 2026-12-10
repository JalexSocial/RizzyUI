using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A vertical stack of <see cref="RzMessage"/>s, such as the turns of a conversation.
/// </summary>
public partial class MessageGroup : RzComponent<MessageGroup.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.MessageGroup;

    /// <summary>
    /// Defines the slots available for styling in the MessageGroup component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("message-group")]
        public string? Base { get; set; }
    }
}
