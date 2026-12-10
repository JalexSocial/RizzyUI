
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Defines styling properties for the RzCombobox component.
/// </summary>
public interface IHasRzComboboxStylingProperties
{
    /// <summary>
    /// Indicates if the combobox is in an invalid state (validation error).
    /// </summary>
    public bool Invalid { get; }
}

/// <summary>
/// Defines the slots available for styling in the RzCombobox component.
/// </summary>
public sealed partial class RzComboboxSlots : ISlots
{
    /// <summary>
    /// The base slot for the component wrapper.
    /// </summary>
    [Slot("combobox")]
    public string? Base { get; set; }

    /// <summary>
    /// The slot for the inner select element.
    /// </summary>
    [Slot("select")]
    public string? Select { get; set; }

    /// <summary>Tom Select's control (<c>.ts-control</c>): the box holding the selection and the search input.</summary>
    [Slot("combobox-control")]
    public string? Control { get; set; }

    /// <summary>A selected item shown as a chip in a multiple combobox (Tom Select's <c>.item</c>).</summary>
    [Slot("combobox-chip")]
    public string? Chip { get; set; }

    /// <summary>Tom Select's dropdown panel (<c>.ts-dropdown</c>).</summary>
    [Slot("combobox-content")]
    public string? Dropdown { get; set; }

    /// <summary>The scrolling list inside the dropdown (<c>.ts-dropdown-content</c>).</summary>
    [Slot("combobox-list")]
    public string? List { get; set; }

    /// <summary>An option in the dropdown (Tom Select's <c>.option</c>).</summary>
    [Slot("combobox-item")]
    public string? Option { get; set; }

    /// <summary>The check after the selected option in a single combobox.</summary>
    [Slot("combobox-item-indicator")]
    public string? ItemIndicator { get; set; }

    /// <summary>A group's heading in the dropdown (Tom Select's <c>.optgroup-header</c>).</summary>
    [Slot("combobox-label")]
    public string? Label { get; set; }

    /// <summary>The line between groups in the dropdown.</summary>
    [Slot("combobox-separator")]
    public string? Separator { get; set; }

    /// <summary>The message the dropdown shows when nothing matches (Tom Select's <c>.no-results</c>).</summary>
    [Slot("combobox-empty")]
    public string? Empty { get; set; }

    /// <summary>The button that removes a chip (the <c>remove_button</c> plugin's <c>.remove</c>).</summary>
    [Slot("combobox-chip-remove")]
    public string? ChipRemove { get; set; }

    /// <summary>The chevron at the end of a single combobox's control.</summary>
    [Slot("combobox-trigger")]
    public string? Trigger { get; set; }

    /// <summary>The chevron's icon.</summary>
    [Slot("combobox-trigger-icon")]
    public string? TriggerIcon { get; set; }
}

/// <summary>
/// Provides the default styling descriptor for the RzCombobox component.
/// </summary>
public static partial class RzComboboxStyles
{
}