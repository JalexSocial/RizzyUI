
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// An input component specifically styled for use within a sidebar.
/// </summary>
public partial class SidebarInput : InputBase<string, SidebarInput.Slots>
{
    /// <summary>
    /// Defines the default styling and variations for the SidebarInput component.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor =
        FromInput(FormInputStyles.DefaultDescriptor);

    /// <summary>
    /// Builds the sidebar input's descriptor on an input descriptor, such as a theme's <see cref="RzTheme.RzInput"/>.
    /// </summary>
    /// <param name="input">The input descriptor to extend.</param>
    /// <returns>A descriptor that extends <paramref name="input"/> with the sidebar input's classes.</returns>
    public static TvDescriptor<RzComponent<Slots>, Slots> FromInput(ITvDescriptor input) => new(
        extends: input,
        @base: "bg-background h-8 w-full shadow-none"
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