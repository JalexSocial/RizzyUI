using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A form that asks one question at a time, like shadcn/ui's Questionnaire. Each <see cref="QuestionnaireItem"/>
/// is a fieldset with a title and either <see cref="QuestionnaireChoice"/>s or a <see cref="QuestionnaireInput"/>;
/// <see cref="QuestionnairePrevious"/>, <see cref="QuestionnaireSkip"/>, <see cref="QuestionnaireNext"/> and
/// <see cref="QuestionnaireSubmit"/> move through them. It renders a native <c>&lt;form&gt;</c> (pass
/// <c>action</c>, <c>method</c> or htmx attributes), so the server reads each answer by its question's name.
/// The <c>rzQuestionnaire</c> Alpine component handles the steps, validation and keyboard shortcuts.
/// </summary>
public partial class RzQuestionnaire : RzComponent<RzQuestionnaire.Slots>
{
    /// <summary>
    /// Defines the default styling for the RzQuestionnaire component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "flex w-full min-w-0 flex-col gap-6"
    );

    private readonly List<QuestionnaireItem> _items = [];

    /// <summary>
    /// Gets or sets the progress, questions and buttons.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the name of the question shown first. Defaults to the first question that is not disabled.
    /// </summary>
    [Parameter]
    public string? DefaultItem { get; set; }

    /// <summary>
    /// Gets or sets which keys pick an answer. Defaults to <see cref="QuestionnaireShortcuts.None"/>.
    /// </summary>
    [Parameter]
    public QuestionnaireShortcuts Shortcuts { get; set; } = QuestionnaireShortcuts.None;

    /// <inheritdoc/>
    protected override string DefaultElement => "form";

    private string? ShortcutsName => Shortcuts == QuestionnaireShortcuts.None ? null : Shortcuts.ToString().ToLowerInvariant();

    internal void Register(QuestionnaireItem item)
    {
        if (!item.Disabled) _items.Add(item);
    }

    /// <summary>Whether <paramref name="item"/> is the question shown first.</summary>
    internal bool IsInitiallyActive(QuestionnaireItem item)
    {
        if (item.Disabled) return false;
        if (DefaultItem is not null) return string.Equals(DefaultItem, item.Name, StringComparison.Ordinal);
        return _items.Count > 0 && ReferenceEquals(_items[0], item);
    }

    private int ActiveIndex
    {
        get
        {
            var index = _items.FindIndex(IsInitiallyActive);
            return index < 0 ? 0 : index;
        }
    }

    private QuestionnaireItem? ActiveItem => _items.Count == 0 ? null : _items[ActiveIndex];

    internal bool IsPreviousVisible => _items.Count > 1 && ActiveIndex > 0;

    internal bool IsSkipVisible => ActiveItem is { Required: false };

    internal bool IsNextVisible => _items.Count > 1 && ActiveIndex < _items.Count - 1;

    internal bool IsSubmitVisible => ActiveIndex >= _items.Count - 1;

    /// <summary>The shortcut key for the choice at <paramref name="index"/>, or null.</summary>
    internal string? ShortcutFor(int index) => Shortcuts switch
    {
        QuestionnaireShortcuts.Letters when index < 26 => ((char)('A' + index)).ToString(),
        QuestionnaireShortcuts.Numbers when index < 9 => (index + 1).ToString(System.Globalization.CultureInfo.InvariantCulture),
        _ => null
    };

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzQuestionnaire;

    /// <summary>
    /// Defines the slots available for styling in the RzQuestionnaire component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the form.
        /// </summary>
        [Slot("questionnaire")]
        public string? Base { get; set; }
    }
}
