using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A styled scrollbar track and thumb for use with <see cref="RzScrollArea"/>.
/// </summary>
public partial class ScrollBar : RzComponent<ScrollBar.Slots>
{
    /// <summary>
    /// The scrollbar orientation.
    /// </summary>
    [Parameter]
    public Orientation Orientation { get; set; } = Orientation.Vertical;

    /// <inheritdoc/>
    protected override string DefaultElement => "div";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ScrollBar;

    /// <summary>
    /// Defines the slots available for styling in the ScrollBar component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the scrollbar container.
        /// </summary>
        [Slot("scroll-area-scrollbar")]
        public string? Base { get; set; }

        /// <summary>
        /// The slot for the scrollbar thumb.
        /// </summary>
        [Slot("scroll-area-thumb")]
        public string? Thumb { get; set; }
    }
}
