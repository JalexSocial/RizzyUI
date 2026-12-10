using Bunit;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;

namespace RizzyUI.Tests.Components;

/// <summary>
/// Theme-wide settings: <see cref="RzTheme.Radius"/>, fonts and <see cref="RzTheme.Spacing"/> written as CSS
/// variables for both color modes, and component parameter defaults from <see cref="RzTheme.Defaults"/>.
/// </summary>
public class RzThemeSettingsTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzThemeSettingsTests(WebAppFixture fixture) : base(fixture)
    {
    }

    [Fact]
    public void ThemeSettings_ApplyInBothModesOverTheVariants()
    {
        var theme = new ArcticTheme().With(t =>
        {
            t.Radius = "1.25rem";
            t.FontSans = "Geist, sans-serif";
            t.FontSerif = "Georgia, serif";
            t.FontMono = "Geist Mono, monospace";
            t.Spacing = "0.22rem";
        });

        var (light, dark) = RenderBlocks(theme);

        foreach (var block in new[] { light, dark })
        {
            Assert.Equal("1.25rem", LastValue(block, "radius"));
            Assert.Equal("Geist, sans-serif", LastValue(block, "font-sans"));
            Assert.Equal("Georgia, serif", LastValue(block, "font-serif"));
            Assert.Equal("Geist Mono, monospace", LastValue(block, "font-mono"));
            Assert.Equal("0.22rem", LastValue(block, "spacing"));
        }
    }

    [Fact]
    public void StyleFonts_SetTheSansAndHeadingFonts()
    {
        var theme = new ArcticTheme().With(RzStyles.Sera).With(RzStyles.Fonts.Sera);

        var (light, dark) = RenderBlocks(theme);

        foreach (var block in new[] { light, dark })
        {
            Assert.StartsWith("\"Noto Sans\"", LastValue(block, "font-sans"));
            Assert.StartsWith("\"Playfair Display\"", LastValue(block, "font-heading"));
        }
    }

    [Fact]
    public void StyleFonts_WithoutAHeadingFont_LeaveHeadingsInTheSansFont()
    {
        var theme = new ArcticTheme().With(RzStyles.Fonts.Sera).With(RzStyles.Fonts.Lyra);

        var (light, _) = RenderBlocks(theme);

        Assert.StartsWith("\"JetBrains Mono\"", LastValue(light, "font-sans"));
        Assert.DoesNotContain("--font-heading", light);
    }

    [Fact]
    public void UnsetSettings_KeepTheVariantsValues()
    {
        var theme = new ArcticTheme().With(t => t.Radius = "");

        var (light, dark) = RenderBlocks(theme);

        Assert.Equal(theme.Light.Radius, LastValue(light, "radius"));
        Assert.Equal(theme.Light.FontSans, LastValue(light, "font-sans"));
        Assert.Equal(theme.Dark.FontMono, LastValue(dark, "font-mono"));
        Assert.Null(LastValue(light, "spacing"));
    }

    [Fact]
    public void ADefault_AppliesWhenTheMarkupDoesNotSetTheParameter()
    {
        var theme = new ArcticTheme().With(t => t.Defaults.Set((RzButton b) => b.Size, Size.Small));

        var cut = Render<RzThemeProvider>(p => p
            .Add(x => x.Theme, theme)
            .AddChildContent<RzButton>(b => b.AddChildContent("Save")));

        var classes = ButtonClasses(cut);
        Assert.Contains("h-8", classes);
        Assert.DoesNotContain("h-9", classes);
    }

    [Fact]
    public void TheMarkup_BeatsADefault()
    {
        var theme = new ArcticTheme().With(t => t.Defaults.Set((RzButton b) => b.Size, Size.Small));

        var cut = Render<RzThemeProvider>(p => p
            .Add(x => x.Theme, theme)
            .AddChildContent<RzButton>(b => b.Add(x => x.Size, Size.Large).AddChildContent("Save")));

        var classes = ButtonClasses(cut);
        Assert.Contains("h-10", classes);
        Assert.DoesNotContain("h-8", classes);
    }

    [Fact]
    public void ADefaultForABaseComponent_AppliesToDerivedOnes_AndTheDerivedDefaultWins()
    {
        var theme = new ArcticTheme().With(t => t.Defaults
            .Set((LabelBase c) => c.Label, "base")
            .Set((LabelBase c) => c.Suffix, "!")
            .Set((DerivedLabel c) => c.Label, "derived"));

        var cut = Render<RzThemeProvider>(p => p
            .Add(x => x.Theme, theme)
            .AddChildContent(builder =>
            {
                builder.OpenComponent<LabelBase>(0);
                builder.CloseComponent();
                builder.OpenComponent<DerivedLabel>(1);
                builder.CloseComponent();
            }));

        Assert.Equal(["base!", "derived!"], cut.FindAll("span").Select(span => span.TextContent));
    }

    [Fact]
    public void ADefaultForTheBaseClass_AppliesToEveryComponent()
    {
        var theme = new ArcticTheme().With(t => t.Defaults.Set((RzComponent c) => c.Element, "section"));

        var cut = Render<RzThemeProvider>(p => p
            .Add(x => x.Theme, theme)
            .AddChildContent<RzCard>(b => b.AddChildContent("Body")));

        Assert.NotNull(cut.Find("section[data-slot='card']"));
    }

    [Fact]
    public void Set_ReplacesAndRemove_RemovesADefault()
    {
        var defaults = new RzComponentDefaults()
            .Set((RzButton b) => b.Size, Size.Small)
            .Set((RzButton b) => b.Size, Size.Large);

        Assert.Equal(1, defaults.Count);
        Assert.True(defaults.Remove((RzButton b) => b.Size));
        Assert.False(defaults.Remove((RzButton b) => b.Size));
        Assert.Equal(0, defaults.Count);
    }

    [Fact]
    public void Set_RejectsAnythingButAParameterProperty()
    {
        var defaults = new RzComponentDefaults();

        Assert.Throws<ArgumentException>(() => defaults.Set((LabelBase c) => c.NotAParameter, "x"));
        Assert.Throws<ArgumentException>(() => defaults.Set((LabelBase c) => c.Label!.Trim(), "x"));
        Assert.Throws<ArgumentNullException>(() => defaults.Set<LabelBase, string?>(null!, "x"));
    }

    [Fact]
    public void ACopiedTheme_DoesNotShareItsDefaults()
    {
        var source = new ArcticTheme();

        var copy = source.With(t => t.Defaults.Set((RzButton b) => b.Size, Size.Small));

        Assert.Equal(0, source.Defaults.Count);
        Assert.Equal(1, copy.Defaults.Count);
        Assert.NotSame(source.Defaults, copy.Defaults);
    }

    private (string Light, string Dark) RenderBlocks(RzTheme theme)
    {
        var cut = Render<RzThemeProvider>(p => p.Add(x => x.Theme, theme));
        var css = Assert.Single(cut.FindAll("style")).TextContent;

        var darkStart = css.IndexOf(":root.dark {", StringComparison.Ordinal);
        var darkEnd = css.IndexOf('}', darkStart);
        return (css[..darkStart], css[darkStart..darkEnd]);
    }

    private static string? LastValue(string block, string name)
    {
        var marker = $"--{name}: ";
        var start = block.LastIndexOf(marker, StringComparison.Ordinal);
        if (start < 0)
        {
            return null;
        }

        start += marker.Length;
        return block[start..block.IndexOf(';', start)];
    }

    private static string[] ButtonClasses(IRenderedComponent<RzThemeProvider> cut)
        => (cut.Find("[data-slot='button']").GetAttribute("class") ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);

    public class LabelBase : RzComponent
    {
        [Parameter] public string? Label { get; set; }

        [Parameter] public string? Suffix { get; set; }

        public string? NotAParameter { get; set; }

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenElement(0, "span");
            builder.AddContent(1, Label + Suffix);
            builder.CloseElement();
        }
    }

    public class DerivedLabel : LabelBase;
}
