using Bunit;

namespace RizzyUI.Tests.Components.Layout;

public class RzResizableTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzResizableTests(WebAppFixture fixture) : base(fixture) { }

    [Fact]
    public void Group_RendersAlpineHooksOrientationAndSettings()
    {
        var cut = Render<RzResizablePanelGroup>(p => p
            .Add(x => x.Id, "layout")
            .Add(x => x.Orientation, Orientation.Vertical)
            .Add(x => x.AutoSaveId, "editor")
            .AddChildContent<ResizablePanel>(panel => panel.Add(x => x.DefaultSize, 25.5)));

        var root = cut.Find("[data-slot='resizable-panel-group']");
        Assert.Equal("rzResizablePanelGroup", root.GetAttribute("x-data"));
        Assert.Equal("layout", root.GetAttribute("data-alpine-root"));
        Assert.Equal("vertical", root.GetAttribute("data-orientation"));
        Assert.Equal("editor", root.GetAttribute("data-auto-save-id"));
        Assert.Equal("10", root.GetAttribute("data-keyboard-step"));
        Assert.Equal("25.5", cut.Find("[data-slot='resizable-panel']").GetAttribute("data-default-size"));
    }

    [Fact]
    public void Panel_RendersItsLimitsAndCollapsedSize()
    {
        var cut = Render<RzResizablePanelGroup>(p => p
            .AddChildContent<ResizablePanel>(panel => panel
                .Add(x => x.MinSize, 20)
                .Add(x => x.MaxSize, 50)
                .Add(x => x.Collapsible, true)
                .Add(x => x.CollapsedSize, 6)));

        var panel = cut.Find("[data-slot='resizable-panel']");
        Assert.Equal("20", panel.GetAttribute("data-min-size"));
        Assert.Equal("50", panel.GetAttribute("data-max-size"));
        Assert.Equal("true", panel.GetAttribute("data-collapsible"));
        Assert.Equal("6", panel.GetAttribute("data-collapsed-size"));
    }

    [Theory]
    [InlineData(Orientation.Horizontal, "vertical")]
    [InlineData(Orientation.Vertical, "horizontal")]
    public void Handle_IsAFocusableSeparatorPerpendicularToTheGroup(Orientation orientation, string expected)
    {
        var cut = Render<RzResizablePanelGroup>(p => p
            .Add(x => x.Orientation, orientation)
            .AddChildContent<ResizableHandle>(h => h.Add(x => x.WithHandle, true)));

        var handle = cut.Find("[data-slot='resizable-handle']");
        Assert.Equal("separator", handle.GetAttribute("role"));
        Assert.Equal("0", handle.GetAttribute("tabindex"));
        Assert.Equal(expected, handle.GetAttribute("aria-orientation"));
        Assert.NotNull(cut.Find("[data-slot='resizable-handle-grip']"));
    }

    [Fact]
    public void DisabledHandle_LeavesTheTabOrder()
    {
        var cut = Render<RzResizablePanelGroup>(p => p
            .AddChildContent<ResizableHandle>(h => h.Add(x => x.Disabled, true)));

        var handle = cut.Find("[data-slot='resizable-handle']");
        Assert.Null(handle.GetAttribute("tabindex"));
        Assert.Equal("true", handle.GetAttribute("aria-disabled"));
    }
}
