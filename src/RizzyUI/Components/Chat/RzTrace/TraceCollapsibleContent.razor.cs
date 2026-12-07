using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The details of a <see cref="TraceCollapsible"/>, indented under a guide line. Attributes and classes you
/// pass go on the inner, indented element.
/// </summary>
public partial class TraceCollapsibleContent : RzComponent<TraceCollapsibleContent.Slots>
{
    /// <summary>
    /// Defines the default styling for the TraceCollapsibleContent component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "mt-2 mb-1 ml-[calc(--spacing(2)-1px)] min-w-0 border-l pr-1 pl-4 leading-relaxed wrap-break-word text-muted-foreground",
        slots: new()
        {
            [s => s.Content] = "min-w-0 overflow-hidden"
        }
    );

    /// <summary>
    /// Gets or sets the details.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.TraceCollapsibleContent;

    /// <summary>
    /// Defines the slots available for styling in the TraceCollapsibleContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the inner, indented element.
        /// </summary>
        [Slot("trace-collapsible-content-inner")]
        public string? Base { get; set; }

        /// <summary>
        /// The collapsing outer element.
        /// </summary>
        [Slot("trace-collapsible-content")]
        public string? Content { get; set; }
    }
}
