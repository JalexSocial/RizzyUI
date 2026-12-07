using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The code of an <see cref="RzCodeBlock"/>, in a focusable, scrollable <c>&lt;pre&gt;</c>. Pass the code as a
/// string in <see cref="Code"/>, or compose it from <see cref="CodeBlockLine"/>s in the child content to mark
/// added, removed or highlighted lines. Long lines scroll sideways unless <see cref="Wrap"/> is set.
/// </summary>
public partial class CodeBlockContent : RzComponent<CodeBlockContent.Slots>
{
    /// <summary>
    /// Defines the default styling for the CodeBlockContent component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "min-h-0 min-w-0 scroll-fade-x scrollbar-thin overflow-auto px-4 py-4 text-start font-mono leading-relaxed outline-none [counter-reset:line] group-has-data-[slot=code-block-footer]/code-block:pb-2 group-has-data-[slot=code-block-header]/code-block:pt-2 group-data-[size=sm]/code-block:px-3 group-data-[size=sm]/code-block:py-3 group-data-[size=sm]/code-block:group-has-data-[slot=code-block-header]/code-block:pt-1.5 data-wrap:scroll-fade-y data-wrap:wrap-anywhere data-wrap:whitespace-pre-wrap",
        slots: new()
        {
            [s => s.Code] = "grid min-h-lh min-w-max content-start in-data-numbered:grid-cols-[auto_1fr] in-data-wrap:min-w-0"
        }
    );

    /// <summary>
    /// Gets or sets the code as plain text. When set, it is rendered instead of <see cref="ChildContent"/>.
    /// </summary>
    [Parameter]
    public string? Code { get; set; }

    /// <summary>
    /// Gets or sets the code as markup, such as <see cref="CodeBlockLine"/>s. Used when <see cref="Code"/> is null.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets whether long lines wrap instead of scrolling sideways.
    /// </summary>
    [Parameter]
    public bool Wrap { get; set; }

    /// <summary>
    /// Gets or sets whether line numbers are shown in a gutter. The numbers are not copied with a selection
    /// and are not read by screen readers.
    /// </summary>
    [Parameter]
    public bool LineNumbers { get; set; }

    /// <summary>
    /// Gets or sets the number of the first line of <see cref="Code"/>. Defaults to 1.
    /// </summary>
    [Parameter]
    public int StartLine { get; set; } = 1;

    /// <inheritdoc/>
    protected override string DefaultElement => "pre";

    private RenderFragment RenderCode() => builder =>
    {
        if (Code is null)
        {
            builder.AddContent(0, ChildContent);
            return;
        }

        if (!LineNumbers)
        {
            builder.AddContent(1, Code);
            return;
        }

        var lines = Code.Replace("\r\n", "\n").TrimEnd('\n').Split('\n');
        for (var i = 0; i < lines.Length; i++)
        {
            var line = lines[i];
            builder.OpenComponent<CodeBlockLine>(2);
            builder.SetKey(i);
            builder.AddComponentParameter(3, nameof(CodeBlockLine.LineNumber), StartLine + i);
            builder.AddComponentParameter(4, nameof(CodeBlockLine.ChildContent), (RenderFragment)(b => b.AddContent(0, line)));
            builder.CloseComponent();
        }
    };

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.CodeBlockContent;

    /// <summary>
    /// Defines the slots available for styling in the CodeBlockContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the <c>&lt;pre&gt;</c> element.
        /// </summary>
        [Slot("code-block-content")]
        public string? Base { get; set; }

        /// <summary>
        /// The <c>&lt;code&gt;</c> element that holds the lines.
        /// </summary>
        [Slot("code-block-code")]
        public string? Code { get; set; }
    }
}
