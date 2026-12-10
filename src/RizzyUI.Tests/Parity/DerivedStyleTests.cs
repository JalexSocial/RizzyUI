using Bunit;
using RizzyUI.Variants;

namespace RizzyUI.Tests.Parity;

/// <summary>
/// RizzyUI components without a shadcn/ui counterpart take their look from the nearest shadcn control, so they
/// change with the style (tools/shadcn-reference/mapping/derived.mjs).
/// </summary>
public class DerivedStyleTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public DerivedStyleTests(WebAppFixture fixture) : base(fixture)
    {
    }

    public static TheoryData<string> Styles()
    {
        var data = new TheoryData<string>();
        foreach (var style in ShadcnReference.Styles)
            data.Add(style);
        return data;
    }

    private static HashSet<string> Tokens(string? classes) =>
        (classes ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).ToHashSet(StringComparer.Ordinal);

    // The style's own classes for a hook, without the ones for nested images.
    private static string[] Hook(string style, string hook, Func<string, bool> keep) =>
        ShadcnReference.Classes(style, $"hook:{hook}")
            .Split(' ', StringSplitOptions.RemoveEmptyEntries)
            .Where(c => !c.Contains("img", StringComparison.Ordinal) && keep(c))
            .ToArray();

    private IRenderedComponent<RzThemeProvider> RenderIn(string style, Action<ComponentParameterCollectionBuilder<RzThemeProvider>> content) =>
        Render<RzThemeProvider>(p =>
        {
            p.Add(x => x.Theme, ShadcnReference.Theme(style));
            content(p);
        });

    [Theory]
    [MemberData(nameof(Styles))]
    public void DarkModeToggle_IsTheStylesOutlineIconButton(string style)
    {
        var cut = RenderIn(style, p => p.AddChildContent<RzDarkModeToggle>());

        var expected = ShadcnReference.Classes(style, ["cn-button", "cn-button-variant-outline", "cn-button-size-icon"], "");
        var actual = Tokens(cut.Find("[data-slot=dark-mode-toggle]").GetAttribute("class"));

        Assert.Empty(Tokens(expected).Except(actual));
    }

    [Theory]
    [MemberData(nameof(Styles))]
    public void SidebarInput_IsTheStylesInputWithItsSidebarInputClasses(string style)
    {
        var theme = ShadcnReference.Theme(style);
        var classes = Tokens(((ITvDescriptor)theme.SidebarInput).Slots.Values.Single());

        Assert.Same(theme.RzInput, ((ITvDescriptor)theme.SidebarInput).Extends);
        Assert.Empty(Tokens(ShadcnReference.Classes(style, "hook:cn-sidebar-input")).Except(classes));
    }

    [Theory]
    [MemberData(nameof(Styles))]
    public void CodeViewer_TakesTheCardRadius(string style)
    {
        var cut = RenderIn(style, p => p.AddChildContent<RzCodeViewer>(c => c.AddChildContent("var x = 1;")));

        var radius = Hook(style, "cn-card", c => c.StartsWith("rounded", StringComparison.Ordinal));
        var root = Tokens(cut.Find("pre").Closest(".card")!.GetAttribute("class"));

        Assert.All(radius, r => Assert.Contains(r, root));
        Assert.DoesNotContain("rounded-lg", root.Except(radius));
    }

    [Theory]
    [MemberData(nameof(Styles))]
    public void CheckboxGroupItem_BoxTakesTheCheckboxSizeAndRadius(string style)
    {
        var cut = RenderIn(style, p => p.AddChildContent<CheckboxGroupItemIndicator>());

        var expected = Hook(style, "cn-checkbox", c => c.StartsWith("size-", StringComparison.Ordinal) || c.StartsWith("rounded", StringComparison.Ordinal));
        var box = Tokens(cut.Find("[data-slot=indicator-wrapper]").GetAttribute("class"));

        Assert.NotEmpty(expected);
        Assert.All(expected, c => Assert.Contains(c, box));
        Assert.Contains("group-has-[.peer:checked]:bg-primary", box);
    }

    [Theory]
    [MemberData(nameof(Styles))]
    public void FormSection_TitleIsTheStylesFieldLegend(string style)
    {
        var cut = RenderIn(style, p => p.AddChildContent<RzFormSection>(s => s
            .Add(x => x.Title, "Profile")
            .Add(x => x.Description, b => b.AddContent(0, "About you"))));

        var title = cut.Find("h2");
        var expected = ShadcnReference.Classes(style, ["hook:cn-field-legend"], "");

        Assert.Equal("legend", title.GetAttribute("data-variant"));
        Assert.Empty(Tokens(expected).Except(Tokens(title.GetAttribute("class"))));
    }
}
