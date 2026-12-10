using System.Reflection;
using Bunit;
using RizzyUI.Variants;

namespace RizzyUI.Tests.Components;

/// <summary>Copying a theme with <see cref="RzTheme.With" /> or the protected copy constructor.</summary>
public class RzThemeCopyTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    private static readonly TvDescriptor<RzComponent<RzButton.Slots>, RzButton.Slots> PillButton =
        new(@base: "rounded-full uppercase");

    public RzThemeCopyTests(WebAppFixture fixture) : base(fixture)
    {
    }

    [Fact]
    public void With_ChangesTheCopyAndLeavesTheOriginalAlone()
    {
        var source = new ArcticTheme();

        var copy = source.With(theme =>
        {
            theme.Radius = "1rem";
            theme.RzButton = PillButton;
        });

        Assert.NotSame(source, copy);
        Assert.Equal("1rem", copy.Radius);
        Assert.Same(PillButton, copy.RzButton);
        Assert.Equal("0.375rem", source.Radius);
        Assert.Same(RzButton.DefaultDescriptor, source.RzButton);
    }

    [Fact]
    public void With_CopiesEveryPublicProperty()
    {
        var source = ThemeWithAdditionalProperties();

        var copy = source.With(_ => { });

        var properties = typeof(RzTheme).GetProperties(BindingFlags.Public | BindingFlags.Instance);
        Assert.True(properties.Count(p => p.PropertyType.IsGenericType
                                          && p.PropertyType.GetGenericTypeDefinition() == typeof(TvDescriptor<,>)) > 300);

        foreach (var property in properties)
        {
            var expected = property.GetValue(source);
            var actual = property.GetValue(copy);

            if (property.PropertyType == typeof(RzThemeVariant))
            {
                Assert.NotSame(expected, actual);
                AssertSameVariant((RzThemeVariant)expected!, (RzThemeVariant)actual!);
            }
            else if (property.Name == nameof(RzTheme.Defaults))
            {
                Assert.NotSame(expected, actual);
                Assert.Equal(((RzComponentDefaults)expected!).Count, ((RzComponentDefaults)actual!).Count);
            }
            else if (property.Name is nameof(RzTheme.RzInputText) or nameof(RzTheme.RzInputNumber) or nameof(RzTheme.SidebarInput))
            {
                // Derived from RzInput: each theme builds its own, on the same RzInput.
                Assert.Same(((ITvDescriptor)expected!).Extends, ((ITvDescriptor)actual!).Extends);
            }
            else if (property.Name == nameof(RzTheme.AdditionalProperties))
            {
                Assert.NotSame(expected, actual);
                Assert.Equal((Dictionary<string, string>)expected!, (Dictionary<string, string>)actual!);
            }
            else
            {
                Assert.True(Equals(expected, actual), $"RzTheme.{property.Name} was not copied.");
            }
        }
    }

    [Fact]
    public void Copy_DoesNotShareAdditionalProperties()
    {
        var source = ThemeWithAdditionalProperties();

        var copy = source.With(theme =>
        {
            theme.AdditionalProperties!["--sidebar-width"] = "20rem";
            theme.Light.AdditionalProperties!["--brand"] = "oklch(0.6 0.2 30)";
            theme.Dark.AdditionalProperties!["--brand"] = "oklch(0.8 0.1 30)";
        });

        Assert.Equal("16rem", source.AdditionalProperties!["--sidebar-width"]);
        Assert.Equal("oklch(0.5 0.2 260)", source.Light.AdditionalProperties!["--brand"]);
        Assert.Equal("oklch(0.7 0.1 260)", source.Dark.AdditionalProperties!["--brand"]);
        Assert.Equal("20rem", copy.AdditionalProperties!["--sidebar-width"]);
    }

    [Fact]
    public void With_LeavesTheSharedVercelThemeUnchanged()
    {
        var shared = RzTheme.VercelTheme;
        var button = shared.RzButton;
        var radius = shared.Radius;

        var copy = shared.With(theme =>
        {
            theme.Radius = "2rem";
            theme.RzButton = PillButton;
        });

        Assert.Same(shared, RzTheme.VercelTheme);
        Assert.Same(button, RzTheme.VercelTheme.RzButton);
        Assert.Equal(radius, RzTheme.VercelTheme.Radius);
        Assert.Equal(shared.ThemeCode, copy.ThemeCode);
        Assert.Equal("2rem", copy.Radius);
    }

    [Fact]
    public void DerivedTheme_CanStartFromAnExistingThemeAndRenameIt()
    {
        var source = new ArcticTheme();

        var derived = new DerivedTheme(source);

        Assert.Equal("Arctic Pill", derived.Name);
        Assert.Equal("arcticpill", derived.ThemeCode);
        Assert.Same(PillButton, derived.RzButton);
        Assert.Same(source.RzBadge, derived.RzBadge);
        Assert.Equal("Arctic", source.Name);
        Assert.Same(RzButton.DefaultDescriptor, source.RzButton);
    }

    [Fact]
    public void NullArguments_Throw()
    {
        Assert.Throws<ArgumentNullException>(() => new ArcticTheme().With(null!));
        Assert.Throws<ArgumentNullException>(() => new DerivedTheme(null!));
    }

    [Fact]
    public void ACopiedTheme_RendersItsChanges()
    {
        var theme = new ArcticTheme().With(t => t.Radius = "1.25rem");

        var cut = Render<RzThemeProvider>(p => p.Add(x => x.Theme, theme));

        Assert.Contains("--radius: 1.25rem;", Assert.Single(cut.FindAll("style")).TextContent);
    }

    private static RzTheme ThemeWithAdditionalProperties()
    {
        var theme = new ArcticTheme { AdditionalProperties = new() { ["--sidebar-width"] = "16rem" } };
        theme.Light = new RzThemeVariant
        {
            Primary = new Color("oklch(0.5 0.2 260)", "primary"),
            Radius = "0.5rem",
            AdditionalProperties = new() { ["--brand"] = "oklch(0.5 0.2 260)" }
        };
        theme.Dark = new RzThemeVariant
        {
            Primary = new Color("oklch(0.7 0.1 260)", "primary"),
            Radius = "0.5rem",
            AdditionalProperties = new() { ["--brand"] = "oklch(0.7 0.1 260)" }
        };
        return theme;
    }

    private static void AssertSameVariant(RzThemeVariant expected, RzThemeVariant actual)
    {
        foreach (var property in typeof(RzThemeVariant).GetProperties(BindingFlags.Public | BindingFlags.Instance))
        {
            var expectedValue = property.GetValue(expected);
            var actualValue = property.GetValue(actual);

            if (property.Name == nameof(RzThemeVariant.AdditionalProperties))
            {
                Assert.NotSame(expectedValue, actualValue);
                Assert.Equal((Dictionary<string, string>)expectedValue!, (Dictionary<string, string>)actualValue!);
            }
            else
            {
                Assert.True(Equals(expectedValue, actualValue), $"RzThemeVariant.{property.Name} was not copied.");
            }
        }
    }

    private sealed class DerivedTheme : RzTheme
    {
        public DerivedTheme(RzTheme source) : base(source)
        {
            Name = "Arctic Pill";
            ThemeCode = "arcticpill";
            RzButton = PillButton;
        }
    }
}
