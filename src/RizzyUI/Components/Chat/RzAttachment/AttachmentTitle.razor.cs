using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The file name of an <see cref="RzAttachment"/>. It is truncated to one line and shimmers while the file uploads or processes.
/// </summary>
public partial class AttachmentTitle : RzComponent<AttachmentTitle.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "span";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.AttachmentTitle;

    /// <summary>
    /// Defines the slots available for styling in the AttachmentTitle component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("attachment-title")]
        public string? Base { get; set; }
    }
}
