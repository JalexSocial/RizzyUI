using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The title of a code block, such as a file name, with an optional leading icon.
/// </summary>
public partial class CodeBlockTitle : RzComponent<CodeBlockTitle.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.CodeBlockTitle;

    /// <summary>
    /// Defines the slots available for styling in the CodeBlockTitle component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("code-block-title")]
        public string? Base { get; set; }
    }
}
