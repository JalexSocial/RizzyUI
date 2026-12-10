using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Defines the slots available for styling in the TableHeader component.
/// </summary>
public sealed partial class TableHeaderSlots : ISlots
{
    /// <summary>
    /// The base slot for the `&lt;thead&gt;` element.
    /// </summary>
    [Slot("table-header")]
    public string? Base { get; set; }
}

/// <summary>
/// Provides the default styling descriptor for the TableHeader component.
/// </summary>
public static partial class TableHeaderStyles
{
}
