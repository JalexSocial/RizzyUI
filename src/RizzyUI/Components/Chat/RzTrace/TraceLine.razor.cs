using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// One step of an <see cref="RzTrace"/>. Its <see cref="Status"/> colors it: a running step's title shimmers, a failed step turns destructive, a pending step has a faded icon.
/// </summary>
public partial class TraceLine : RzComponent<TraceLine.Slots>
{
    /// <summary>
    /// Defines the default styling for the TraceLine component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "flex w-fit max-w-full min-w-0 items-center gap-2 text-sm text-muted-foreground transition-colors in-[a,button]:cursor-pointer in-[a:hover,button:hover]:text-foreground data-[status=error]:text-destructive data-[status=error]:in-[a:hover,button:hover]:text-destructive data-[status=pending]:*:data-[slot=trace-icon]:opacity-60 data-[status=running]:*:data-[slot=trace-title]:shimmer"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the step's status. Defaults to <see cref="TraceStatus.Done"/>.
    /// </summary>
    [Parameter]
    public TraceStatus Status { get; set; } = TraceStatus.Done;

    /// <inheritdoc/>
    protected override string DefaultElement => "span";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.TraceLine;

    /// <summary>
    /// Defines the slots available for styling in the TraceLine component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("trace-line")]
        public string? Base { get; set; }
    }
}
