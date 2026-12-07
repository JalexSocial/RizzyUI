using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The text column of an <see cref="RzAttachment"/>: an <see cref="AttachmentTitle"/> and an <see cref="AttachmentDescription"/>.
/// </summary>
public partial class AttachmentContent : RzComponent<AttachmentContent.Slots>
{
    /// <summary>
    /// Defines the default styling for the AttachmentContent component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "max-w-full min-w-0 flex-1 leading-tight group-data-[orientation=vertical]/attachment:px-1"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.AttachmentContent;

    /// <summary>
    /// Defines the slots available for styling in the AttachmentContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("attachment-content")]
        public string? Base { get; set; }
    }
}
