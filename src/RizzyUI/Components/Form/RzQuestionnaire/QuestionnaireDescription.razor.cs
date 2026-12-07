using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// Help text under a <see cref="QuestionnaireTitle"/>. The question's fieldset is described by it.
/// </summary>
public partial class QuestionnaireDescription : RzComponent<QuestionnaireDescription.Slots>
{
    /// <summary>
    /// Defines the default styling for the QuestionnaireDescription component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "text-sm text-pretty text-muted-foreground"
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
            throw new InvalidOperationException($"{nameof(QuestionnaireDescription)} must be used within a {nameof(QuestionnaireItem)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.QuestionnaireDescription;

    /// <summary>
    /// Defines the slots available for styling in the QuestionnaireDescription component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("questionnaire-description")]
        public string? Base { get; set; }
    }
}
