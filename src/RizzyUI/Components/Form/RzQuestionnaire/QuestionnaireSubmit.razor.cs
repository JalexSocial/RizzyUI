using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Submits the form. Shown on the last question; when a question is unanswered, the questionnaire jumps back to it instead.
/// </summary>
public partial class QuestionnaireSubmit : RzComponent<QuestionnaireSubmit.Slots>
{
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
