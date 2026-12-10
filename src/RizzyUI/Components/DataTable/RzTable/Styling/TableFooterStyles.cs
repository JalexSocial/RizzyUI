using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Defines the slots available for styling in the TableFooter component.
/// </summary>
public sealed partial class TableFooterSlots : ISlots
{
    /// <summary>
    /// The base slot for the `&lt;tfoot&gt;` element.
    /// </summary>
    [Slot("table-footer")]
    public string? Base { get; set; }
}

/// <summary>
/// Provides the default styling descriptor for the TableFooter component.
/// </summary>
public static partial class TableFooterStyles
{
}
