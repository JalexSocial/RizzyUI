using AngleSharp.Dom;
using AngleSharp.Html.Dom;
using Bunit;

namespace RizzyUI.Tests.Components.Navigation;

public class RzDropdownMenuItemsTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzDropdownMenuItemsTests(WebAppFixture fixture) : base(fixture) { }

    private IRenderedComponent<RzDropdownMenu> RenderMenu() =>
        Render<RzDropdownMenu>(p => p
            .Add(x => x.Id, "dd")
            .AddChildContent<DropdownMenuTrigger>(t => t.AddChildContent("GPT-5"))
            .AddChildContent<DropdownMenuContent>(c => c
                .AddChildContent<DropdownMenuRadioGroup>(g => g
                    .Add(x => x.Name, "model")
                    .Add(x => x.Value, "gpt-5")
                    .AddChildContent<DropdownMenuRadioItem>(i => i.Add(x => x.Value, "gpt-5").AddChildContent("GPT-5"))
                    .AddChildContent<DropdownMenuRadioItem>(i => i.Add(x => x.Value, "sonnet").Add(x => x.Disabled, true).AddChildContent("Claude Sonnet")))
                .AddChildContent<DropdownMenuCheckboxItem>(i => i.Add(x => x.Value, "search").Add(x => x.Checked, true).AddChildContent("Web Search"))));

    private static IElement InContent(IRenderedComponent<RzDropdownMenu> cut, string selector) =>
        cut.FindAll("template").Cast<IHtmlTemplateElement>()
            .Select(t => t.Content.QuerySelector(selector))
            .First(e => e is not null)!;

    private static IHtmlCollection<IElement> AllInContent(IRenderedComponent<RzDropdownMenu> cut, string selector) =>
        cut.FindAll("template").Cast<IHtmlTemplateElement>().First().Content.QuerySelectorAll(selector);

    [Fact]
    public void RadioGroup_RendersAGroupTheRuntimeCanFind()
    {
        var group = InContent(RenderMenu(), "[data-slot='dropdown-menu-radio-group']");
        Assert.Equal("group", group.GetAttribute("role"));
        Assert.True(group.HasAttribute("data-dropdown-menu-radio-group"));
        Assert.Equal("model", group.GetAttribute("data-name"));
        Assert.Equal("gpt-5", group.GetAttribute("data-value"));
    }

    [Fact]
    public void RadioItems_AreMenuItemRadiosCheckedFromTheGroupValue()
    {
        var items = AllInContent(RenderMenu(), "[data-slot='dropdown-menu-radio-item']");
        Assert.Equal(2, items.Length);
        Assert.All(items, item =>
        {
            Assert.Equal("menuitemradio", item.GetAttribute("role"));
            Assert.Equal("BUTTON", item.TagName);
            Assert.Equal("button", item.GetAttribute("type"));
            Assert.Equal("-1", item.GetAttribute("tabindex"));
            Assert.Equal("handleItemClick", item.GetAttribute("x-on:click"));
            Assert.Equal("handleItemMouseEnter", item.GetAttribute("x-on:mouseenter"));
        });
        Assert.Equal("true", items[0].GetAttribute("aria-checked"));
        Assert.Equal("checked", items[0].GetAttribute("data-state"));
        Assert.Equal("false", items[1].GetAttribute("aria-checked"));
        Assert.Equal("unchecked", items[1].GetAttribute("data-state"));
        Assert.Equal("sonnet", items[1].GetAttribute("data-value"));
    }

    [Fact]
    public void DisabledRadioItem_IsSkippedByTheRuntime()
    {
        var item = AllInContent(RenderMenu(), "[data-slot='dropdown-menu-radio-item']")[1];
        Assert.Equal("true", item.GetAttribute("aria-disabled"));
        Assert.True(item.HasAttribute("disabled"));
        Assert.True(item.HasAttribute("data-disabled"));
    }

    [Fact]
    public void Indicators_AreHiddenFromAssistiveTechnology()
    {
        var cut = RenderMenu();
        Assert.Equal("true", InContent(cut, "[data-slot='dropdown-menu-radio-item'] [data-slot='dropdown-menu-item-indicator']").GetAttribute("aria-hidden"));
        Assert.Equal("true", InContent(cut, "[data-slot='dropdown-menu-checkbox-item'] [data-slot='dropdown-menu-item-indicator']").GetAttribute("aria-hidden"));
    }

    [Fact]
    public void CheckboxItem_IsAMenuItemCheckboxWithItsCheckedState()
    {
        var item = InContent(RenderMenu(), "[data-slot='dropdown-menu-checkbox-item']");
        Assert.Equal("menuitemcheckbox", item.GetAttribute("role"));
        Assert.Equal("true", item.GetAttribute("aria-checked"));
        Assert.Equal("checked", item.GetAttribute("data-state"));
        Assert.Equal("search", item.GetAttribute("data-value"));
        Assert.Equal("handleItemClick", item.GetAttribute("x-on:click"));
    }

    [Fact]
    public void RadioItem_OutsideAGroup_Throws()
    {
        Assert.ThrowsAny<Exception>(() => Render<DropdownMenuRadioItem>(p => p.Add(x => x.Value, "x").AddChildContent("X")));
    }
}
