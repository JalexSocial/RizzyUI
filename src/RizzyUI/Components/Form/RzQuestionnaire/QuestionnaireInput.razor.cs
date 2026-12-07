using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A free-text answer to a <see cref="QuestionnaireItem"/>. Its name is the question's name; Enter continues once
/// it has text. Pass <c>placeholder</c>, <c>autocomplete</c> and other input attributes as usual.
/// </summary>
public partial class QuestionnaireInput : RzComponent<QuestionnaireInput.Slots>
{
    /// <summary>
    /// Defines the default styling for the QuestionnaireInput component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "h-9 min-h-11 w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 py-1 text-base shadow-xs transition-[color,box-shadow,background-color] outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 sm:min-h-0 md:text-sm dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        slots: new()
        {
            [s => s.Wrapper] = "group/questionnaire-input relative w-full min-w-0"
        }
    );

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
