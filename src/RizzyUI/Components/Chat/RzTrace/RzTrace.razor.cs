using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A list of the steps an agent took, like shadcn/ui's Trace: each step is a <see cref="TraceLine"/> with an icon, a title and a description, and a <see cref="TraceCollapsible"/> can fold a step's details away. A line wrapped in a link or a button becomes clickable.
/// </summary>
public partial class RzTrace : RzComponent<RzTrace.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzTrace;

    /// <summary>
    /// Defines the slots available for styling in the RzTrace component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("trace")]
        public string? Base { get; set; }
    }
}
