using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A file attached to a message or a prompt, like shadcn/ui's Attachment: an <see cref="AttachmentMedia"/> preview, an <see cref="AttachmentContent"/> with the title and description, and <see cref="AttachmentActions"/>. Set <see cref="State"/> to show upload progress or an error.
/// </summary>
public partial class RzAttachment : RzComponent<RzAttachment.Slots>
{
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
