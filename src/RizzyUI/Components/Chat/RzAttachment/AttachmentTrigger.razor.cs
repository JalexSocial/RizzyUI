using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// An invisible button (or, with <c>AsChild</c>, a link) that covers the whole <see cref="RzAttachment"/>, so clicking anywhere on it opens the file. Give it an accessible name, such as an <c>aria-label</c>.
/// </summary>
public partial class AttachmentTrigger : RzAsChildComponent<AttachmentTrigger.Slots>
{
    /// <summary>
    /// Defines the default styling for the AttachmentTrigger component.
    /// </summary>
    public static readonly TvDescriptor<RzAsChildComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "absolute inset-0 z-10 outline-none"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc/>
    protected override RenderFragment? GetAsChildContent() => ChildContent;

    /// <inheritdoc/>
    protected override Dictionary<string, object?> GetComponentAttributes()
    {
        var attributes = new Dictionary<string, object?>(StringComparer.OrdinalIgnoreCase)
        {
            ["data-slot"] = "attachment-trigger"
        };
        foreach (var (key, value) in CopyAdditionalAttributes())
            attributes[key] = value;

        attributes["id"] = Id;
        attributes["class"] = SlotClasses.GetBase();
        if (!AsChild && !attributes.ContainsKey("type"))
            attributes["type"] = "button";
        return attributes;
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzAsChildComponent<Slots>, Slots> GetDescriptor() => Theme.AttachmentTrigger;

    /// <summary>
    /// Defines the slots available for styling in the AttachmentTrigger component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("attachment-trigger")]
        public string? Base { get; set; }
    }
}
