using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The button that shows and hides a <see cref="TraceCollapsible"/>'s details. Put a <see cref="TraceLine"/>
/// inside; a chevron after it turns when the details open.
/// </summary>
public partial class TraceCollapsibleTrigger : RzComponent<TraceCollapsibleTrigger.Slots>
{
    /// <summary>
    /// Defines the default styling for the TraceCollapsibleTrigger component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "group/trace-collapsible-trigger flex w-fit max-w-full min-w-0 cursor-pointer items-center gap-1 rounded-md text-left text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 has-[[data-status=error]]:text-destructive",
        slots: new()
        {
            [s => s.Chevron] = "transition-transform group-aria-expanded/trace-collapsible-trigger:rotate-90"
        }
    );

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
