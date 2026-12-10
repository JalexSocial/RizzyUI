using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A group of <see cref="SelectItem"/>s in a <see cref="SelectContent"/>, named by an optional
/// <see cref="SelectLabel"/>.
/// </summary>
public partial class SelectGroup : RzComponent<SelectGroup.Slots>
{
    /// <summary>
    /// Gets or sets the group's label and items.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets the id a <see cref="SelectLabel"/> in this group takes. The script removes the reference when the
    /// group has no label.
    /// </summary>
    internal string LabelId => $"{Id}-label";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SelectGroup;

    /// <summary>
    /// Defines the slots available for styling in the SelectGroup component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The group element.
        /// </summary>
        [Slot("select-group")]
        public string? Base { get; set; }
    }
}
