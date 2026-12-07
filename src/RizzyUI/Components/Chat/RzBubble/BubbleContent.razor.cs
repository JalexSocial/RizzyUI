using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// The text of an <see cref="RzBubble"/>. Use <c>AsChild</c> to make the bubble a button or a link; it then gets hover and focus styles.
/// </summary>
public partial class BubbleContent : RzAsChildComponent<BubbleContent.Slots>
{
    /// <summary>
    /// Defines the default styling for the BubbleContent component.
    /// </summary>
    public static readonly TvDescriptor<RzAsChildComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "w-fit max-w-full min-w-0 overflow-hidden rounded-xl border border-transparent px-3 py-2 text-sm leading-relaxed wrap-break-word group-data-[align=end]/bubble:self-end [button]:text-left [button,a]:transition-colors [button,a]:outline-none [button,a]:focus-visible:border-ring [button,a]:focus-visible:ring-3 [button,a]:focus-visible:ring-ring/50"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override RenderFragment? GetAsChildContent() => ChildContent;

    /// <inheritdoc/>
    protected override Dictionary<string, object?> GetComponentAttributes()
    {
        var attributes = new Dictionary<string, object?>(StringComparer.OrdinalIgnoreCase)
        {
            ["data-slot"] = "bubble-content"
        };
        foreach (var (key, value) in CopyAdditionalAttributes())
            attributes[key] = value;

        attributes["id"] = Id;
        attributes["class"] = SlotClasses.GetBase();
        return attributes;
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzAsChildComponent<Slots>, Slots> GetDescriptor() => Theme.BubbleContent;

    /// <summary>
    /// Defines the slots available for styling in the BubbleContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("bubble-content")]
        public string? Base { get; set; }
    }
}
