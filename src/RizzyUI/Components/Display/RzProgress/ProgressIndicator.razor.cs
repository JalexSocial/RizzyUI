using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The filled part of an <see cref="RzProgress"/>. <see cref="RzProgress"/> renders one by default;
/// add it yourself to style the bar per instance (<c>class="bg-success"</c>). Its position is set
/// with the CSS <c>translate</c> property by the progress bar's runtime, so it needs no width.
/// </summary>
public partial class ProgressIndicator : RzComponent<ProgressIndicator.Slots>
{
    /// <summary> The progress bar this indicator belongs to. </summary>
    [CascadingParameter]
    public RzProgress? ParentProgress { get; set; }

    /// <summary> The bar color from the parent's <see cref="RzProgress.Variant"/>. </summary>
    public StatusColor Variant => ParentProgress?.Variant ?? StatusColor.Primary;

    /// <inheritdoc />
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentProgress is null)
            throw new InvalidOperationException($"{nameof(ProgressIndicator)} must be used inside {nameof(RzProgress)}.");
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ProgressIndicator;

    /// <summary>
    /// Defines the slots available for styling in the ProgressIndicator component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The indicator element.
        /// </summary>
        [Slot("progress-indicator")]
        public string? Base { get; set; }
    }
}
