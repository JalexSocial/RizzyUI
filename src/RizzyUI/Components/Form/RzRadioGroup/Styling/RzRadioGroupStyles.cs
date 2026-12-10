using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Exposes styling state consumed by <see cref="RzRadioGroupStyles"/> variants.
/// </summary>
public interface IHasRadioGroupStylingProperties
{
    /// <summary>
    /// Gets or sets the group orientation (horizontal or vertical).
    /// </summary>
    Orientation Orientation { get; set; }
}

/// <summary>
/// Slot definitions for <see cref="RzRadioGroup{TValue}"/>.
/// </summary>
public sealed partial class RzRadioGroupSlots : ISlots
{
    /// <summary>
    /// Gets or sets classes for the group container.
    /// </summary>
    [Slot("radio-group")]
    public string? Base { get; set; }
}

/// <summary>
/// Default style configuration for <see cref="RzRadioGroup{TValue}"/>.
/// </summary>
public static partial class RzRadioGroupStyles
{
}