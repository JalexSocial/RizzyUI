using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The popup list of an <see cref="RzSelect"/> (<c>role="listbox"</c>), holding <see cref="SelectGroup"/>s of
/// <see cref="SelectItem"/>s. It is moved to the end of <c>&lt;body&gt;</c> and placed below the trigger, or above
/// it when there is no room, at least as wide as the trigger.
/// </summary>
public partial class SelectContent : RzComponent<SelectContent.Slots>
{
    /// <summary>
    /// Gets the parent <see cref="RzSelect"/>.
    /// </summary>
    [CascadingParameter]
    protected RzSelect ParentSelect { get; set; } = default!;

    /// <summary>
    /// Gets or sets the list's content: groups, labels, items and separators.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentSelect == null)
        {
            throw new InvalidOperationException($"{nameof(SelectContent)} must be used within an {nameof(RzSelect)}.");
        }
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SelectContent;

    /// <summary>
    /// Defines the slots available for styling in the SelectContent component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The popup.
        /// </summary>
        [Slot("select-content")]
        public string? Base { get; set; }

        /// <summary>
        /// The inner wrapper, at least as wide as the trigger.
        /// </summary>
        [Slot("select-viewport")]
        public string? Viewport { get; set; }

        /// <summary>
        /// The button at the top of a list that scrolls, which scrolls it up while the pointer is over it.
        /// </summary>
        [Slot("select-scroll-up-button")]
        public string? ScrollUpButton { get; set; }

        /// <summary>
        /// The button at the bottom of a list that scrolls, which scrolls it down while the pointer is over it.
        /// </summary>
        [Slot("select-scroll-down-button")]
        public string? ScrollDownButton { get; set; }
    }
}
