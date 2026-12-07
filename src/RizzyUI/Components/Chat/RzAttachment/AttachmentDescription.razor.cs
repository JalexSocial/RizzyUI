using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A second line under an <see cref="AttachmentTitle"/>, such as the file size or an error message.
/// </summary>
public partial class AttachmentDescription : RzComponent<AttachmentDescription.Slots>
{
    /// <summary>
    /// Defines the default styling for the AttachmentDescription component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "mt-0.5 block min-w-0 truncate text-xs text-muted-foreground group-data-[state=error]/attachment:text-destructive/80 max-w-full"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override string DefaultElement => "span";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.AttachmentDescription;

    /// <summary>
    /// Defines the slots available for styling in the AttachmentDescription component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("attachment-description")]
        public string? Base { get; set; }
    }
}
