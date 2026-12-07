using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The row above the code: a <see cref="CodeBlockTitle"/> and, optionally, <see cref="CodeBlockActions"/>.
/// </summary>
public partial class CodeBlockHeader : RzComponent<CodeBlockHeader.Slots>
{
    /// <summary>
    /// Defines the default styling for the CodeBlockHeader component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "flex min-w-0 shrink-0 items-center gap-2 px-4 pt-4 text-muted-foreground group-data-[size=sm]/code-block:px-3 group-data-[size=sm]/code-block:pt-3 group-data-[variant=destructive]/code-block:text-destructive *:has-[>[data-slot=code-block-title]]:min-w-0"
    );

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
