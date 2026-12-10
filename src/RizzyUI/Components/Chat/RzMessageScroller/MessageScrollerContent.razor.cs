using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The list of messages in a <see cref="MessageScrollerViewport"/>. It is a <c>role="log"</c> live region that announces added messages.
/// </summary>
public partial class MessageScrollerContent : RzComponent<MessageScrollerContent.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.MessageScrollerContent;

    /// <summary>
    /// Defines the slots available for styling in the MessageScrollerContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("message-scroller-content")]
        public string? Base { get; set; }

        /// <summary>
        /// The hidden spacer that lets the last anchor scroll to the top while the content below it is short.
        /// </summary>
        [Slot("message-scroller-spacer")]
        public string? Spacer { get; set; }
    }
}
