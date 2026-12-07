using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The square preview of an <see cref="RzAttachment"/>: a file icon, a spinner, or an image (set <see cref="Variant"/> to <see cref="AttachmentMediaVariant.Image"/>).
/// </summary>
public partial class AttachmentMedia : RzComponent<AttachmentMedia.Slots>
{
    /// <summary>
    /// Defines the default styling for the AttachmentMedia component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "relative flex aspect-square w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-foreground group-data-[orientation=vertical]/attachment:w-full group-data-[size=sm]/attachment:w-8 group-data-[size=xs]/attachment:w-7 group-data-[size=xs]/attachment:rounded-md group-data-[state=error]/attachment:bg-destructive/10 group-data-[state=error]/attachment:text-destructive group-data-[orientation=vertical]/attachment:*:data-[slot=spinner]:size-6! [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 group-data-[orientation=vertical]/attachment:[&_svg:not([class*='size-'])]:size-6 group-data-[size=xs]/attachment:[&_svg:not([class*='size-'])]:size-3.5",
        variants: new()
        {
            [c => ((AttachmentMedia)c).Variant] = new Variant<AttachmentMediaVariant, Slots>
            {
                [AttachmentMediaVariant.Icon] = "",
                [AttachmentMediaVariant.Image] = "opacity-60 group-data-[state=done]/attachment:opacity-100 group-data-[state=idle]/attachment:opacity-100 *:[img]:aspect-square *:[img]:w-full *:[img]:object-cover"
            }
        }
    );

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
