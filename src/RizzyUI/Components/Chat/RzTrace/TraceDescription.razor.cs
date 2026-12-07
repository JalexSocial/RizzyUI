using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A short detail after a <see cref="TraceTitle"/>, such as a duration or a count.
/// </summary>
public partial class TraceDescription : RzComponent<TraceDescription.Slots>
{
    /// <summary>
    /// Defines the default styling for the TraceDescription component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "shrink-0 text-muted-foreground tabular-nums"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "span";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.TraceDescription;

    /// <summary>
    /// Defines the slots available for styling in the TraceDescription component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("trace-description")]
        public string? Base { get; set; }
    }
}
