using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// A submenu inside a <see cref="ContextMenuContent"/>. It holds a <see cref="ContextMenuSubTrigger"/> and a
/// <see cref="ContextMenuSubContent"/>; the submenu opens when the pointer rests on the trigger, or with
/// ArrowRight, Enter or Space from the keyboard.
/// </summary>
public partial class ContextMenuSub : RzComponent<ContextMenuSub.Slots>
{
    /// <summary>
    /// Defines the default styling for the ContextMenuSub component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "contents"
    );

    [CascadingParameter]
    internal RzContextMenu? Menu { get; set; }

    /// <summary>
    /// Gets or sets the sub trigger and sub content.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>The id of the sub trigger.</summary>
    internal string TriggerId => $"{Id}-trigger";

    /// <summary>The id of the sub content.</summary>
    internal string ContentId => $"{Id}-content";

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (Menu is null)
            throw new InvalidOperationException($"{nameof(ContextMenuSub)} must be used within an {nameof(RzContextMenu)}.");
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ContextMenuSub;

    /// <summary>
    /// Defines the slots available for styling in the ContextMenuSub component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element.
        /// </summary>
        [Slot("context-menu-sub")]
        public string? Base { get; set; }
    }
}
