using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The text of an <see cref="RzBubble"/>. Use <c>AsChild</c> to make the bubble a button or a link; it then gets hover and focus styles.
/// </summary>
public partial class BubbleContent : RzAsChildComponent<BubbleContent.Slots>
{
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
