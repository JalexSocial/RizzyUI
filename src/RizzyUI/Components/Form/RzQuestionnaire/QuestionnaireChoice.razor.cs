using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// An answer to a <see cref="QuestionnaireItem"/>: a <c>&lt;label&gt;</c> around a visually hidden radio button
/// (or checkbox, when the question allows several answers), a drawn indicator, the label text and, when the
/// questionnaire has shortcuts, the shortcut key.
/// </summary>
public partial class QuestionnaireChoice : RzComponent<QuestionnaireChoice.Slots>
{
    [CascadingParameter]
    internal QuestionnaireItem? Item { get; set; }

    [CascadingParameter]
    internal RzQuestionnaire? Questionnaire { get; set; }

    /// <summary>
    /// Gets or sets the answer's label, optionally with a <see cref="QuestionnaireChoiceDescription"/>.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the value submitted for this answer. Required.
    /// </summary>
    [Parameter, EditorRequired]
    public string Value { get; set; } = default!;

    /// <summary>
    /// Gets or sets whether the answer starts picked.
    /// </summary>
    [Parameter]
    public bool Checked { get; set; }

    /// <summary>
    /// Gets or sets whether the answer is disabled. A disabled answer gets no shortcut key.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    private string InputType => Item!.Multiple ? "checkbox" : "radio";

    private string? Shortcut { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "label";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Item is null)
            throw new InvalidOperationException($"{nameof(QuestionnaireChoice)} must be used within a {nameof(QuestionnaireItem)}.");
        if (!Disabled && Questionnaire is not null)
            Shortcut = Questionnaire.ShortcutFor(Item.NextChoiceIndex());
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.QuestionnaireChoice;

    /// <summary>
    /// Defines the slots available for styling in the QuestionnaireChoice component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the label.
        /// </summary>
        [Slot("questionnaire-choice")]
        public string? Base { get; set; }

        /// <summary>
        /// The visually hidden radio button or checkbox, stretched over the choice.
        /// </summary>
        [Slot("questionnaire-choice-input")]
        public string? Input { get; set; }

        /// <summary>
        /// The drawn radio or checkbox.
        /// </summary>
        [Slot("questionnaire-choice-indicator")]
        public string? Indicator { get; set; }

        /// <summary>
        /// The dot of a picked radio answer.
        /// </summary>
        [Slot("questionnaire-choice-indicator-dot")]
        public string? IndicatorDot { get; set; }

        /// <summary>
        /// The check mark of a picked checkbox answer.
        /// </summary>
        [Slot("questionnaire-choice-indicator-check")]
        public string? IndicatorCheck { get; set; }

        /// <summary>
        /// The label text.
        /// </summary>
        [Slot("questionnaire-choice-label")]
        public string? Label { get; set; }

        /// <summary>
        /// The shortcut key badge.
        /// </summary>
        [Slot("questionnaire-choice-shortcut")]
        public string? Shortcut { get; set; }
    }
}
