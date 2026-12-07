using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A line below a message's bubbles, such as a delivery status or actions.
/// </summary>
public partial class MessageFooter : RzComponent<MessageFooter.Slots>
{
    /// <summary>
    /// Defines the default styling for the MessageFooter component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "flex max-w-full min-w-0 items-center px-3 text-xs font-medium text-muted-foreground group-has-data-[variant=ghost]/message:px-0 group-data-[align=end]/message:justify-end"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.MessageFooter;

    /// <summary>
    /// Defines the slots available for styling in the MessageFooter component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("message-footer")]
        public string? Base { get; set; }
    }
}
