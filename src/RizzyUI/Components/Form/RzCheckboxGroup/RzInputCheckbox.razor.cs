
// src/RizzyUI/Components/Form/RzCheckboxGroup/RzInputCheckbox.razor.cs
using Microsoft.AspNetCore.Components.Forms;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A standalone checkbox component for binding to a boolean value.
/// </summary>
/// <remarks>
/// The checkbox is a native <c>&lt;input type="checkbox"&gt;</c> drawn with shadcn/ui's checkbox classes: its
/// <c>data-checked:</c> classes match the input's <c>:checked</c> state, so it needs no script. The check mark is
/// the element after the input, inside a wrapper that positions it.
/// </remarks>
public partial class RzInputCheckbox : InputBase<bool, RzInputCheckbox.Slots>
{
    private InputCheckbox? _elem;

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzCheckbox;

    /// <summary>
    /// Defines the slots available for styling in the RzInputCheckbox component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the checkbox input element.
        /// </summary>
        [Slot("checkbox")]
        public string? Base { get; set; }

        /// <summary>
        /// The element around the checkbox, which positions the check mark over it.
        /// </summary>
        [Slot("checkbox-wrapper")]
        public string? Wrapper { get; set; }

        /// <summary>
        /// The check mark, shown while the checkbox is checked.
        /// </summary>
        [Slot("checkbox-indicator")]
        public string? Indicator { get; set; }
    }
}