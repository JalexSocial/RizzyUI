using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A button that copies a code block's code to the clipboard. It copies <see cref="Value"/> when set, otherwise
/// the text of the nearest <see cref="CodeBlockContent"/>. After a copy it shows a check mark, changes its label
/// to "Copied" for two seconds, announces "Copied" through a polite live region, and raises
/// <c>rz:code-block:copy</c>.
/// </summary>
public partial class CodeBlockCopyButton : RzComponent<CodeBlockCopyButton.Slots>
{
    /// <summary>
    /// Defines the default styling for the CodeBlockCopyButton component (a ghost, extra-small icon button).
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "group/button inline-flex size-6 shrink-0 items-center justify-center rounded-[min(var(--radius-md),8px)] border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 dark:hover:bg-muted/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3",
        slots: new()
        {
            [s => s.CopyIcon] = "in-data-copied:hidden",
            [s => s.CopiedIcon] = "hidden in-data-copied:block",
            [s => s.Status] = "sr-only"
        }
    );

    /// <summary>
    /// Gets or sets the text to copy. When null, the button copies the text of the nearest code block.
    /// </summary>
    [Parameter]
    public string? Value { get; set; }

    /// <summary>
    /// Gets or sets the button's accessible label. Defaults to the localized "Copy".
    /// </summary>
    [Parameter]
    public string? CopyLabel { get; set; }

    /// <summary>
    /// Gets or sets the label and announcement after a copy. Defaults to the localized "Copied".
    /// </summary>
    [Parameter]
    public string? CopiedLabel { get; set; }

    /// <summary>
    /// Gets or sets how long, in milliseconds, the copied state lasts. Defaults to 2000.
    /// </summary>
    [Parameter]
    public int FeedbackDuration { get; set; } = 2000;

    private string EffectiveCopyLabel => CopyLabel ?? Localizer["CodeBlockCopyButton.CopyLabel"];

    private string EffectiveCopiedLabel => CopiedLabel ?? Localizer["CodeBlockCopyButton.CopiedLabel"];

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.CodeBlockCopyButton;

    /// <summary>
    /// Defines the slots available for styling in the CodeBlockCopyButton component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the button.
        /// </summary>
        [Slot("code-block-copy-button")]
        public string? Base { get; set; }

        /// <summary>
        /// The copy icon, shown until a copy succeeds.
        /// </summary>
        [Slot("code-block-copy-icon")]
        public string? CopyIcon { get; set; }

        /// <summary>
        /// The check icon, shown after a copy.
        /// </summary>
        [Slot("code-block-copied-icon")]
        public string? CopiedIcon { get; set; }

        /// <summary>
        /// The visually hidden live region that announces a copy.
        /// </summary>
        [Slot("code-block-copy-status")]
        public string? Status { get; set; }
    }
}
