using Bunit;
using RizzyUI.Variants;

namespace RizzyUI.Tests.Components;

public class RzThemeDerivedStylesTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    private static readonly TvDescriptor<RzComponent<FormInputSlots>, FormInputSlots> SquareInput =
        new(extends: FormInputStyles.DefaultDescriptor, @base: "rounded-none h-11");

    public RzThemeDerivedStylesTests(WebAppFixture fixture) : base(fixture)
    {
    }

    // The base slot's combined classes, parent first. The last class of a kind is the one that applies.
    private static string[] BaseClasses(ITvDescriptor descriptor) =>
        descriptor.Slots.Values.Single().Split(' ', StringSplitOptions.RemoveEmptyEntries);

    [Fact]
    public void Inputs_FollowTheThemesRzInput()
    {
        var theme = new ArcticTheme().With(t => t.RzInput = SquareInput);

        Assert.Same(SquareInput, ((ITvDescriptor)theme.RzInputText).Extends);
        Assert.Same(SquareInput, ((ITvDescriptor)theme.RzInputNumber).Extends);
        Assert.Same(SquareInput, ((ITvDescriptor)theme.SidebarInput).Extends);
        Assert.Same(theme.RzInputText, theme.RzInputText);
    }

    [Fact]
    public void AThemesRzInput_ReachesARenderedTextInput()
    {
        var theme = new ArcticTheme().With(t => t.RzInput = SquareInput);

        var result = BaseClasses(theme.RzInputText);

        Assert.Contains("rounded-none", result);
        Assert.Contains("h-11", result);
        Assert.Equal("h-11", result.Last(c => c.StartsWith("h-")));
    }

    [Fact]
    public void SidebarInput_KeepsItsOwnClassesOnTheThemesRzInput()
    {
        var theme = new ArcticTheme().With(t => t.RzInput = SquareInput);

        var result = BaseClasses(theme.SidebarInput);

        Assert.Contains("rounded-none", result);
        Assert.Equal("h-8", result.Last(c => c.StartsWith("h-")));
        Assert.Contains("bg-background", result);
    }

    [Fact]
    public void SidebarInput_FollowsTheThemesSidebarInputAdditions()
    {
        var additions = new TvDescriptor<RzComponent<SidebarInput.Slots>, SidebarInput.Slots>(@base: "bg-muted h-7");
        var theme = new ArcticTheme().With(t =>
        {
            t.RzInput = SquareInput;
            t.SidebarInputAdditions = additions;
        });

        var result = BaseClasses(theme.SidebarInput);

        Assert.Same(SquareInput, ((ITvDescriptor)theme.SidebarInput).Extends);
        Assert.Contains("rounded-none", result);
        Assert.Contains("bg-muted", result);
        Assert.Equal("h-7", result.Last(c => c.StartsWith("h-")));
    }

    [Fact]
    public void ASetDefinition_StopsFollowing()
    {
        var own = new TvDescriptor<RzComponent<RzInputText.Slots>, RzInputText.Slots>(@base: "h-12");

        var theme = new ArcticTheme().With(t =>
        {
            t.RzInputText = own;
            t.RzInput = SquareInput;
        });

        Assert.Same(own, theme.RzInputText);
        Assert.Same(SquareInput, ((ITvDescriptor)theme.RzInputNumber).Extends);
    }

    [Fact]
    public void ACopy_KeepsFollowing_AndKeepsWhatWasSet()
    {
        var own = new TvDescriptor<RzComponent<RzInputText.Slots>, RzInputText.Slots>(@base: "h-12");
        var source = new ArcticTheme().With(t => t.RzInputText = own);

        var copy = source.With(t => t.RzInput = SquareInput);

        Assert.Same(own, copy.RzInputText);
        Assert.Same(SquareInput, ((ITvDescriptor)copy.RzInputNumber).Extends);
        Assert.Same(FormInputStyles.DefaultDescriptor, ((ITvDescriptor)source.RzInputNumber).Extends);
    }
}
