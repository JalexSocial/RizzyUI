using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The element that opens an <see cref="RzHoverCard"/> when a pointer rests on it or it receives keyboard
/// focus. Renders an <c>&lt;a&gt;</c> (pass <c>href</c>), or merges its behavior onto a child element with
/// <c>AsChild</c>.
/// </summary>
public partial class HoverCardTrigger : RzAsChildComponent<HoverCardTrigger.Slots>
{
    /// <summary>
    /// Defines the default styling for the HoverCardTrigger component.
    /// </summary>
    public static readonly TvDescriptor<RzAsChildComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: ""
    );

    [CascadingParameter]
    private RzHoverCard? ParentHoverCard { get; set; }

    /// <summary>
    /// Gets or sets the trigger's content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "a";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentHoverCard is null)
            throw new InvalidOperationException($"{nameof(HoverCardTrigger)} must be used within an {nameof(RzHoverCard)}.");

        // D-26: a child with its own id keeps it.
        if (AsChild && ChildRootId(ChildContent) is { } childId)
            ParentHoverCard.AsChildTriggerId = childId;
    }

    /// <inheritdoc/>
    protected override RenderFragment? GetAsChildContent() => ChildContent;

    /// <inheritdoc/>
    protected override Dictionary<string, object?> GetComponentAttributes()
    {
        var attributes = new Dictionary<string, object?>(CopyAdditionalAttributes(), StringComparer.OrdinalIgnoreCase)
        {
            ["id"] = ParentHoverCard!.TriggerId,
            ["class"] = AsChild ? null : NullIfEmpty(SlotClasses.GetBase()),
            ["data-slot"] = "hover-card-trigger",
            ["data-hover-card-trigger"] = "",
            ["data-state"] = ParentHoverCard.DefaultOpen ? "open" : "closed"
        };
        return attributes;
    }

    private static string? NullIfEmpty(string? value) => string.IsNullOrWhiteSpace(value) ? null : value;

    /// <inheritdoc/>
    protected override TvDescriptor<RzAsChildComponent<Slots>, Slots> GetDescriptor() => Theme.HoverCardTrigger;

    /// <summary>
    /// Defines the slots available for styling in the HoverCardTrigger component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the trigger element.
        /// </summary>
        [Slot("hover-card-trigger")]
        public string? Base { get; set; }
    }
}
