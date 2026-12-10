
using Blazicons;
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
///     A badge component for displaying labels with various styles and colors, determined by the active
///     <see cref="RzTheme" />.
/// </summary>
public partial class RzBadge : RzComponent<RzBadge.Slots>
{
    /// <summary> 
    /// The theme variant of the badge. Defaults to <see cref="ThemeVariant.Default"/>. 
    /// </summary>
    [Parameter]
    public ThemeVariant Variant { get; set; } = ThemeVariant.Default;

    /// <summary> When set to true, applies a softer styling to the badge. </summary>
    [Parameter]
    public bool Soft { get; set; }

    /// <summary> Optional icon to display within the badge. </summary>
    [Parameter]
    public SvgIcon? Icon { get; set; }

    /// <summary> Optional text label for the badge. Used if ChildContent is not provided. </summary>
    [Parameter]
    public string Label { get; set; } = string.Empty;

    /// <summary> Child content for the badge, allowing for text and additional elements. Overrides Label if set. </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets the variant name rendered as <c>data-variant</c>, in shadcn/ui's terms: <c>outline</c> for
    /// <see cref="ThemeVariant.Default"/>, <c>default</c> for <see cref="ThemeVariant.Primary"/>, and the variant's
    /// lowercase name otherwise.
    /// </summary>
    public string DataVariant => Variant switch
    {
        ThemeVariant.Default => "outline",
        ThemeVariant.Primary => "default",
        var variant => variant.ToString().ToLowerInvariant()
    };

    /// <inheritdoc/>
    protected override string DefaultElement => "span";

    /// <inheritdoc />
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzBadge;

    /// <summary>
    /// Defines the slots available for styling in the RzBadge component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot for the component's root element.
        /// </summary>
        [Slot("badge")]
        public string? Base { get; set; }
    }
}
