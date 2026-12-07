using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A vertical stack of <see cref="RzBubble"/>s sent together.
/// </summary>
public partial class BubbleGroup : RzComponent<BubbleGroup.Slots>
{
    /// <summary>
    /// Defines the default styling for the BubbleGroup component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "flex min-w-0 flex-col gap-2"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.BubbleGroup;

    /// <summary>
    /// Defines the slots available for styling in the BubbleGroup component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("bubble-group")]
        public string? Base { get; set; }
    }
}
