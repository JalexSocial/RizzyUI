using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A block of code with an optional header, actions and footer, like shadcn/ui's Code Block. Put the code in a <see cref="CodeBlockContent"/>; add a <see cref="CodeBlockCopyButton"/> in <see cref="CodeBlockActions"/> to copy it.
/// </summary>
public partial class RzCodeBlock : RzComponent<RzCodeBlock.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the block's look. Defaults to <see cref="CodeBlockVariant.Default"/>.
    /// </summary>
    [Parameter]
    public CodeBlockVariant Variant { get; set; } = CodeBlockVariant.Default;

    /// <summary>
    /// Gets or sets the block's size. Defaults to <see cref="CodeBlockSize.Default"/>.
    /// </summary>
    [Parameter]
    public CodeBlockSize Size { get; set; } = CodeBlockSize.Default;

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzCodeBlock;

    /// <summary>
    /// Defines the slots available for styling in the RzCodeBlock component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("code-block")]
        public string? Base { get; set; }
    }
}
