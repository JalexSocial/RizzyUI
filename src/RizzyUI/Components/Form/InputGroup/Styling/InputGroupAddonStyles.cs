
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Defines styling properties for an InputGroupAddon component.
/// </summary>
public interface IHasInputGroupAddonStylingProperties
{
    /// <summary>
    /// Gets the alignment of the addon.
    /// </summary>
    public InputGroupAddonAlign Align { get; }
}

/// <summary>
/// Defines the slots available for styling in the InputGroupAddon component.
/// </summary>
public sealed partial class InputGroupAddonSlots : ISlots
{
    /// <summary>
    /// The base slot for the main addon container.
    /// </summary>
    [Slot("input-group-addon")]
    public string? Base { get; set; }
}

/// <summary>
/// Provides the default styling descriptor for the InputGroupAddon component.
/// </summary>
public static partial class InputGroupAddonStyles
{
}