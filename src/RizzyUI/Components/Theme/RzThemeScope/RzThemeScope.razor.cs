using System.Text;
using Microsoft.AspNetCore.Components;
using RizzyUI.Variants;

namespace RizzyUI;

/// <summary>
/// Applies a different theme to part of a page: its colors, radius and fonts, as CSS variables scoped to this
/// element, and its component styles, cascaded to the components inside. Use it to preview a theme or a style
/// (<c>Configure="RzStyles.Lyra"</c>) beside the page's own, or to theme one region differently.
/// </summary>
/// <remarks>
/// The scope writes the theme's light and dark variables for <c>[data-theme-scope="id"]</c>, so it follows the
/// page's dark mode. Content that leaves the element, such as dialogs and popovers teleported to <c>&lt;body&gt;</c>,
/// takes the components' scoped styles but the page's variables.
/// </remarks>
public partial class RzThemeScope : RzComponent<RzThemeScope.Slots>
{
    /// <summary>
    /// Defines the default styling for the RzThemeScope component: the scope's text takes the scoped font and
    /// foreground color, which it would otherwise inherit from the page.
    /// </summary>
    public static readonly TvDescriptor<RzComponent<Slots>, Slots> DefaultDescriptor = new(
        @base: "font-sans text-foreground"
    );

    /// <summary>
    /// Gets or sets the theme for the scope. Leave it unset to start from the theme around the scope.
    /// </summary>
    [Parameter]
    public RzTheme? ScopeTheme { get; set; }

    /// <summary>
    /// Gets or sets changes applied to the scope's theme, such as a style: <c>Configure="RzStyles.Lyra"</c>. They
    /// change a copy, never the theme passed in.
    /// </summary>
    [Parameter]
    public Action<RzTheme>? Configure { get; set; }

    /// <summary>
    /// Gets or sets the content rendered with the scope's theme.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets the theme cascaded to the scope's content: <see cref="ScopeTheme"/>, or the surrounding theme, with
    /// <see cref="Configure"/> applied.
    /// </summary>
    protected RzTheme ScopedTheme { get; private set; } = default!;

    /// <summary>
    /// Gets the CSS that sets the scoped theme's variables on this element, in light and dark mode.
    /// </summary>
    protected string ScopeCss { get; private set; } = string.Empty;

    /// <inheritdoc/>
    protected override void OnParametersSet()
    {
        base.OnParametersSet();

        var theme = ScopeTheme ?? Theme;
        ScopedTheme = Configure is null ? theme : theme.With(Configure);

        var selector = $"[data-theme-scope=\"{EscapeAttributeValue(Id)}\"]";
        var css = new StringBuilder();
        RzThemeProvider.AppendThemeBlocks(css, ScopedTheme, selector, $":root.dark {selector}");
        ScopeCss = css.ToString();
    }

    /// <inheritdoc/>
    protected override TvDescriptor<RzComponent<Slots>, Slots> GetDescriptor() => Theme.RzThemeScope;

    private static string EscapeAttributeValue(string value) =>
        value.Replace("\\", "\\\\", StringComparison.Ordinal).Replace("\"", "\\\"", StringComparison.Ordinal)
            .Replace("<", "\\3c ", StringComparison.Ordinal);

    /// <summary>
    /// Defines the slots available for styling in the RzThemeScope component.
    /// </summary>
    public sealed partial class Slots : ISlots
    {
        /// <summary>
        /// The base slot: the element the theme's variables are scoped to.
        /// </summary>
        [Slot("theme-scope")]
        public string? Base { get; set; }
    }
}
