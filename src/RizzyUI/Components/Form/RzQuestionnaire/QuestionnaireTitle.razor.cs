using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The question of a <see cref="QuestionnaireItem"/>, rendered as the fieldset's <c>&lt;legend&gt;</c>.
/// </summary>
public partial class QuestionnaireTitle : RzComponent<QuestionnaireTitle.Slots>
{
    /// <summary>
    /// Defines the default styling for the QuestionnaireTitle component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "text-base font-semibold text-pretty [&:not(:has(~[data-slot=questionnaire-description]))]:mb-5"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "legend";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.QuestionnaireTitle;

    /// <summary>
    /// Defines the slots available for styling in the QuestionnaireTitle component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("questionnaire-title")]
        public string? Base { get; set; }
    }
}
