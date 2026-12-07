using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A line between groups of items in a <see cref="ContextMenuContent"/>.
/// </summary>
public partial class ContextMenuSeparator : RzComponent<ContextMenuSeparator.Slots>
{
    /// <summary>
    /// Defines the default styling for the ContextMenuSeparator component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "-mx-1 my-1 h-px bg-border"
    );

    /// <summary>
    /// Gets or sets the content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ContextMenuSeparator;

    /// <summary>
    /// Defines the slots available for styling in the ContextMenuSeparator component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("context-menu-separator")]
        public string? Base { get; set; }
    }
}
