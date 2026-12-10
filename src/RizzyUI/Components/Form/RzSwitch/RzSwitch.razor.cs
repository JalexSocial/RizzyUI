
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A control that allows the user to toggle between checked and unchecked states.
/// </summary>
/// <remarks>
/// The track is a native checkbox input with <c>role="switch"</c>, drawn with shadcn/ui's switch classes; the thumb
/// is the element after it. Their <c>data-checked:</c> classes match the input's <c>:checked</c> state, so the
/// switch needs no script.
/// </remarks>
public partial class RzSwitch : InputBase<bool, RzSwitchSlots>, IHasRzSwitchStylingProperties
{
    /// <summary>
    /// Gets or sets an accessible label for a switch that has no visible label. Prefer a visible
    /// label (<c>FieldLabel</c> or <c>&lt;label for&gt;</c>): an <c>aria-label</c> replaces it for
    /// screen readers, which is why none is rendered by default.
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    /// <summary>
    /// Gets or sets the switch's size. <see cref="Size.Small"/> and <see cref="Size.ExtraSmall"/> make a smaller
    /// switch (rendered as <c>data-size="sm"</c>); every other size is the default switch.
    /// </summary>
    [Parameter]
    public Size Size { get; set; } = Size.Medium;

    /// <summary>
    /// Gets the size name rendered as <c>data-size</c>, in shadcn/ui's terms: <c>sm</c> or <c>default</c>.
    /// </summary>
    public string DataSize => Size is Size.Small or Size.ExtraSmall ? "sm" : "default";

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<RzSwitchSlots>, RzSwitchSlots> GetDescriptor() => Theme.RzSwitch;
}