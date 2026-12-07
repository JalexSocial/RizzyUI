using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// Groups related items in a <see cref="ContextMenuContent"/>.
/// </summary>
public partial class ContextMenuGroup : RzComponent<ContextMenuGroup.Slots>
{
    /// <summary>
    /// Defines the default styling for the ContextMenuGroup component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: ""
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ContextMenuGroup;

    /// <summary>
    /// Defines the slots available for styling in the ContextMenuGroup component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("context-menu-group")]
        public string? Base { get; set; }
    }
}
