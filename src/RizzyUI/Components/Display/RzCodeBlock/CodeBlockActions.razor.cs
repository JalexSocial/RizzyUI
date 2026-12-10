using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Buttons for a code block. Inside a <see cref="CodeBlockHeader"/> they sit at the end of the row; placed directly in the <see cref="RzCodeBlock"/> they float over its top corner and show on hover or focus (always on touch screens).
/// </summary>
public partial class CodeBlockActions : RzComponent<CodeBlockActions.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.CodeBlockActions;

    /// <summary>
    /// Defines the slots available for styling in the CodeBlockActions component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("code-block-actions")]
        public string? Base { get; set; }
    }
}
