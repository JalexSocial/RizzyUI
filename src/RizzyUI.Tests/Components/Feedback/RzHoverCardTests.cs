using AngleSharp.Html.Dom;
using Bunit;

namespace RizzyUI.Tests.Components.Feedback;

public class RzHoverCardTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzHoverCardTests(WebAppFixture fixture) : base(fixture) { }

    [Fact]
    public void Root_RendersAlpineHooksAndDelays()
    {
        var cut = Render<RzHoverCard>(p => p
            .Add(x => x.Id, "hc")
            .Add(x => x.OpenDelay, 150)
            .AddChildContent<HoverCardTrigger>(t => t.AddUnmatched("href", "/profile").AddChildContent("@rizzyui"))
            .AddChildContent<HoverCardContent>(c => c.AddChildContent("Card")));

        var root = cut.Find("[data-slot='hover-card']");
        Assert.Equal("rzHoverCard", root.GetAttribute("x-data"));
        Assert.Equal("hc", root.GetAttribute("data-alpine-root"));
        Assert.Equal("hc-content", root.GetAttribute("data-content-id"));
        Assert.Equal("150", root.GetAttribute("data-open-delay"));
        Assert.Equal("300", root.GetAttribute("data-close-delay"));
    }

    [Fact]
    public void Trigger_IsALinkThatKeepsItsHref()
    {
        var cut = Render<RzHoverCard>(p => p
            .AddChildContent<HoverCardTrigger>(t => t.AddUnmatched("href", "/profile").AddChildContent("@rizzyui")));

        var trigger = cut.Find("[data-slot='hover-card-trigger']");
        Assert.Equal("A", trigger.TagName);
        Assert.Equal("/profile", trigger.GetAttribute("href"));
        Assert.Equal("closed", trigger.GetAttribute("data-state"));
    }

    [Fact]
    public void Content_IsTeleportedHiddenAndCarriesItsPlacement()
    {
        var cut = Render<RzHoverCard>(p => p
            .Add(x => x.Id, "hc")
            .AddChildContent<HoverCardContent>(c => c
                .Add(x => x.Side, FloatingSide.Right)
                .Add(x => x.Align, Align.Start)
                .Add(x => x.SideOffset, 8)
                .AddChildContent("Card")));

        var template = cut.FindAll("template").Cast<IHtmlTemplateElement>().Single();
        Assert.Equal("body", template.GetAttribute("x-teleport"));
        var content = template.Content.QuerySelector("[data-slot='hover-card-content']")!;
        Assert.Equal("hc-content", content.Id);
        Assert.NotNull(content.GetAttribute("hidden"));
        Assert.Equal("right", content.GetAttribute("data-side"));
        Assert.Equal("start", content.GetAttribute("data-align"));
        Assert.Equal("8", content.GetAttribute("data-side-offset"));
    }
}
