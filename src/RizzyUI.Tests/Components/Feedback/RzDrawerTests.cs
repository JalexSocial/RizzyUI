using AngleSharp;
using Bunit;

namespace RizzyUI.Tests.Components.Feedback;

public class RzDrawerTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzDrawerTests(WebAppFixture fixture) : base(fixture)
    {
    }

    private IRenderedComponent<RzDrawer> RenderDrawer(DrawerDirection? direction = null)
    {
        return Render<RzDrawer>(parameters =>
        {
            parameters.Add(p => p.Id, "goal");
            if (direction is { } d) parameters.Add(p => p.Direction, d);
            parameters
                .AddChildContent<DrawerTrigger>(t => t.AddChildContent("Open"))
                .AddChildContent<DrawerContent>(c => c.AddChildContent<DrawerHeader>(h => h
                    .AddChildContent<DrawerTitle>(t => t.AddChildContent("Move Goal"))
                    .AddChildContent<DrawerDescription>(t => t.AddChildContent("Set your goal."))));
        });
    }

    [Fact]
    public void Root_UsesTheSheetRuntimeWithItsOwnCloseEvent()
    {
        var cut = RenderDrawer();
        var root = cut.Find("[data-slot=drawer]");
        Assert.Equal("rzSheet", root.GetAttribute("x-data"));
        Assert.Equal("goal", root.GetAttribute("data-alpine-root"));
        Assert.Equal("rz:drawer-close", root.GetAttribute("data-close-event-name"));
        Assert.Equal("true", root.GetAttribute("data-modal"));
    }

    [Fact]
    public void Panel_IsALabelledDialogWithTheSheetRefAndFocusTrap()
    {
        var cut = RenderDrawer();
        var html = cut.Find("template").ToHtml() ?? string.Empty;
        Assert.Contains("x-ref=\"rzSheetPanel\"", html);
        Assert.Contains("x-trap.noreturn.noautofocus=\"nestedTrapActive\"", html);
        Assert.Contains("x-bind:role=\"modal ? 'dialog' : 'complementary'\"", html);
        Assert.Contains("aria-labelledby=\"goal-title\"", html);
        Assert.Contains("aria-describedby=\"goal-description\"", html);
        Assert.Contains("id=\"goal-title\"", html);
        Assert.Contains("id=\"goal-description\"", html);
    }

    [Theory]
    [InlineData(null, "bottom")]
    [InlineData(DrawerDirection.Right, "right")]
    [InlineData(DrawerDirection.Top, "top")]
    public void Panel_CarriesTheDirectionForTheStyles(DrawerDirection? direction, string expected)
    {
        var cut = RenderDrawer(direction);
        var html = cut.Find("template").ToHtml() ?? string.Empty;
        Assert.Contains($"data-vaul-drawer-direction=\"{expected}\"", html);
    }

    [Fact]
    public void Handle_IsHiddenFromAssistiveTechnology()
    {
        var cut = RenderDrawer();
        var html = cut.Find("template").ToHtml() ?? string.Empty;
        Assert.Contains("data-slot=\"drawer-handle\" aria-hidden=\"true\"", html);
    }

    [Fact]
    public void Trigger_IsAButtonThatOpensTheDrawer()
    {
        var cut = RenderDrawer();
        var trigger = cut.Find("[data-slot=drawer-trigger]");
        Assert.Equal("BUTTON", trigger.TagName);
        Assert.Equal("button", trigger.GetAttribute("type"));
        Assert.Equal("show", trigger.GetAttribute("x-on:click"));
    }

    [Fact]
    public void DrawerContent_OutsideADrawer_Throws()
    {
        Assert.Throws<InvalidOperationException>(() => Render<DrawerContent>());
    }
}
