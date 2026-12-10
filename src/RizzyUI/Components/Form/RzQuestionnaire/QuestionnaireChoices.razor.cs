using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The list of <see cref="QuestionnaireChoice"/>s of a question.
/// </summary>
public partial class QuestionnaireChoices : RzComponent<QuestionnaireChoices.Slots>
{
    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.QuestionnaireChoices;

    /// <summary>
    /// Defines the slots available for styling in the QuestionnaireChoices component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("questionnaire-choices")]
        public string? Base { get; set; }
    }
}
