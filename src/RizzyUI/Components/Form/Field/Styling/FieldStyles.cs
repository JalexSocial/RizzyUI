
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Defines styling properties for a Field component.
/// </summary>
public interface IHasFieldStylingProperties
{
    /// <summary>
    /// Gets the orientation of the field.
    /// </summary>
    public FieldOrientation Orientation { get; }
}

/// <summary>
/// Defines the slots available for styling in the Field component.
/// </summary>
public sealed partial class FieldSlots : ISlots
{
    /// <summary>
    /// The base slot for the main field container.
    /// </summary>
    [Slot("field")]
    public string? Base { get; set; }
}

/// <summary>
/// Provides the default styling descriptor for the Field component.
/// </summary>
public static partial class FieldStyles
{
}