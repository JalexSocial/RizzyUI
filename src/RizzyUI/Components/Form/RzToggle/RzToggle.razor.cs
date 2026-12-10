using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// A two-state button that can be toggled on or off.
/// </summary>
public partial class RzToggle : RzComponent<RzToggle.Slots>
{
    /// <summary>
    /// Gets or sets the content displayed inside the toggle.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets the visual variant of the toggle.
    /// </summary>
    [Parameter]
    public ToggleVariant Variant { get; set; } = ToggleVariant.Default;

    /// <summary>
    /// Gets or sets the size of the toggle.
    /// </summary>
    [Parameter]
    public ToggleSize Size { get; set; } = ToggleSize.Default;

    /// <summary>
    /// Gets or sets whether the toggle is currently pressed in controlled mode.
    /// </summary>
    [Parameter]
    public bool? Pressed { get; set; }

    /// <summary>
    /// Gets or sets the initial pressed state for uncontrolled mode.
    /// </summary>
    [Parameter]
    public bool DefaultPressed { get; set; }

    /// <summary>
    /// Gets or sets whether the toggle is disabled.
    /// </summary>
    [Parameter]
    public bool Disabled { get; set; }

    /// <summary>
    /// Gets or sets a form field name. When set, the toggle posts <see cref="Value"/> under this name
    /// while it is pressed, so it can drive a form or an htmx request (Summit SF-015).
    /// </summary>
    [Parameter]
    public string? Name { get; set; }

    /// <summary>
    /// Gets or sets the value posted under <see cref="Name"/> while pressed, and reported in the
    /// <c>rz:toggle:change</c> event's <c>value</c>. Defaults to <c>"true"</c> for the posted value.
    /// </summary>
    [Parameter]
    public string? Value { get; set; }

    /// <summary>Whether the toggle renders pressed.</summary>
    private bool InitiallyPressed => Pressed ?? DefaultPressed;

    /// <summary>
    /// Gets the serialized value used by Alpine for controlled mode.
    /// </summary>
    protected string? PressedAttributeValue => Pressed.HasValue ? Pressed.Value.ToString().ToLowerInvariant() : null;

    /// <summary>
    /// The initial <c>aria-pressed</c> state, rendered on the server so the toggle announces its state
    /// before (or without) the Alpine runtime; Alpine keeps it current afterwards.
    /// </summary>
    protected string SsrAriaPressed => (Pressed ?? DefaultPressed) ? "true" : "false";

    /// <inheritdoc/>
    protected override string DefaultElement => "button";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzToggle;

    /// <summary>
    /// Defines the slots available for styling in the RzToggle component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot, representing the root element of the toggle.
        /// </summary>
        [Slot("toggle")]
        public string? Base { get; set; }
    }
}

/// <summary>
/// Defines available visual variants for a toggle.
/// </summary>
public enum ToggleVariant
{
    /// <summary>
    /// Transparent background style.
    /// </summary>
    Default,

    /// <summary>
    /// Bordered style.
    /// </summary>
    Outline
}

/// <summary>
/// Defines available size options for a toggle.
/// </summary>
public enum ToggleSize
{
    /// <summary>
    /// Default size.
    /// </summary>
    Default,

    /// <summary>
    /// Small size.
    /// </summary>
    Small,

    /// <summary>
    /// Large size.
    /// </summary>
    Large
}
