using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A quiet line of text in a conversation, like shadcn/ui's Marker: a status ("Thinking"), a date divider or a section heading. Choose the look with <see cref="Variant"/>.
/// </summary>
public partial class RzMarker : RzAsChildComponent<RzMarker.Slots>
{
    /// <summary>
    /// Defines the default styling for the RzMarker component.
    /// </summary>
    public static readonly TvDescriptor<RzAsChildComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "group/marker relative flex min-h-4 w-full items-center gap-2 text-left text-sm text-muted-foreground [&_svg:not([class*='size-'])]:size-4 [a]:underline [a]:underline-offset-3 [a]:hover:text-foreground",
        variants: new()
        {
            [c => ((RzMarker)c).Variant] = new Variant<MarkerVariant, Slots>
            {
                [MarkerVariant.Default] = "",
                [MarkerVariant.Separator] = "before:mr-1 before:h-px before:min-w-0 before:flex-1 before:bg-border after:ml-1 after:h-px after:min-w-0 after:flex-1 after:bg-border",
                [MarkerVariant.Border] = "border-b border-border pb-2"
            }
        }
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the marker's look. Defaults to <see cref="MarkerVariant.Default"/>.
    /// </summary>
    [Parameter]
    public MarkerVariant Variant { get; set; } = MarkerVariant.Default;

    /// <inheritdoc/>
    protected override RenderFragment? GetAsChildContent() => ChildContent;

    /// <inheritdoc/>
    protected override Dictionary<string, object?> GetComponentAttributes()
    {
        var attributes = new Dictionary<string, object?>(StringComparer.OrdinalIgnoreCase)
        {
            ["data-slot"] = "marker"
        };
        foreach (var (key, value) in CopyAdditionalAttributes())
            attributes[key] = value;

        attributes["id"] = Id;
        attributes["class"] = SlotClasses.GetBase();
        attributes["data-variant"] = Variant.ToString().ToLowerInvariant();
        return attributes;
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzAsChildComponent<Slots>, Slots> GetDescriptor() => Theme.RzMarker;

    /// <summary>
    /// Defines the slots available for styling in the RzMarker component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("marker")]
        public string? Base { get; set; }
    }
}
