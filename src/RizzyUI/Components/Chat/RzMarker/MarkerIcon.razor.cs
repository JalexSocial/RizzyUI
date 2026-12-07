using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// An icon at the start of an <see cref="RzMarker"/>. It is hidden from assistive technology.
/// </summary>
public partial class MarkerIcon : RzComponent<MarkerIcon.Slots>
{
    /// <summary>
    /// Defines the default styling for the MarkerIcon component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "size-4 shrink-0 [&_svg:not([class*='size-'])]:size-4"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "span";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.MarkerIcon;

    /// <summary>
    /// Defines the slots available for styling in the MarkerIcon component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("marker-icon")]
        public string? Base { get; set; }
    }
}
