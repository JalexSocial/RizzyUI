using Bunit;

namespace RizzyUI.Tests.Components.Chat;

public class ChatComponentsTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public ChatComponentsTests(WebAppFixture fixture) : base(fixture) { }

    [Fact]
    public void Message_RendersItsAlignmentAndParts()
    {
        var cut = Render<RzMessage>(p => p
            .Add(x => x.Align, MessageAlign.End)
            .AddChildContent<MessageAvatar>(a => a.AddChildContent("MT"))
            .AddChildContent<MessageContent>(c => c
                .AddChildContent<MessageHeader>(h => h.AddChildContent("Me"))
                .AddChildContent<MessageFooter>(f => f.AddChildContent("Read"))));

        Assert.Equal("end", cut.Find("[data-slot='message']").GetAttribute("data-align"));
        Assert.NotNull(cut.Find("[data-slot='message-avatar']"));
        Assert.NotNull(cut.Find("[data-slot='message-header']"));
        Assert.NotNull(cut.Find("[data-slot='message-footer']"));
    }

    [Theory]
    [InlineData(BubbleVariant.Tinted, "tinted")]
    [InlineData(BubbleVariant.Destructive, "destructive")]
    public void Bubble_RendersVariantAndReactions(BubbleVariant variant, string expected)
    {
        var cut = Render<RzBubble>(p => p
            .Add(x => x.Variant, variant)
            .AddChildContent<BubbleContent>(c => c.AddChildContent("Hi"))
            .AddChildContent<BubbleReactions>(r => r.Add(x => x.Side, BubbleReactionsSide.Top).AddChildContent("3")));

        var bubble = cut.Find("[data-slot='bubble']");
        Assert.Equal(expected, bubble.GetAttribute("data-variant"));
        Assert.Contains("top-0", cut.Find("[data-slot='bubble-reactions']").ClassList);
    }

    [Fact]
    public void BubbleContent_AsChild_MergesOntoAButton()
    {
        var cut = Render<RzBubble>(p => p
            .AddChildContent<BubbleContent>(c => c
                .Add(x => x.AsChild, true)
                .AddChildContent("<button type=\"button\">Retry</button>")));

        var button = cut.Find("button");
        Assert.Equal("bubble-content", button.GetAttribute("data-slot"));
        Assert.Empty(cut.FindAll("div[data-slot='bubble-content']"));
    }

    [Theory]
    [InlineData(AttachmentState.Uploading, "true")]
    [InlineData(AttachmentState.Processing, "true")]
    [InlineData(AttachmentState.Error, null)]
    [InlineData(AttachmentState.Done, null)]
    public void Attachment_RendersStateAndBusyWhileWorking(AttachmentState state, string? busy)
    {
        var cut = Render<RzAttachment>(p => p
            .Add(x => x.State, state)
            .AddChildContent<AttachmentContent>(c => c.AddChildContent<AttachmentTitle>(t => t.AddChildContent("a.pdf"))));

        var root = cut.Find("[data-slot='attachment']");
        Assert.Equal(state.ToString().ToLowerInvariant(), root.GetAttribute("data-state"));
        Assert.Equal(busy, root.GetAttribute("aria-busy"));
    }

    [Fact]
    public void AttachmentActionAndTrigger_AreButtons()
    {
        var cut = Render<RzAttachment>(p => p
            .AddChildContent<AttachmentTrigger>(t => t.AddUnmatched("aria-label", "Open a.pdf"))
            .AddChildContent<AttachmentActions>(a => a
                .AddChildContent<AttachmentAction>(b => b.AddUnmatched("aria-label", "Remove a.pdf").AddChildContent("x"))));

        Assert.Equal("Open a.pdf", cut.Find("button[data-slot='attachment-trigger']").GetAttribute("aria-label"));
        Assert.Equal("Remove a.pdf", cut.Find("button[data-slot='attachment-action']").GetAttribute("aria-label"));
    }

    [Fact]
    public void Marker_RendersVariantAndAsChild()
    {
        var cut = Render<RzMarker>(p => p
            .Add(x => x.Variant, MarkerVariant.Separator)
            .Add(x => x.AsChild, true)
            .AddChildContent("<a href=\"#earlier\">Show earlier</a>"));

        var link = cut.Find("a");
        Assert.Equal("marker", link.GetAttribute("data-slot"));
        Assert.Equal("separator", link.GetAttribute("data-variant"));
    }

    [Theory]
    [InlineData(TraceStatus.Running, "running")]
    [InlineData(TraceStatus.Error, "error")]
    [InlineData(TraceStatus.Pending, "pending")]
    [InlineData(TraceStatus.Done, null)]
    public void TraceLine_RendersStatus(TraceStatus status, string? expected)
    {
        var cut = Render<RzTrace>(p => p
            .AddChildContent<TraceLine>(l => l
                .Add(x => x.Status, status)
                .AddChildContent<TraceIcon>(i => i.AddChildContent("*"))
                .AddChildContent<TraceTitle>(t => t.AddChildContent("Step"))));

        Assert.Equal(expected, cut.Find("[data-slot='trace-line']").GetAttribute("data-status"));
        Assert.Equal("true", cut.Find("[data-slot='trace-icon']").GetAttribute("aria-hidden"));
    }

    [Fact]
    public void TraceCollapsible_IsACollapsibleWithAButtonTrigger()
    {
        var cut = Render<RzTrace>(p => p
            .AddChildContent<TraceCollapsible>(c => c
                .Add(x => x.DefaultOpen, true)
                .AddChildContent<TraceCollapsibleTrigger>(t => t.AddChildContent("Thought"))
                .AddChildContent<TraceCollapsibleContent>(d => d.AddChildContent("Details"))));

        Assert.Equal("rzCollapsible", cut.Find("[data-slot='trace-collapsible']").GetAttribute("x-data"));
        var trigger = cut.Find("[data-slot='trace-collapsible-trigger']");
        Assert.Equal("BUTTON", trigger.TagName);
        Assert.Equal("button", trigger.GetAttribute("type"));
        Assert.NotNull(cut.Find("[data-slot='trace-collapsible-content']"));
    }

    [Fact]
    public void MessageScroller_RendersARegionWithALogAndAnInertButton()
    {
        var cut = Render<RzMessageScroller>(p => p
            .Add(x => x.AutoScroll, true)
            .AddChildContent<MessageScrollerViewport>(v => v
                .AddChildContent<MessageScrollerContent>(c => c
                    .AddChildContent<MessageScrollerItem>(i => i.Add(x => x.MessageId, "m1").Add(x => x.ScrollAnchor, true).AddChildContent("Hi"))))
            .AddChildContent<MessageScrollerButton>());

        var root = cut.Find("[data-slot='message-scroller']");
        Assert.Equal("rzMessageScroller", root.GetAttribute("x-data"));
        Assert.Equal("true", root.GetAttribute("data-auto-scroll"));

        var viewport = cut.Find("[data-slot='message-scroller-viewport']");
        Assert.Equal("region", viewport.GetAttribute("role"));
        Assert.Equal("0", viewport.GetAttribute("tabindex"));
        Assert.Equal("Messages", viewport.GetAttribute("aria-label"));

        var log = cut.Find("[data-slot='message-scroller-content']");
        Assert.Equal("log", log.GetAttribute("role"));
        Assert.Equal("additions", log.GetAttribute("aria-relevant"));
        Assert.NotNull(log.LastElementChild!.GetAttribute("data-message-scroller-spacer"));

        var item = cut.Find("[data-slot='message-scroller-item']");
        Assert.Equal("m1", item.GetAttribute("data-message-id"));
        Assert.Equal("true", item.GetAttribute("data-scroll-anchor"));

        var button = cut.Find("[data-slot='message-scroller-button']");
        Assert.NotNull(button.GetAttribute("inert"));
        Assert.Equal("-1", button.GetAttribute("tabindex"));
        Assert.Equal("end", button.GetAttribute("data-direction"));
    }
}
