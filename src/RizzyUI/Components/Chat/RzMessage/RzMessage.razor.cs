using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// One message in a conversation, like shadcn/ui's Message: an optional <see cref="MessageAvatar"/> beside a <see cref="MessageContent"/> that holds the header, the bubbles and the footer. Set <see cref="Align"/> to <see cref="MessageAlign.End"/> for the user's own messages.
/// </summary>
public partial class RzMessage : RzComponent<RzMessage.Slots>
{
    /// <summary>
    /// Defines the default styling for the RzMessage component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "group/message relative flex w-full min-w-0 gap-2 text-sm data-[align=end]:flex-row-reverse"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets which side the message sits on. Defaults to <see cref="MessageAlign.Start"/>.
    /// </summary>
    [Parameter]
    public MessageAlign Align { get; set; } = MessageAlign.Start;

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzMessage;

    /// <summary>
    /// Defines the slots available for styling in the RzMessage component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("message")]
        public string? Base { get; set; }
    }
}
