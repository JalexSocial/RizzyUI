using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Defines the slots available for styling in the TableCaption component.
/// </summary>
public sealed partial class TableCaptionSlots : ISlots
{
    /// <summary>
    /// The base slot for the caption element.
    /// </summary>
    [Slot("table-caption")]
    public string? Base { get; set; }
}

/// <summary>
/// Provides the default styling descriptor for the TableCaption component.
/// </summary>
public static partial class TableCaptionStyles
{
}
