using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Skips the current question when it is optional; the question's answer is left out of the submission. Hidden on required questions.
/// </summary>
public partial class QuestionnaireSkip : RzComponent<QuestionnaireSkip.Slots>
{
    [CascadingParameter]
    internal RzQuestionnaire? Questionnaire { get; set; }

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    private bool IsVisible => Questionnaire!.IsSkipVisible;

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Questionnaire is null)
            throw new InvalidOperationException($"{nameof(QuestionnaireSkip)} must be used within an {nameof(RzQuestionnaire)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.QuestionnaireSkip;

    /// <summary>
    /// Defines the slots available for styling in the QuestionnaireSkip component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("questionnaire-skip")]
        public string? Base { get; set; }
    }
}
