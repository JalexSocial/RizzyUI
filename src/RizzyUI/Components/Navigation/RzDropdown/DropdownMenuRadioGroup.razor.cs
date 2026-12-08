using Microsoft.AspNetCore.Components;
using TailwindVariants.NET;

namespace RizzyUI;

/// <summary>
/// Groups <see cref="DropdownMenuRadioItem"/>s so that exactly one of them is checked. Choosing a different
/// item raises <c>rz:dropdown-menu:value-change</c> with the group's <see cref="Name"/> and the new value.
/// </summary>
public partial class DropdownMenuRadioGroup : RzComponent<DropdownMenuRadioGroup.Slots>
{
    /// <summary>
    /// Defines the default styling for the DropdownMenuRadioGroup component.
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
    /// Gets or sets the name reported as <c>group</c> in <c>rz:dropdown-menu:value-change</c>. Defaults to the group's id.
    /// </summary>
    [Parameter]
    public string? Name { get; set; }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.DropdownMenuRadioGroup;

    /// <summary>
    /// Defines the slots available for styling in the DropdownMenuRadioGroup component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the group element.
        /// </summary>
        [Slot("dropdown-menu-radio-group")]
        public string? Base { get; set; }
    }
}
