using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// One line of code in a <see cref="CodeBlockContent"/>. Use <see cref="Variant"/> to mark a line as added,
/// removed or highlighted, as in a diff. An empty line keeps a newline, so copying a selection keeps blank lines.
/// </summary>
public partial class CodeBlockLine : RzComponent<CodeBlockLine.Slots>
{
    /// <summary>
    /// Defines the default styling for the CodeBlockLine component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "relative -mx-4 block min-h-lh px-4 group-data-[size=sm]/code-block:-mx-3 group-data-[size=sm]/code-block:px-3 before:min-w-6 before:text-end before:text-muted-foreground after:absolute after:start-1 after:top-0 after:text-muted-foreground after:select-none in-data-numbered:col-span-2 in-data-numbered:grid in-data-numbered:grid-cols-subgrid in-data-numbered:gap-x-3 in-data-numbered:[counter-increment:line] in-data-numbered:before:content-[counter(line)] in-data-numbered:before:select-none in-data-numbered:supports-[content:counter(line)_/_'']:before:content-[counter(line)_/_''] in-data-numbered:data-line:before:content-[attr(data-line)] in-data-numbered:data-line:supports-[content:counter(line)_/_'']:before:content-[attr(data-line)_/_'']",
        slots: new()
        {
            [s => s.Content] = "min-w-0"
        },
        variants: new()
        {
            [c => ((CodeBlockLine)c).Variant] = new Variant<CodeBlockLineVariant, Slots>
            {
                [CodeBlockLineVariant.Default] = "",
                [CodeBlockLineVariant.Added] = "bg-muted after:content-['+']",
                [CodeBlockLineVariant.Removed] = "bg-destructive/10 after:text-destructive after:content-['−']",
                [CodeBlockLineVariant.Highlighted] = "bg-muted"
            }
        }
    );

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
