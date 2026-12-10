using Bunit;

namespace RizzyUI.Tests.Components;

public class RzStylesTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzStylesTests(WebAppFixture fixture) : base(fixture)
    {
    }

    [Fact]
    public void Lyra_RestylesComponentsThroughTheTheme()
    {
        var theme = new ArcticTheme().With(RzStyles.Lyra);

        var cut = Render<RzThemeProvider>(p => p
            .Add(x => x.Theme, theme)
            .AddChildContent<RzButton>(b => b.Add(x => x.Variant, ThemeVariant.Destructive).AddChildContent("Delete")));

        var classes = cut.Find("button").ClassList.ToHashSet();
        Assert.Contains("h-8", classes);
        Assert.Contains("text-xs", classes);
        Assert.Contains("focus-visible:ring-1", classes);
        Assert.Contains("bg-destructive/10", classes);
        Assert.Contains("rounded-none", classes);
        Assert.DoesNotContain("rounded-md", classes);
        Assert.DoesNotContain("h-9", classes);
        Assert.DoesNotContain("text-sm", classes);
        Assert.DoesNotContain("focus-visible:ring-[3px]", classes);
        Assert.DoesNotContain("bg-destructive", classes);
        Assert.Equal("0", theme.Radius);
    }

    [Fact]
    public void Lyra_KeepsTheMarkupsSize()
    {
        var theme = new ArcticTheme().With(RzStyles.Lyra);

        var cut = Render<RzThemeProvider>(p => p
            .Add(x => x.Theme, theme)
            .AddChildContent<RzButton>(b => b.Add(x => x.Size, Size.Large).AddChildContent("Save")));

        var classes = cut.Find("button").ClassList.ToHashSet();
        Assert.Contains("h-9", classes);
        Assert.DoesNotContain("h-8", classes);
    }

    [Fact]
    public void Lyra_DoesNotChangeTheSourceTheme()
    {
        var source = new ArcticTheme();
        var button = source.RzButton;
        var radius = source.Radius;

        _ = source.With(RzStyles.Lyra);

        Assert.Same(button, source.RzButton);
        Assert.Equal(radius, source.Radius);
    }
}
