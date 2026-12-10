using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Checks that the current question is answered (or skipped) and moves to the next one. Hidden on the last question.
/// </summary>
public partial class QuestionnaireNext : RzComponent<QuestionnaireNext.Slots>
{
    [CascadingParameter]
    internal RzQuestionnaire? Questionnaire { get; set; }

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    private bool IsVisible => Questionnaire!.IsNextVisible;

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Questionnaire is null)
            throw new InvalidOperationException($"{nameof(QuestionnaireNext)} must be used within an {nameof(RzQuestionnaire)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.QuestionnaireNext;

    /// <summary>
    /// Defines the slots available for styling in the QuestionnaireNext component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("questionnaire-next")]
        public string? Base { get; set; }
    }
}
