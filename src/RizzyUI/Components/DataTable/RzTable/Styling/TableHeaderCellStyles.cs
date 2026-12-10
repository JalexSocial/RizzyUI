using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Defines the slots available for styling in the TableHeaderCell component.
/// </summary>
public sealed partial class TableHeaderCellSlots : ISlots
{
    /// <summary>
    /// The base slot for the <c>th</c> element.
    /// </summary>
    [Slot("table-head")]
    public string? Base { get; set; }

    /// <summary>
    /// The slot for the title span within the header cell.
    /// </summary>
    [Slot("title-span")]
    public string? TitleSpan { get; set; }
}

/// <summary>
/// Provides the default styling descriptor for the TableHeaderCell component.
/// </summary>
public static partial class TableHeaderCellStyles
{
}
