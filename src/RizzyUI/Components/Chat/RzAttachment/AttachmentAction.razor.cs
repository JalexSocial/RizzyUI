using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A small ghost icon button in <see cref="AttachmentActions"/>. Give it an <c>aria-label</c>, since it usually holds only an icon.
/// </summary>
public partial class AttachmentAction : RzComponent<AttachmentAction.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.AttachmentAction;

    /// <summary>
    /// Defines the slots available for styling in the AttachmentAction component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("attachment-action")]
        public string? Base { get; set; }
    }
}
