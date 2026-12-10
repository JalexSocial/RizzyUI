
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Defines styling properties for a RzNativeSelect component.
/// </summary>
public interface IHasRzNativeSelectStylingProperties { }

/// <summary>
/// Defines the slots available for styling in the RzNativeSelect component.
/// </summary>
public sealed partial class RzNativeSelectSlots : ISlots
{
    /// <summary>
    /// The base slot for the wrapper div.
    /// </summary>
    [Slot("native-select-wrapper")]
    public string? Base { get; set; }

    /// <summary>
    /// The slot for the select element.
    /// </summary>
    [Slot("native-select")]
    public string? Select { get; set; }

    /// <summary>
    /// The slot for the chevron icon.
    /// </summary>
    [Slot("native-select-icon")]
    public string? Icon { get; set; }
}

/// <summary>
/// Provides the default styling descriptor for the RzNativeSelect component.
/// </summary>
public static partial class RzNativeSelectStyles
{
}