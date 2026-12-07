using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A file attached to a message or a prompt, like shadcn/ui's Attachment: an <see cref="AttachmentMedia"/> preview, an <see cref="AttachmentContent"/> with the title and description, and <see cref="AttachmentActions"/>. Set <see cref="State"/> to show upload progress or an error.
/// </summary>
public partial class RzAttachment : RzComponent<RzAttachment.Slots>
{
    /// <summary>
    /// Defines the default styling for the RzAttachment component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "group/attachment relative flex w-fit max-w-full min-w-0 shrink-0 flex-wrap rounded-xl border bg-card text-card-foreground transition-colors focus-within:ring-1 focus-within:ring-ring/50 has-[>a,>button]:hover:bg-muted/50 data-[state=error]:border-destructive/30 data-[state=idle]:border-dashed",
        variants: new()
        {
            [c => ((RzAttachment)c).Size] = new Variant<AttachmentSize, Slots>
            {
                [AttachmentSize.Default] = "gap-2 text-sm has-data-[slot=attachment-content]:px-2.5 has-data-[slot=attachment-content]:py-2 has-data-[slot=attachment-media]:p-2",
                [AttachmentSize.Small] = "gap-2.5 text-xs has-data-[slot=attachment-content]:px-2 has-data-[slot=attachment-content]:py-1.5 has-data-[slot=attachment-media]:p-1.5",
                [AttachmentSize.ExtraSmall] = "gap-1.5 rounded-lg text-xs has-data-[slot=attachment-content]:px-1.5 has-data-[slot=attachment-content]:py-1 has-data-[slot=attachment-media]:p-1"
            },
            [c => ((RzAttachment)c).Orientation] = new Variant<Orientation, Slots>
            {
                [Orientation.Horizontal] = "min-w-40 items-center",
                [Orientation.Vertical] = "w-24 flex-col has-data-[slot=attachment-content]:w-30"
            }
        }
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the upload state. Defaults to <see cref="AttachmentState.Done"/>.
    /// </summary>
    [Parameter]
    public AttachmentState State { get; set; } = AttachmentState.Done;

    /// <summary>
    /// Gets or sets the attachment's size. Defaults to <see cref="AttachmentSize.Default"/>.
    /// </summary>
    [Parameter]
    public AttachmentSize Size { get; set; } = AttachmentSize.Default;

    /// <summary>
    /// Gets or sets whether the preview sits beside the text (horizontal) or above it (vertical). Defaults to horizontal.
    /// </summary>
    [Parameter]
    public Orientation Orientation { get; set; } = Orientation.Horizontal;

    private string SizeName => Size switch
    {
        AttachmentSize.Small => "sm",
        AttachmentSize.ExtraSmall => "xs",
        _ => "default"
    };

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzAttachment;

    /// <summary>
    /// Defines the slots available for styling in the RzAttachment component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("attachment")]
        public string? Base { get; set; }
    }
}
