using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Marker interface for components that consume base form-input styling.
/// </summary>
public interface IHasFormInputStylingProperties { }

/// <summary>
/// Slot definitions shared by form input components.
/// </summary>
public sealed partial class FormInputSlots : ISlots
{
    /// <summary>
    /// Gets or sets classes for the input element.
    /// </summary>
    [Slot("input")]
    public string? Base { get; set; }
}

/// <summary>
/// Base style configuration reused by input components.
/// </summary>
public static partial class FormInputStyles
{
}