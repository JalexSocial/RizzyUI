using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A second line of text in a <see cref="QuestionnaireChoice"/>.
/// </summary>
public partial class QuestionnaireChoiceDescription : RzComponent<QuestionnaireChoiceDescription.Slots>
{
    /// <summary>
    /// Defines the default styling for the QuestionnaireChoiceDescription component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "text-muted-foreground"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "span";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.QuestionnaireChoiceDescription;

    /// <summary>
    /// Defines the slots available for styling in the QuestionnaireChoiceDescription component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("questionnaire-choice-description")]
        public string? Base { get; set; }
    }
}
