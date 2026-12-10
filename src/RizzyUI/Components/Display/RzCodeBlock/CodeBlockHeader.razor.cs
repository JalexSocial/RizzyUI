using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The row above the code: a <see cref="CodeBlockTitle"/> and, optionally, <see cref="CodeBlockActions"/>.
/// </summary>
public partial class CodeBlockHeader : RzComponent<CodeBlockHeader.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.CodeBlockHeader;

    /// <summary>
    /// Defines the slots available for styling in the CodeBlockHeader component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("code-block-header")]
        public string? Base { get; set; }
    }
}
