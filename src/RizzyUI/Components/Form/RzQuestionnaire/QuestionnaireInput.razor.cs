using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A free-text answer to a <see cref="QuestionnaireItem"/>. Its name is the question's name; Enter continues once
/// it has text. Pass <c>placeholder</c>, <c>autocomplete</c> and other input attributes as usual.
/// </summary>
public partial class QuestionnaireInput : RzComponent<QuestionnaireInput.Slots>
{
    [CascadingParameter]
    internal QuestionnaireItem? Item { get; set; }

    /// <summary>
    /// Gets or sets the input type, such as <c>text</c>, <c>email</c>, <c>number</c> or <c>date</c>. Defaults to <c>text</c>.
    /// </summary>
    [Parameter]
    public string Type { get; set; } = "text";

    /// <summary>
    /// Gets or sets the starting value.
    /// </summary>
    [Parameter]
    public string? Value { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "input";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Item is null)
            throw new InvalidOperationException($"{nameof(QuestionnaireInput)} must be used within a {nameof(QuestionnaireItem)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.QuestionnaireInput;

    /// <summary>
    /// Defines the slots available for styling in the QuestionnaireInput component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the input.
        /// </summary>
        [Slot("questionnaire-input")]
        public string? Base { get; set; }

        /// <summary>
        /// The wrapper around the input.
        /// </summary>
        [Slot("questionnaire-input-wrapper")]
        public string? Wrapper { get; set; }
    }
}
