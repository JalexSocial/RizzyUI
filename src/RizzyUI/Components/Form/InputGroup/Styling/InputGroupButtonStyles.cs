
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Defines styling properties for an InputGroupButton component.
/// </summary>
public interface IHasInputGroupButtonStylingProperties
{
    /// <summary>
    /// Gets the size of the button.
    /// </summary>
    public InputGroupButtonSize Size { get; }
}

/// <summary>
/// Defines the slots available for styling in the InputGroupButton component.
/// </summary>
public sealed partial class InputGroupButtonSlots : ISlots
{
    /// <summary>
    /// The base slot for the button element.
    /// </summary>
    [Slot("input-group-button")]
    public string? Base { get; set; }
}

/// <summary>
/// Provides the default styling descriptor for the InputGroupButton component.
/// </summary>
public static partial class InputGroupButtonStyles
{
}