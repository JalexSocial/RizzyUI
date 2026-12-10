namespace RizzyUI.Variants.Tests.DocsSamples;

/// <summary>
/// The examples on the "Extending Descriptors" docs page (/docs/styling-engine/extending), run against the
/// real RzButton descriptor. Keep the two in step: these tests prove what the page claims.
/// </summary>
public class ExtendingSampleTests : BunitContext
{
    public ExtendingSampleTests() => Services.AddRizzyUIVariants();

    private TwVariants Tv => Services.GetRequiredService<TwVariants>();

    private string? BaseClasses(RzButton button, TvDescriptor<RzComponent<RzButton.Slots>, RzButton.Slots> descriptor)
        => Tv.Invoke<RzComponent<RzButton.Slots>, RzButton.Slots>(button, descriptor)[s => s.Base];

    private static string[] Tokens(string? classes) => (classes ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);

    [Fact]
    public void ExtendingTheBase_KeepsTheVariantsAndCompoundVariants()
    {
        TvDescriptor<RzComponent<RzButton.Slots>, RzButton.Slots> pill = new(
            extends: RzButton.DefaultDescriptor,
            @base: "rounded-full uppercase tracking-wide");

        var tokens = Tokens(BaseClasses(new RzButton { Variant = ThemeVariant.Primary, Outline = true, Size = Size.Medium }, pill));

        Assert.Contains("rounded-full", tokens);
        Assert.DoesNotContain("rounded-md", tokens);
        Assert.Contains("h-9", tokens);
        Assert.Contains("border-primary", tokens);
    }

    [Fact]
    public void AChildVariant_ReplacesTheParentsClassesForTheSameState()
    {
        TvDescriptor<RzComponent<RzButton.Slots>, RzButton.Slots> taller = new(
            extends: RzButton.DefaultDescriptor,
            variants: new()
            {
                [b => ((RzButton)b).Size] = new Variant<Size, RzButton.Slots>
                {
                    [Size.Medium] = "h-11"
                }
            });

        var tokens = Tokens(BaseClasses(new RzButton { Size = Size.Medium }, taller));

        Assert.Contains("h-11", tokens);
        Assert.DoesNotContain("h-9", tokens);
        Assert.Contains("px-2.5", tokens);
    }

    [Fact]
    public void ThemeStyles_LayerByExtendingTheThemesCurrentDescriptor()
    {
        Action<RzTheme> pill = t => t.RzButton = new(extends: t.RzButton, @base: "rounded-full");
        Action<RzTheme> tall = t => t.RzButton = new(
            extends: t.RzButton,
            variants: new()
            {
                [b => ((RzButton)b).Size] = new Variant<Size, RzButton.Slots>
                {
                    [Size.Medium] = "h-11"
                }
            });

        var theme = RzTheme.ArcticTheme.With(pill).With(tall);
        var tokens = Tokens(BaseClasses(new RzButton { Size = Size.Medium }, theme.RzButton));

        Assert.Contains("rounded-full", tokens);
        Assert.Contains("h-11", tokens);
        Assert.DoesNotContain("rounded-md", tokens);
        Assert.DoesNotContain("h-9", tokens);
        Assert.Same(RzButton.DefaultDescriptor, RzTheme.ArcticTheme.RzButton);
    }

    [Fact]
    public void AChildCompoundVariant_ReplacesTheParentsVariantClasses()
    {
        TvDescriptor<RzComponent<RzButton.Slots>, RzButton.Slots> taller = new(
            extends: RzButton.DefaultDescriptor,
            compoundVariants:
            [
                new(b => ((RzButton)b).Size == Size.Medium) { Class = "h-11" }
            ]);

        var tokens = Tokens(BaseClasses(new RzButton { Size = Size.Medium }, taller));

        Assert.Contains("h-11", tokens);
        Assert.DoesNotContain("h-9", tokens);
    }

    [Fact]
    public void AThemeStyle_CanSetSpacingAndDefaults()
    {
        static void Compact(RzTheme t)
        {
            t.Spacing = "0.22rem";
            t.Defaults.Set((RzButton b) => b.Size, Size.Small);
        }

        var theme = RzTheme.ArcticTheme.With(Compact);

        Assert.Equal("0.22rem", theme.Spacing);
        Assert.Equal(1, theme.Defaults.Count);
        Assert.Null(RzTheme.ArcticTheme.Spacing);
        Assert.Equal(0, RzTheme.ArcticTheme.Defaults.Count);
    }

    [Fact]
    public void ADescriptorCanReuseTheDefaultVariants()
    {
        var defaults = RzButton.DefaultDescriptor;
        TvDescriptor<RzComponent<RzButton.Slots>, RzButton.Slots> replaced = new(
            @base: "inline-flex items-center justify-center rounded-full text-sm font-medium",
            variants: defaults.Variants);

        var tokens = Tokens(BaseClasses(new RzButton { Variant = ThemeVariant.Primary, Outline = true }, replaced));

        Assert.Contains("bg-primary", tokens);
        Assert.DoesNotContain("border-primary", tokens);
    }

    [Fact]
    public void AnOverride_RemovesWhatEveryVariantSets()
    {
        var flat = new TvDescriptor<RzComponent<RzButton.Slots>, RzButton.Slots>(
            extends: RzButton.DefaultDescriptor,
            overrides: new()
            {
                [s => s.Base] = "shadow-none text-xs"
            });

        var tokens = Tokens(BaseClasses(new RzButton { Variant = ThemeVariant.Primary, Size = Size.ExtraLarge }, flat));

        Assert.Contains("shadow-none", tokens);
        Assert.Contains("text-xs", tokens);
        Assert.DoesNotContain("shadow-xs", tokens);
        Assert.DoesNotContain("text-lg", tokens);
    }
}
