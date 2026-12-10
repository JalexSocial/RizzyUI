using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// The label of a <see cref="SelectGroup"/>, which names the group for assistive technology.
/// </summary>
public partial class SelectLabel : RzComponent<SelectLabel.Slots>
{
    /// <summary>
    /// Gets the group this label names, if any.
    /// </summary>
    [CascadingParameter]
    protected SelectGroup? ParentGroup { get; set; }

    /// <summary>
    /// Gets or sets the label text.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SelectLabel;

    /// <summary>
    /// Defines the slots available for styling in the SelectLabel component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The label element.
        /// </summary>
        [Slot("select-label")]
        public string? Base { get; set; }
    }
}
