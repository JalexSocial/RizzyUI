using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The title of a <see cref="TraceLine"/>, truncated to one line.
/// </summary>
public partial class TraceTitle : RzComponent<TraceTitle.Slots>
{
    /// <summary>
    /// Defines the default styling for the TraceTitle component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "min-w-0 truncate motion-reduce:shimmer-none"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "span";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.TraceTitle;

    /// <summary>
    /// Defines the slots available for styling in the TraceTitle component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("trace-title")]
        public string? Base { get; set; }
    }
}
