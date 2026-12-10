
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <xmldoc>
///     Organizes form content into sections with an optional title and description, supporting different layouts.
///     Styling is determined by the active <see cref="RzTheme" />.
/// </xmldoc>
public partial class RzFormSection : RzComponent<RzFormSection.Slots>
{
    /// <summary> The title of the form section. Required. </summary>
    [Parameter]
    [EditorRequired]
    public string Title { get; set; } = string.Empty;

    /// <summary> Optional descriptive content for the section. </summary>
    [Parameter]
    public RenderFragment? Description { get; set; }

    /// <summary> The main content of the form section (e.g., input fields). </summary>
    [Parameter]
    public RenderFragment? Content { get; set; }

    /// <summary> The layout style for the section (Stacked or TwoColumn). Defaults to TwoColumn. </summary>
    [Parameter]
    public SectionLayout Layout { get; set; } = SectionLayout.TwoColumn;

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzFormSection;

    /// <summary>
    /// Defines the slots available for styling in the RzFormSection component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the main section container.
        /// </summary>
        public string? Base { get; set; }
        /// <summary>
        /// The slot for the container of the title and description.
        /// </summary>
        public string? DescriptionContainer { get; set; }
        /// <summary>
        /// The slot for the title element.
        /// </summary>
        public string? Title { get; set; }
        /// <summary>
        /// The slot for the description element.
        /// </summary>
        public string? Description { get; set; }
        /// <summary>
        /// The slot for the main content container.
        /// </summary>
        public string? ContentContainer { get; set; }
    }
}