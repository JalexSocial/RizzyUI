using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The square preview of an <see cref="RzAttachment"/>: a file icon, a spinner, or an image (set <see cref="Variant"/> to <see cref="AttachmentMediaVariant.Image"/>).
/// </summary>
public partial class AttachmentMedia : RzComponent<AttachmentMedia.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets what the preview holds. Defaults to <see cref="AttachmentMediaVariant.Icon"/>.
    /// </summary>
    [Parameter]
    public AttachmentMediaVariant Variant { get; set; } = AttachmentMediaVariant.Icon;

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.AttachmentMedia;

    /// <summary>
    /// Defines the slots available for styling in the AttachmentMedia component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("attachment-media")]
        public string? Base { get; set; }
    }
}
