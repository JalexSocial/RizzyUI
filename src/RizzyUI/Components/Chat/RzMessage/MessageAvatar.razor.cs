using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The avatar of an <see cref="RzMessage"/>. It sits at the bottom of the message, lifted above the footer when there is one.
/// </summary>
public partial class MessageAvatar : RzComponent<MessageAvatar.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.MessageAvatar;

    /// <summary>
    /// Defines the slots available for styling in the MessageAvatar component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("message-avatar")]
        public string? Base { get; set; }
    }
}
