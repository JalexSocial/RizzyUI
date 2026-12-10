using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The button that shows and hides a <see cref="TraceCollapsible"/>'s details. Put a <see cref="TraceLine"/>
/// inside; a chevron after it turns when the details open.
/// </summary>
public partial class TraceCollapsibleTrigger : RzComponent<TraceCollapsibleTrigger.Slots>
{
    /// <summary>
    /// Gets or sets the trigger's content, usually a <see cref="TraceLine"/>.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.TraceCollapsibleTrigger;

    /// <summary>
    /// Defines the slots available for styling in the TraceCollapsibleTrigger component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the button.
        /// </summary>
        [Slot("trace-collapsible-trigger")]
        public string? Base { get; set; }

        /// <summary>
        /// The chevron icon that turns when the details open.
        /// </summary>
        [Slot("trace-collapsible-chevron")]
        public string? Chevron { get; set; }
    }
}
