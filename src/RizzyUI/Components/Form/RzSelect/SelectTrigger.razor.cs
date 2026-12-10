using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The button that opens an <see cref="RzSelect"/>'s list and shows its value, usually through a
/// <see cref="SelectValue"/>. It has the <c>combobox</c> role and keeps focus while the list is open.
/// </summary>
public partial class SelectTrigger : RzComponent<SelectTrigger.Slots>
{
    /// <summary>
    /// Gets the parent <see cref="RzSelect"/>.
    /// </summary>
    [CascadingParameter]
    protected RzSelect ParentSelect { get; set; } = default!;

    /// <summary>
    /// Gets or sets the trigger's content, usually a <see cref="SelectValue"/>.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the trigger's size: <see cref="Size.Small"/> and <see cref="Size.ExtraSmall"/> render the small
    /// trigger, any other size the default one.
    /// </summary>
    [Parameter]
    public Size Size { get; set; } = Size.Medium;

    /// <summary>
    /// Gets the <c>data-size</c> value the styles read: <c>sm</c> or <c>default</c>.
    /// </summary>
    protected string DataSize => Size is Size.Small or Size.ExtraSmall ? "sm" : "default";

    /// <summary>
    /// Gets the trigger's id: the caller's, or one derived from the select's.
    /// </summary>
    protected string EffectiveId => HasExplicitId ? Id : ParentSelect.TriggerId;

    /// <inheritdoc/>
    protected override void OnInitialized()
    {
        base.OnInitialized();
        if (ParentSelect == null)
        {
            throw new InvalidOperationException($"{nameof(SelectTrigger)} must be used within an {nameof(RzSelect)}.");
        }
    }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SelectTrigger;

    /// <summary>
    /// Defines the slots available for styling in the SelectTrigger component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The trigger button.
        /// </summary>
        [Slot("select-trigger")]
        public string? Base { get; set; }

        /// <summary>
        /// The chevron icon.
        /// </summary>
        [Slot("select-trigger-icon")]
        public string? Icon { get; set; }
    }
}
