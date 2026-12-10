
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Defines the slots available for styling in the TableBody component.
/// </summary>
public sealed partial class TableBodySlots : ISlots
{
    /// <summary>
    /// The base slot for the `&lt;tbody&gt;` element.
    /// </summary>
    [Slot("table-body")]
    public string? Base { get; set; }
}

/// <summary>
/// Provides the default styling descriptor for the TableBody component.
/// </summary>
public static partial class TableBodyStyles
{
}