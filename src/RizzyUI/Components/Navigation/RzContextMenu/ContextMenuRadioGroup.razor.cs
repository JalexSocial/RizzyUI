using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// Groups <see cref="ContextMenuRadioItem"/>s so that exactly one of them is checked. Choosing a different
/// item raises <c>rz:context-menu:value-change</c> with the group's <see cref="Name"/> and the new value.
/// </summary>
public partial class ContextMenuRadioGroup : RzComponent<ContextMenuRadioGroup.Slots>
{
    /// <summary>
    /// Defines the default styling for the ContextMenuRadioGroup component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: ""
    );

    /// <summary>
    /// Gets or sets the radio items.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the value of the item that starts checked.
    /// </summary>
    [Parameter]
    public string? Value { get; set; }

    /// <summary>
    /// Gets or sets the name reported as <c>group</c> in <c>rz:context-menu:value-change</c>. Defaults to the group's id.
    /// </summary>
    [Parameter]
    public string? Name { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.ContextMenuRadioGroup;

    /// <summary>
    /// Defines the slots available for styling in the ContextMenuRadioGroup component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the group element.
        /// </summary>
        [Slot("context-menu-radio-group")]
        public string? Base { get; set; }
    }
}
