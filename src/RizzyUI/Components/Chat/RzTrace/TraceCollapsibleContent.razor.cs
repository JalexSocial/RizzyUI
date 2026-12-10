using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The details of a <see cref="TraceCollapsible"/>, indented under a guide line. Attributes and classes you
/// pass go on the inner, indented element.
/// </summary>
public partial class TraceCollapsibleContent : RzComponent<TraceCollapsibleContent.Slots>
{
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
