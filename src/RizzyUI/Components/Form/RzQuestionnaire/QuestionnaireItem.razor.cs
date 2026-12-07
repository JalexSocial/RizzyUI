using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// One question of an <see cref="RzQuestionnaire"/>: a <c>&lt;fieldset&gt;</c> with a <see cref="QuestionnaireTitle"/>,
/// an optional <see cref="QuestionnaireDescription"/>, the answers and a <see cref="QuestionnaireError"/>. Only the
/// current question is shown; the others are hidden and inert.
/// </summary>
public partial class QuestionnaireItem : RzComponent<QuestionnaireItem.Slots>
{
    /// <summary>
    /// Defines the default styling for the QuestionnaireItem component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "flex min-w-0 flex-col gap-5 border-0 p-0 outline-none"
    );

    private int _choiceCount;

    [CascadingParameter]
    internal RzQuestionnaire? Questionnaire { get; set; }

    /// <summary>
    /// Gets or sets the question's title, answers and error.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the question's name, which is also the form field name of its answers. Required and unique.
    /// </summary>
    [Parameter, EditorRequired]
    public string Name { get; set; } = default!;

    /// <summary>
    /// Gets or sets whether the question must be answered. A required question cannot be skipped.
    /// </summary>
    [Parameter]
    public bool Required { get; set; }

    /// <summary>
    /// Gets or sets whether several choices can be picked (checkboxes) instead of one (radio buttons).
    /// </summary>
    [Parameter]
    public bool Multiple { get; set; }

    /// <summary>
    /// Gets or sets whether the question is disabled. A disabled question is left out of the steps and the progress.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    /// <summary>
    /// Gets or sets whether the question starts invalid, for example after server-side validation. It shows its
    /// <see cref="QuestionnaireError"/> and blocks submitting until the page is rendered again.
    /// </summary>
    [Parameter]
    public bool Invalid { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "fieldset";

    internal bool IsActive => Questionnaire!.IsInitiallyActive(this);

    /// <summary>Hands out the next shortcut position to an enabled choice.</summary>
    internal int NextChoiceIndex() => _choiceCount++;

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Questionnaire is null)
            throw new InvalidOperationException($"{nameof(QuestionnaireItem)} must be used within an {nameof(RzQuestionnaire)}.");
        Questionnaire.Register(this);
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.QuestionnaireItem;

    /// <summary>
    /// Defines the slots available for styling in the QuestionnaireItem component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the fieldset.
        /// </summary>
        [Slot("questionnaire-item")]
        public string? Base { get; set; }
    }
}
