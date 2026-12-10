using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A line above a message's bubbles, such as the sender's name and the time.
/// </summary>
public partial class MessageHeader : RzComponent<MessageHeader.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.MessageHeader;

    /// <summary>
    /// Defines the slots available for styling in the MessageHeader component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("message-header")]
        public string? Base { get; set; }
    }
}
