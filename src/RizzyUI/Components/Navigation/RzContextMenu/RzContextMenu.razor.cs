using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A menu that opens at the pointer when the user right-clicks an area, like shadcn/ui's Context Menu.
/// Place a <see cref="ContextMenuTrigger"/> (the area that responds to a right-click, a long press or the
/// ContextMenu key) and a <see cref="ContextMenuContent"/> inside it. The <c>rzContextMenu</c> Alpine
/// component positions the menu with Floating UI and implements the WAI-ARIA menu keyboard pattern.
/// </summary>
public partial class RzContextMenu : RzComponent<RzContextMenu.Slots>
{
    /// <summary>
    /// Defines the default styling for the RzContextMenu component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "contents"
    );

    /// <summary>
    /// Gets or sets the trigger and content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>The id of the menu content.</summary>
    internal string ContentId => $"{Id}-content";

    /// <summary>The id of the trigger, or the id of an AsChild trigger's own child.</summary>
    internal string TriggerId => AsChildTriggerId ?? $"{Id}-trigger";

    /// <summary>The id an AsChild trigger's child declared (D-26).</summary>
    internal string? AsChildTriggerId { get; set; }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzContextMenu;

    /// <summary>
    /// Defines the slots available for styling in the RzContextMenu component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("context-menu")]
        public string? Base { get; set; }
    }
}
