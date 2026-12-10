using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Shows an <see cref="RzSelect"/>'s selected item, or its placeholder while nothing is selected. Inside a
/// <see cref="SelectTrigger"/>.
/// </summary>
public partial class SelectValue : RzComponent<SelectValue.Slots>
{
    /// <summary>
    /// The default styling for the value; the trigger's styles lay it out.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "pointer-events-none"
    );

    /// <summary>
    /// Gets the parent <see cref="RzSelect"/>.
    /// </summary>
    [CascadingParameter]
    protected RzSelect ParentSelect { get; set; } = default!;

    /// <summary>
    /// Gets or sets the selected item's text, rendered by the server before the select's script starts. Without it,
    /// the placeholder shows until the script reads the selected item's text.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "span";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentSelect == null)
        {
            throw new InvalidOperationException($"{nameof(SelectValue)} must be used within an {nameof(RzSelect)}.");
        }
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SelectValue;

    /// <summary>
    /// Defines the slots available for styling in the SelectValue component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The value element.
        /// </summary>
        [Slot("select-value")]
        public string? Base { get; set; }
    }
}
