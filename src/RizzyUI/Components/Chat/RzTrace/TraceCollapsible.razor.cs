using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A step of an <see cref="RzTrace"/> whose details fold away: a <see cref="TraceCollapsibleTrigger"/> that
/// shows and hides a <see cref="TraceCollapsibleContent"/>. Built on <see cref="RzCollapsible"/>.
/// </summary>
public partial class TraceCollapsible : RzComponent<TraceCollapsible.Slots>
{
    /// <summary>
    /// Defines the default styling for the TraceCollapsible component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "flex w-full min-w-0 flex-col"
    );

    /// <summary>
    /// Gets or sets the trigger and content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets whether the details start open.
    /// </summary>
    [Parameter]
    public bool DefaultOpen { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.TraceCollapsible;

    /// <summary>
    /// Defines the slots available for styling in the TraceCollapsible component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("trace-collapsible")]
        public string? Base { get; set; }
    }
}
