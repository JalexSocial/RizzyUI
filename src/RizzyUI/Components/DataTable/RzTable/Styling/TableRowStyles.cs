using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Defines the slots available for styling in the TableRow component.
/// </summary>
public sealed partial class TableRowSlots : ISlots
{
    /// <summary>
    /// The base slot for the <c>tr</c> element.
    /// </summary>
    [Slot("table-row")]
    public string? Base { get; set; }
}

/// <summary>
/// Provides the default styling descriptor for the TableRow component.
/// </summary>
public static partial class TableRowStyles
{
}
