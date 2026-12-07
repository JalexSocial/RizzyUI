using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A card that previews content behind a link when a pointer rests on it, like shadcn/ui's Hover Card.
/// It opens after <see cref="OpenDelay"/> on hover or keyboard focus of the <see cref="HoverCardTrigger"/>,
/// stays open while the pointer is over the trigger or the <see cref="HoverCardContent"/>, and closes
/// <see cref="CloseDelay"/> after it leaves both, or at once on Escape. The <c>rzHoverCard</c> Alpine
/// component positions the content with Floating UI.
/// </summary>
public partial class RzHoverCard : RzComponent<RzHoverCard.Slots>
{
    /// <summary>
    /// Defines the default styling for the RzHoverCard component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "contents"
    );

    /// <summary>
    /// Gets or sets the trigger and content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets how long, in milliseconds, the pointer must rest on the trigger before the card opens.
    /// Defaults to 700.
    /// </summary>
    [Parameter]
    public int OpenDelay { get; set; } = 700;

    /// <summary>
    /// Gets or sets how long, in milliseconds, the card stays open after the pointer leaves the trigger
    /// and the card. Defaults to 300.
    /// </summary>
    [Parameter]
    public int CloseDelay { get; set; } = 300;

    /// <summary>
    /// Gets or sets whether the card is open when the page loads.
    /// </summary>
    [Parameter]
    public bool DefaultOpen { get; set; }

    /// <summary>The id of the trigger, or the id of an AsChild trigger's own child.</summary>
    internal string TriggerId => AsChildTriggerId ?? $"{Id}-trigger";

    /// <summary>The id of the content.</summary>
    internal string ContentId => $"{Id}-content";

    /// <summary>The id an AsChild trigger's child declared (D-26).</summary>
    internal string? AsChildTriggerId { get; set; }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzHoverCard;

    /// <summary>
    /// Defines the slots available for styling in the RzHoverCard component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("hover-card")]
        public string? Base { get; set; }
    }
}
