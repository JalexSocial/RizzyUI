
using Bunit;

namespace RizzyUI.Tests.Components.Form;

public class RzButtonTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzButtonTests(WebAppFixture fixture) : base(fixture)
    {
    }

    [Fact]
    public void DefaultRender_ShowsButton()
    {
        // Act
        var cut = Render<RzButton>(parameters => parameters
            .Add(p => p.Label, "Click Me")
        );

        // Assert
        var btn = cut.Find("button[data-slot='button']");
        Assert.Contains("Click Me", btn.TextContent);
        Assert.Contains("bg-background", btn.ClassList); // the default variant is shadcn's outline button
        Assert.Equal("outline", btn.GetAttribute("data-variant"));
        Assert.Equal("default", btn.GetAttribute("data-size"));
    }

    [Theory]
    [InlineData(ThemeVariant.Primary, "bg-primary")]
    [InlineData(ThemeVariant.Destructive, "bg-destructive/10")]
    public void VariantParameter_AppliesCorrectClasses(ThemeVariant variant, string expectedClass)
    {
        // Act
        var cut = Render<RzButton>(parameters => parameters
            .Add(p => p.Variant, variant)
        );

        // Assert
        var btn = cut.Find("button");
        Assert.Contains(expectedClass, btn.ClassList);
    }

    [Fact]
    public void Destructive_TextIsDarkerThanTheTintForContrast()
    {
        // shadcn's text-destructive on bg-destructive/10 is 3.98:1; the darker mix replaces it in light mode.
        var cut = Render<RzButton>(parameters => parameters.Add(p => p.Variant, ThemeVariant.Destructive));

        var classes = cut.Find("button").ClassList;
        Assert.Contains("text-[color:color-mix(in_oklab,var(--destructive)_85%,black)]", classes);
        Assert.DoesNotContain("text-destructive", classes);
        Assert.Contains("dark:text-destructive", classes);
    }

    [Theory]
    [InlineData(ThemeVariant.Primary, "primary")]
    [InlineData(ThemeVariant.Information, "info")]
    [InlineData(ThemeVariant.Success, "success")]
    [InlineData(ThemeVariant.Warning, "warning")]
    public void SolidVariants_HoverAtNinetyPercentForContrast(ThemeVariant variant, string color)
    {
        // shadcn's hover:bg-primary/80 left light text at 4.37:1 on a mid-tone primary (Summit's violet).
        var cut = Render<RzButton>(parameters => parameters.Add(p => p.Variant, variant));

        var classes = cut.Find("button").ClassList;
        Assert.Contains($"hover:bg-{color}/90", classes);
        Assert.DoesNotContain($"hover:bg-{color}/80", classes);
    }

    [Theory]
    [InlineData(Size.Small, "h-8")]
    [InlineData(Size.Large, "h-10")]
    public void SizeParameter_AppliesCorrectClasses(Size size, string expectedClass)
    {
        // Act
        var cut = Render<RzButton>(parameters => parameters
            .Add(p => p.Size, size)
        );

        // Assert
        var btn = cut.Find("button");
        Assert.Contains(expectedClass, btn.ClassList);
    }

    [Theory]
    [InlineData(Size.ExtraSmall, "icon-xs", "size-6")]
    [InlineData(Size.Medium, "icon", "size-9")]
    [InlineData(Size.Large, "icon-lg", "size-10")]
    public void IconOnly_RendersASquareButton(Size size, string dataSize, string expectedClass)
    {
        var cut = Render<RzButton>(p => p
            .Add(x => x.Size, size)
            .Add(x => x.IconOnly, true)
            .Add(x => x.AssistiveLabel, "Settings"));

        var btn = cut.Find("button");
        Assert.Equal(dataSize, btn.GetAttribute("data-size"));
        Assert.Contains(expectedClass, btn.ClassList);
        Assert.DoesNotContain("h-9", btn.ClassList);
    }

    [Fact]
    public void OutlineParameter_AppliesOutlineClasses()
    {
        // Act
        var cut = Render<RzButton>(parameters => parameters
            .Add(p => p.Variant, ThemeVariant.Primary)
            .Add(p => p.Outline, true)
        );

        // Assert
        var btn = cut.Find("button");
        Assert.Contains("border-primary", btn.ClassList);
        Assert.Contains("text-primary", btn.ClassList);
        Assert.DoesNotContain("bg-primary", btn.ClassList);
        Assert.Equal("outline", btn.GetAttribute("data-variant"));
    }

    [Fact]
    public void ButtonWithVisibleText_HasNoGenericAriaLabel()
    {
        // A generic default aria-label ("Action Button") replaced the visible text as the
        // accessible name (WCAG 2.5.3 Label in Name). The visible text must name the button.
        var cut = Render<RzButton>(parameters => parameters.Add(p => p.Label, "Save changes"));

        var btn = cut.Find("button");
        Assert.Null(btn.GetAttribute("aria-label"));
        Assert.Equal("Save changes", btn.TextContent.Trim());
    }

    [Fact]
    public void AssistiveLabel_IsRenderedAsAriaLabel()
    {
        var cut = Render<RzButton>(parameters => parameters.Add(p => p.AssistiveLabel, "Close panel"));

        Assert.Equal("Close panel", cut.Find("button").GetAttribute("aria-label"));
    }

    [Fact]
    public void AriaLabelAttribute_IsNotOverwritten()
    {
        var cut = Render<RzButton>(parameters => parameters
            .AddUnmatched("aria-label", "Delete item")
            .Add(p => p.Label, "×"));

        Assert.Equal("Delete item", cut.Find("button").GetAttribute("aria-label"));
    }

    [Fact]
    public void AssistiveLabel_TakesPrecedenceOverAriaLabelAttribute()
    {
        var cut = Render<RzButton>(parameters => parameters
            .AddUnmatched("aria-label", "From attribute")
            .Add(p => p.AssistiveLabel, "From parameter"));

        Assert.Equal("From parameter", cut.Find("button").GetAttribute("aria-label"));
    }
    [Fact]
    public void AsChild_RendersTheChildWithTheButtonStyling()
    {
        // Summit SF-018: <RzButton AsChild><a href> rendered a link inside a button.
        var cut = Render<RzButton>(p => p
            .Add(x => x.AsChild, true)
            .Add(x => x.Variant, ThemeVariant.Primary)
            .AddUnmatched("hx-boost", "true")
            .AddChildContent("<a href=\"/home\" class=\"px-8\">Home</a>"));

        Assert.Empty(cut.FindAll("button"));
        var link = cut.Find("a");
        Assert.Equal("/home", link.GetAttribute("href"));
        Assert.Equal("button", link.GetAttribute("data-slot"));
        Assert.Equal("true", link.GetAttribute("hx-boost"));
        Assert.Contains("bg-primary", link.ClassList);
        Assert.Contains("px-8", link.ClassList); // the child's class wins the padding conflict
        Assert.DoesNotContain("px-2.5", link.ClassList);
        Assert.Equal("default", link.GetAttribute("data-variant"));
        Assert.False(link.HasAttribute("aschild"));
    }

    [Fact]
    public void AsChild_WithoutChildContentThrows()
    {
        Assert.ThrowsAny<Exception>(() => Render<RzButton>(p => p.Add(x => x.AsChild, true)));
    }
}
