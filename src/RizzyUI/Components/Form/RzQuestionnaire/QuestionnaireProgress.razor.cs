using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// Shows which question is on screen, such as "Question 2 of 5". It is a <c>role="progressbar"</c> whose value
/// follows the current question and is announced politely when it changes.
/// </summary>
public partial class QuestionnaireProgress : RzComponent<QuestionnaireProgress.Slots>
{
    /// <summary>
    /// Defines the default styling for the QuestionnaireProgress component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "min-h-[1lh] w-fit min-w-[14ch] text-xs font-medium text-muted-foreground tabular-nums"
    );

    /// <summary>
    /// Gets or sets custom content. When null, the text follows <see cref="Format"/>.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the text, with <c>{current}</c> and <c>{total}</c> placeholders. Defaults to the localized
    /// "Question {current} of {total}".
    /// </summary>
    [Parameter]
    public string? Format { get; set; }

    /// <summary>
    /// Gets or sets the accessible name. Defaults to the localized "Questionnaire progress".
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    private string EffectiveFormat => Format ?? Localizer["QuestionnaireProgress.Format"];

    private string EffectiveAriaLabel => AriaLabel ?? Localizer["QuestionnaireProgress.AriaLabel"];

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.QuestionnaireProgress;

    /// <summary>
    /// Defines the slots available for styling in the QuestionnaireProgress component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the progress element.
        /// </summary>
        [Slot("questionnaire-progress")]
        public string? Base { get; set; }
    }
}
