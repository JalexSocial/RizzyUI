using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// Submits the form. Shown on the last question; when a question is unanswered, the questionnaire jumps back to it instead.
/// </summary>
public partial class QuestionnaireSubmit : RzComponent<QuestionnaireSubmit.Slots>
{
    /// <summary>
    /// Defines the default styling for the QuestionnaireSubmit component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 h-9 gap-1.5 px-2.5 row-start-1 min-h-11 sm:min-h-0 bg-primary text-primary-foreground hover:bg-primary/80 col-start-3 justify-self-end"
    );

    [CascadingParameter]
    internal RzQuestionnaire? Questionnaire { get; set; }

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    private bool IsVisible => Questionnaire!.IsSubmitVisible;

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Questionnaire is null)
            throw new InvalidOperationException($"{nameof(QuestionnaireSubmit)} must be used within an {nameof(RzQuestionnaire)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.QuestionnaireSubmit;

    /// <summary>
    /// Defines the slots available for styling in the QuestionnaireSubmit component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("questionnaire-submit")]
        public string? Base { get; set; }
    }
}
