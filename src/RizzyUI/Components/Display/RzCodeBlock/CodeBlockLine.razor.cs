using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// One line of code in a <see cref="CodeBlockContent"/>. Use <see cref="Variant"/> to mark a line as added,
/// removed or highlighted, as in a diff. An empty line keeps a newline, so copying a selection keeps blank lines.
/// </summary>
public partial class CodeBlockLine : RzComponent<CodeBlockLine.Slots>
{
    /// <summary>
    /// Gets or sets the line's code. An empty line can leave it null.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets how the line is marked. Defaults to <see cref="CodeBlockLineVariant.Default"/>.
    /// </summary>
    [Parameter]
    public CodeBlockLineVariant Variant { get; set; } = CodeBlockLineVariant.Default;

    /// <summary>
    /// Gets or sets the number shown in the gutter when line numbers are on. When null, lines are counted from 1.
    /// </summary>
    [Parameter]
    public int? LineNumber { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "span";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.CodeBlockLine;

    /// <summary>
    /// Defines the slots available for styling in the CodeBlockLine component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the line element.
        /// </summary>
        [Slot("code-block-line")]
        public string? Base { get; set; }

        /// <summary>
        /// The element that holds the line's code.
        /// </summary>
        [Slot("code-block-line-content")]
        public string? Content { get; set; }
    }
}
