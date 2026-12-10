
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Defines the slots available for styling in the TableCell component.
/// </summary>
public sealed partial class TableCellSlots : ISlots
{
    /// <summary>
    /// The base slot for the `&lt;td&gt;` element.
    /// </summary>
    [Slot("table-cell")]
    public string? Base { get; set; }
}

/// <summary>
/// Provides the default styling descriptor for the TableCell component.
/// </summary>
public static partial class TableCellStyles
{
}