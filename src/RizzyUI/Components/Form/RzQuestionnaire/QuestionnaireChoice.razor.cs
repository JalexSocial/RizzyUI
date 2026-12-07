using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// An answer to a <see cref="QuestionnaireItem"/>: a <c>&lt;label&gt;</c> around a visually hidden radio button
/// (or checkbox, when the question allows several answers), a drawn indicator, the label text and, when the
/// questionnaire has shortcuts, the shortcut key.
/// </summary>
public partial class QuestionnaireChoice : RzComponent<QuestionnaireChoice.Slots>
{
    /// <summary>
    /// Defines the default styling for the QuestionnaireChoice component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "group/questionnaire-choice relative flex min-h-11 cursor-pointer items-start gap-3 rounded-md border border-input bg-transparent px-4 py-3.5 text-start text-sm shadow-xs transition-colors outline-none select-none hover:bg-muted/50 has-[>input:focus-visible]:border-ring has-[>input:focus-visible]:ring-3 has-[>input:focus-visible]:ring-ring/50 data-invalid:border-destructive dark:bg-input/20 data-checked:border-primary/40 data-checked:bg-muted dark:data-checked:bg-muted data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
        slots: new()
        {
            [s => s.Input] = "absolute inset-0 z-10 size-full cursor-pointer opacity-0",
            [s => s.Indicator] = "pointer-events-none relative flex size-4 shrink-0 translate-y-[--spacing(0.45)] items-center justify-center rounded-[4px] border border-input group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5 group-data-[type=radio]/questionnaire-choice:rounded-full group-data-checked/questionnaire-choice:border-primary group-data-checked/questionnaire-choice:bg-primary group-data-checked/questionnaire-choice:text-primary-foreground dark:bg-input/30 dark:group-data-checked/questionnaire-choice:bg-primary",
            [s => s.IndicatorDot] = "hidden size-2 rounded-full bg-primary-foreground group-data-[type=checkbox]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block",
            [s => s.IndicatorCheck] = "hidden size-3.5 group-data-[type=radio]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block",
            [s => s.Label] = "flex min-w-0 flex-1 flex-col gap-1 leading-snug",
            [s => s.Shortcut] = "pointer-events-none ms-auto hidden size-5 shrink-0 translate-y-[--spacing(0.45)] items-center justify-center rounded-md border border-input bg-background font-mono text-[0.625rem] leading-none font-medium text-muted-foreground shadow-xs group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5 group-data-[shortcut]/questionnaire-choice:inline-flex"
        }
    );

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
