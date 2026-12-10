
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Defines styling properties for a RzSwitch component.
/// </summary>
public interface IHasRzSwitchStylingProperties { }

/// <summary>
/// Defines the slots available for styling in the RzSwitch component.
/// </summary>
public sealed partial class RzSwitchSlots : ISlots
{
    /// <summary>
    /// The base slot: the element around the switch, which positions the thumb.
    /// </summary>
    [Slot("switch-wrapper")]
    public string? Base { get; set; }

    /// <summary>
    /// The switch's track: the native checkbox input (<c>role="switch"</c>), drawn with shadcn/ui's switch classes.
    /// </summary>
    [Slot("switch")]
    public string? Input { get; set; }

    /// <summary>
    /// The thumb that slides across the track, the element after the input.
    /// </summary>
    [Slot("switch-thumb")]
    public string? Thumb { get; set; }
}

/// <summary>
/// Provides the default styling descriptor for the RzSwitch component.
/// </summary>
public static partial class RzSwitchStyles
{
}