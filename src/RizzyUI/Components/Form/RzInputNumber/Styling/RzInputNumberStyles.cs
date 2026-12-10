using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Marker interface for components that use input-number styling.
/// </summary>
public interface IHasInputNumberStylingProperties { }

/// <summary>
/// Slot definitions for <see cref="RzInputNumber{TValue}"/> styles.
/// </summary>
public sealed partial class RzInputNumberSlots : ISlots
{
    /// <summary>
    /// Gets or sets the base classes for the input element.
    /// </summary>
    [Slot("input")]
    public string? Base { get; set; }
}

/// <summary>
/// Default style configuration for <see cref="RzInputNumber{TValue}"/>.
/// </summary>
public static class RzInputNumberStyles
{
    /// <summary>
    /// Gets the default Tailwind Variants descriptor for number inputs.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<RzInputNumberSlots>, RzInputNumberSlots> DefaultDescriptor =
        FromInput(FormInputStyles.DefaultDescriptor);

    /// <summary>
    /// Builds the number input's descriptor on an input descriptor, such as a theme's <see cref="RzTheme.RzInput"/>.
    /// </summary>
    /// <param name="input">The input descriptor to extend.</param>
    /// <returns>A descriptor that extends <paramref name="input"/>.</returns>
    public static TvDescriptor<RzComponent<RzInputNumberSlots>, RzInputNumberSlots> FromInput(ITvDescriptor input) =>
        new(extends: input);
}