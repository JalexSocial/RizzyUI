using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The message shown when a question is left unanswered. It stays hidden until validation fails, then becomes an alert. Defaults to "Choose an answer to continue." for a required question and "Choose an answer or skip this question." for an optional one.
/// </summary>
public partial class QuestionnaireError : RzComponent<QuestionnaireError.Slots>
{
    /// <summary>
    /// Defines the default styling for the QuestionnaireError component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "text-sm text-destructive"
    );

    [CascadingParameter]
    internal QuestionnaireItem? Item { get; set; }

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "p";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Item is null)
            throw new InvalidOperationException($"{nameof(QuestionnaireError)} must be used within a {nameof(QuestionnaireItem)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.QuestionnaireError;

    /// <summary>
    /// Defines the slots available for styling in the QuestionnaireError component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("questionnaire-error")]
        public string? Base { get; set; }
    }
}
