
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// An input component specifically styled for use within a sidebar.
/// </summary>
public partial class SidebarInput : InputBase<string, SidebarInput.Slots>
{
    /// <summary>
    /// The default styling for the SidebarInput component: the default input with <see cref="AdditionsDefaultDescriptor"/>.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor;

    // Set here rather than in an initializer: AdditionsDefaultDescriptor is generated in another part of the class, and
    // the order of initializers across parts is not defined, but they all run before the static constructor.
    static SidebarInput()
    {
        DefaultDescriptor = FromInput(FormInputStyles.DefaultDescriptor);
    }

    /// <summary>
    /// Builds the sidebar input's descriptor on an input descriptor, such as a theme's <see cref="RzTheme.RzInput"/>,
    /// with the default style's sidebar classes.
    /// </summary>
    /// <param name="input">The input descriptor to extend.</param>
    /// <returns>A descriptor that extends <paramref name="input"/> with the sidebar input's classes.</returns>
    public static TvDescriptor<RzComponent<Slots>, Slots> FromInput(ITvDescriptor input) =>
        FromInput(input, AdditionsDefaultDescriptor);

    /// <summary>
    /// Builds the sidebar input's descriptor on an input descriptor with the base classes of
    /// <paramref name="additions"/>, such as a theme's <see cref="RzTheme.SidebarInputAdditions"/>.
    /// </summary>
    /// <param name="input">The input descriptor to extend.</param>
    /// <param name="additions">The sidebar input's own classes; the default style's when <see langword="null"/>.</param>
    /// <returns>A descriptor that extends <paramref name="input"/> with the sidebar input's classes.</returns>
    public static TvDescriptor<RzComponent<Slots>, Slots> FromInput(
        ITvDescriptor input, TvDescriptor<RzComponent<Slots>, Slots>? additions) => new(
        extends: input,
        @base: (additions ?? AdditionsDefaultDescriptor).Base
    );

    private RzInputTextBase? _elem;

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.SidebarInput;

    /// <summary>
    /// Defines the slots available for styling the SidebarInput component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// Gets or sets the base CSS classes applied to the component's root element.
        /// </summary>
        [Slot("sidebar-input")]
        public string? Base { get; set; }
    }
}