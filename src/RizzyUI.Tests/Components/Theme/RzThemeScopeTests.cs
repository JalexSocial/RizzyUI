using Bunit;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;

namespace RizzyUI.Tests.Components;

/// <summary>
/// <see cref="RzThemeScope"/>: a theme's variables scoped to one element in both color modes, and its descriptors
/// cascaded to the components inside.
/// </summary>
public class RzThemeScopeTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzThemeScopeTests(WebAppFixture fixture) : base(fixture)
    {
    }

    [Fact]
    public void Scope_WritesTheThemesVariablesForItsElementInBothModes()
    {
        var theme = new ArcticTheme().With(t => t.Radius = "0");

        var cut = Render<RzThemeScope>(p => p
            .Add(x => x.Id, "preview")
            .Add(x => x.ScopeTheme, theme));

        var root = cut.Find("[data-slot='theme-scope']");
        Assert.Equal("preview", root.GetAttribute("data-theme-scope"));

        var css = cut.Find("style").TextContent;
        Assert.Contains("[data-theme-scope=\"preview\"] {", css);
        Assert.Contains(":root.dark [data-theme-scope=\"preview\"] {", css);
        Assert.Contains("--radius: 0;", css);
        Assert.DoesNotContain(":root {", css);
    }

    [Fact]
    public void Configure_StylesTheComponentsInsideOnly()
    {
        var cut = Render(Fragment(RzStyles.Lyra));

        var inside = cut.Find("[data-theme-scope] [data-slot='button']").GetAttribute("class")!.Split(' ');
        var outside = cut.Find("#outside").GetAttribute("class")!.Split(' ');

        Assert.Contains("rounded-none", inside);
        Assert.DoesNotContain("rounded-none", outside);
    }

    [Fact]
    public void Configure_DoesNotChangeTheThemePassedIn()
    {
        var theme = new ArcticTheme();
        var radius = theme.Radius;

        Render<RzThemeScope>(p => p
            .Add(x => x.ScopeTheme, theme)
            .Add(x => x.Configure, (Action<RzTheme>)(t => t.Radius = "2rem")));

        Assert.Equal(radius, theme.Radius);
    }

    [Fact]
    public void Scope_EscapesItsIdInTheSelector()
    {
        var cut = Render<RzThemeScope>(p => p.Add(x => x.Id, "a\"b</style>"));

        var css = cut.Find("style").TextContent;
        Assert.DoesNotContain("</style>", css);
        Assert.Contains("[data-theme-scope=\"a\\\"b\\3c /style>\"]", css);
    }

    private static RenderFragment Fragment(Action<RzTheme> style) => builder =>
    {
        builder.OpenComponent<RzButton>(0);
        builder.AddAttribute(1, "id", "outside");
        builder.AddAttribute(2, nameof(RzButton.ChildContent), (RenderFragment)(b => b.AddContent(0, "Out")));
        builder.CloseComponent();
        builder.OpenComponent<RzThemeScope>(3);
        builder.AddAttribute(4, nameof(RzThemeScope.Configure), style);
        builder.AddAttribute(5, nameof(RzThemeScope.ChildContent), (RenderFragment)(b =>
        {
            b.OpenComponent<RzButton>(0);
            b.AddAttribute(1, nameof(RzButton.ChildContent), (RenderFragment)(c => c.AddContent(0, "In")));
            b.CloseComponent();
        }));
        builder.CloseComponent();
    };
}
