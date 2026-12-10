using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The buttons of an <see cref="RzAttachment"/>, such as remove or retry. In a vertical attachment they float over the preview's corner.
/// </summary>
public partial class AttachmentActions : RzComponent<AttachmentActions.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.AttachmentActions;

    /// <summary>
    /// Defines the slots available for styling in the AttachmentActions component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("attachment-actions")]
        public string? Base { get; set; }
    }
}
