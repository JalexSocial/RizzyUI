using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The icon of a <see cref="TraceLine"/>. It is hidden from assistive technology.
/// </summary>
public partial class TraceIcon : RzComponent<TraceIcon.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "span";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.TraceIcon;

    /// <summary>
    /// Defines the slots available for styling in the TraceIcon component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("trace-icon")]
        public string? Base { get; set; }
    }
}
