using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A row of <see cref="RzAttachment"/>s that scrolls sideways, snapping to each attachment and fading at the edges.
/// </summary>
public partial class AttachmentGroup : RzComponent<AttachmentGroup.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.AttachmentGroup;

    /// <summary>
    /// Defines the slots available for styling in the AttachmentGroup component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("attachment-group")]
        public string? Base { get; set; }
    }
}
