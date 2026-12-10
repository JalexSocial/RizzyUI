
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A container for media elements like icons or images within an <see cref="RzItem"/>.
/// </summary>
public partial class ItemMedia : RzComponent<ItemMedia.Slots>
{
    /// <summary>
    /// Gets or sets the content of the media container.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the visual variant of the media container.
    /// Defaults to <see cref="ItemMediaVariant.Default"/>.
    /// </summary>
    [Parameter]
    public ItemMediaVariant Variant { get; set; } = ItemMediaVariant.Default;

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ItemMedia;

    /// <summary>
    /// Defines the slots available for styling in the ItemMedia component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        public string? Base { get; set; }
    }
}