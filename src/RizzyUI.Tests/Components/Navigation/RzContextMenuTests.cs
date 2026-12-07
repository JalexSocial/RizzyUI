using AngleSharp.Dom;
using AngleSharp.Html.Dom;
using Bunit;

namespace RizzyUI.Tests.Components.Navigation;

public class RzContextMenuTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzContextMenuTests(WebAppFixture fixture) : base(fixture) { }

    private static IElement InTemplates(IRenderedComponent<global::RizzyUI.RzContextMenu> cut, string selector) =>
        cut.FindAll("template").Cast<IHtmlTemplateElement>()
            .SelectMany(t => new[] { t.Content.QuerySelector(selector) }
                .Concat(t.Content.QuerySelectorAll("template").Cast<IHtmlTemplateElement>().Select(n => n.Content.QuerySelector(selector))))
            .First(e => e is not null)!;

    private IRenderedComponent<global::RizzyUI.RzContextMenu> RenderMenu() =>
        Render<global::RizzyUI.RzContextMenu>(p => p
            .Add(x => x.Id, "cm")
            .AddChildContent<ContextMenuTrigger>(t => t.AddChildContent("Right click here"))
            .AddChildContent<ContextMenuContent>(c => c
                .AddChildContent<ContextMenuItem>(i => i.Add(x => x.Value, "back").AddChildContent("Back"))
                .AddChildContent<ContextMenuItem>(i => i.Add(x => x.Disabled, true).AddChildContent("Forward"))
                .AddChildContent<ContextMenuCheckboxItem>(i => i.Add(x => x.Checked, true).AddChildContent("Show Bookmarks"))
                .AddChildContent<ContextMenuRadioGroup>(g => g
                    .Add(x => x.Name, "person")
                    .Add(x => x.Value, "pedro")
                    .AddChildContent<ContextMenuRadioItem>(i => i.Add(x => x.Value, "pedro").AddChildContent("Pedro"))
                    .AddChildContent<ContextMenuRadioItem>(i => i.Add(x => x.Value, "colm").AddChildContent("Colm")))
                .AddChildContent<ContextMenuSub>(s => s
                    .Add(x => x.Id, "tools")
                    .AddChildContent<ContextMenuSubTrigger>(t => t.AddChildContent("More Tools"))
                    .AddChildContent<ContextMenuSubContent>(sc => sc
                        .AddChildContent<ContextMenuItem>(i => i.AddChildContent("Save Page"))))));

    [Fact]
    public void Root_RendersAlpineHooksAndPointsAtItsContent()
    {
        var cut = RenderMenu();
        var root = cut.Find("[data-slot='context-menu']");
        Assert.Equal("rzContextMenu", root.GetAttribute("x-data"));
        Assert.Equal("cm", root.GetAttribute("data-alpine-root"));
        Assert.Equal("cm-content", root.GetAttribute("data-content-id"));

        var trigger = cut.Find("[data-slot='context-menu-trigger']");
        Assert.Equal("cm-trigger", trigger.Id);
        Assert.Equal("closed", trigger.GetAttribute("data-state"));
        Assert.NotNull(trigger.GetAttribute("data-context-menu-trigger"));
    }

    [Fact]
    public void Content_IsATeleportedHiddenMenuLabelledByTheTrigger()
    {
        var cut = RenderMenu();
        var content = InTemplates(cut, "[data-slot='context-menu-content']");
        Assert.Equal("menu", content.GetAttribute("role"));
        Assert.Equal("cm-content", content.Id);
        Assert.Equal("-1", content.GetAttribute("tabindex"));
        Assert.Equal("cm-trigger", content.GetAttribute("aria-labelledby"));
        Assert.Equal("cm", content.GetAttribute("data-owner"));
        Assert.NotNull(content.GetAttribute("hidden"));
    }

    [Fact]
    public void Items_RenderMenuRolesCheckedStatesAndDisabledState()
    {
        var cut = RenderMenu();
        var content = InTemplates(cut, "[data-slot='context-menu-content']");
        var items = content.QuerySelectorAll("[data-slot='context-menu-item']");
        Assert.Equal("menuitem", items[0].GetAttribute("role"));
        Assert.Equal("back", items[0].GetAttribute("data-value"));
        Assert.Equal("true", items[1].GetAttribute("aria-disabled"));

        var checkbox = content.QuerySelector("[data-slot='context-menu-checkbox-item']")!;
        Assert.Equal("menuitemcheckbox", checkbox.GetAttribute("role"));
        Assert.Equal("true", checkbox.GetAttribute("aria-checked"));

        var radios = content.QuerySelectorAll("[data-slot='context-menu-radio-item']");
        Assert.Equal("menuitemradio", radios[0].GetAttribute("role"));
        Assert.Equal("true", radios[0].GetAttribute("aria-checked"));
        Assert.Equal("false", radios[1].GetAttribute("aria-checked"));
        Assert.Equal("person", content.QuerySelector("[data-slot='context-menu-radio-group']")!.GetAttribute("data-name"));
    }

    [Fact]
    public void SubTrigger_DescribesItsPopup()
    {
        var cut = RenderMenu();
        var trigger = InTemplates(cut, "[data-slot='context-menu-sub-trigger']");
        Assert.Equal("menuitem", trigger.GetAttribute("role"));
        Assert.Equal("menu", trigger.GetAttribute("aria-haspopup"));
        Assert.Equal("false", trigger.GetAttribute("aria-expanded"));
        Assert.Equal("tools-content", trigger.GetAttribute("aria-controls"));

        var sub = InTemplates(cut, "[data-slot='context-menu-sub-content']");
        Assert.Equal("menu", sub.GetAttribute("role"));
        Assert.Equal("tools-trigger", sub.GetAttribute("aria-labelledby"));
        Assert.Equal("cm", sub.GetAttribute("data-owner"));
    }
}
