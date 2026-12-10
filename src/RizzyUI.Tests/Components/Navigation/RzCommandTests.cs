using Bunit;
using Microsoft.AspNetCore.Components;

namespace RizzyUI.Tests.Components.Navigation;

public class RzCommandTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzCommandTests(WebAppFixture fixture) : base(fixture) { }

    [Fact]
    public void RzCommand_RendersDataSlotAriaAndAlpineAttributes()
    {
        var cut = Render<global::RizzyUI.RzCommand>(p => p
            .Add(x => x.Loop, true)
            .Add(x => x.ShouldFilter, false)
            .Add(x => x.ServerFiltering, true)
            .Add(x => x.FetchTrigger, FetchTrigger.OnOpen)
            .Add(x => x.AriaLabel, "Command palette"));

        var root = cut.Find("[data-slot='command']");
        Assert.Equal("rzCommand", root.GetAttribute("x-data"));
        Assert.Equal(cut.Instance.Id, root.GetAttribute("data-alpine-root"));
        Assert.Equal("true", root.GetAttribute("data-loop"));
        Assert.Equal("false", root.GetAttribute("data-should-filter"));
        Assert.Equal("on-open", root.GetAttribute("data-fetch-trigger"));
        Assert.Equal("Command palette", root.GetAttribute("aria-label"));
    }

    [Fact]
    public void RzCommand_InlineItemsSerializeWhenItemsUrlMissing()
    {
        var items = new ICommandItemData[]
        {
            new CommandItemData { Value = "new", Name = "New file" }
        };

        var cut = Render<global::RizzyUI.RzCommand>(p => p.Add(x => x.Items, items));

        var script = cut.Find($"script#{cut.Instance.Id}-data");
        Assert.Equal("application/json", script.GetAttribute("type"));
        Assert.Contains("\"value\":\"new\"", script.TextContent);
    }

    [Fact]
    public void RzCommand_WhenItemsUrlProvided_DoesNotRenderInlineJson()
    {
        var cut = Render<global::RizzyUI.RzCommand>(p => p
            .Add(x => x.ItemsUrl, "/api/commands")
            .Add(x => x.Items, [new CommandItemData { Value = "x", Name = "X" }]));

        Assert.Empty(cut.FindAll($"script#{cut.Instance.Id}-data"));
        var root = cut.Find("[data-slot='command']");
        Assert.Equal("/api/commands", root.GetAttribute("data-items-url"));
    }

    [Fact]
    public void CommandInput_FramesTheSearchIconAndInputInAnInputGroup()
    {
        var cut = Render<global::RizzyUI.RzCommand>(p => p
            .Add(x => x.ChildContent, (RenderFragment)(builder =>
            {
                builder.OpenComponent<CommandInput>(0);
                builder.CloseComponent();
            })));

        var group = cut.Find("[data-slot='command-input-wrapper'] > [data-slot='input-group']");
        var addon = group.QuerySelector("[data-slot='input-group-addon']");
        Assert.NotNull(addon);
        Assert.Equal("inline-start", addon!.GetAttribute("data-align"));
        Assert.NotNull(addon.QuerySelector("svg"));
        Assert.NotNull(group.QuerySelector("input[data-slot='command-input'][role='combobox']"));
    }

    [Fact]
    public void CommandGroup_GivesItsClassesAndACmdkHeadingToTheRenderedGroup()
    {
        var cut = Render<global::RizzyUI.RzCommand>(p => p
            .Add(x => x.ChildContent, (RenderFragment)(builder =>
            {
                builder.OpenComponent<CommandGroup>(0);
                builder.AddComponentParameter(1, nameof(CommandGroup.Heading), "Suggestions");
                builder.CloseComponent();
            })));

        var group = cut.Find("[data-slot='command-group']");
        Assert.Contains("overflow-hidden", group.GetAttribute("data-group-class"));
        Assert.Matches("<div[^>]*data-slot=\"command-group-heading\"[^>]*cmdk-group-heading", cut.Markup);
    }
}
