using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The column of an <see cref="RzMessage"/> that holds its header, bubbles, attachments and footer.
/// </summary>
public partial class MessageContent : RzComponent<MessageContent.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.MessageContent;

    /// <summary>
    /// Defines the slots available for styling in the MessageContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("message-content")]
        public string? Base { get; set; }
    }
}
