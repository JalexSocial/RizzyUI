using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The row of navigation buttons: <see cref="QuestionnairePrevious"/> on the left, <see cref="QuestionnaireSkip"/> and <see cref="QuestionnaireNext"/> or <see cref="QuestionnaireSubmit"/> on the right.
/// </summary>
public partial class QuestionnaireActions : RzComponent<QuestionnaireActions.Slots>
{
    /// <summary>
    /// Defines the default styling for the QuestionnaireActions component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "grid min-h-11 w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 sm:min-h-9"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.QuestionnaireActions;

    /// <summary>
    /// Defines the slots available for styling in the QuestionnaireActions component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("questionnaire-actions")]
        public string? Base { get; set; }
    }
}
