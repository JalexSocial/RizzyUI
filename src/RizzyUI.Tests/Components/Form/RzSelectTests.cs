using AngleSharp.Dom;
using AngleSharp.Html.Dom;
using Bunit;

namespace RizzyUI.Tests.Components.Form;

public class RzSelectTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzSelectTests(WebAppFixture fixture) : base(fixture)
    {
    }

    private IRenderedComponent<RzSelect> RenderSelect(string? value = null, string? name = "Fruit", bool disabled = false, bool invalid = false, bool required = false)
    {
        return Render<RzSelect>(parameters => parameters
            .Add(p => p.Id, "fruit")
            .Add(p => p.Name, name)
            .Add(p => p.Value, value)
            .Add(p => p.Placeholder, "Choose a fruit")
            .Add(p => p.Disabled, disabled)
            .Add(p => p.Invalid, invalid)
            .Add(p => p.Required, required)
            .AddChildContent<SelectTrigger>(t => t.AddChildContent<SelectValue>())
            .AddChildContent<SelectContent>(c => c.AddChildContent<SelectGroup>(g => g
                .AddChildContent<SelectLabel>(l => l.AddChildContent("Fruits"))
                .AddChildContent<SelectItem>(i => i.Add(p => p.Value, "apple").AddChildContent("Apple"))
                .AddChildContent<SelectItem>(i => i.Add(p => p.Value, "banana").AddChildContent("Banana"))
                .AddChildContent<SelectItem>(i => i.Add(p => p.Value, "grapes").Add(p => p.Disabled, true).AddChildContent("Grapes")))));
    }

    // SelectContent is in a teleport <template>: query its content.
    private static IDocumentFragment ListOf(IRenderedComponent<RzSelect> cut) => ((IHtmlTemplateElement)cut.Find("template")).Content;

    [Fact]
    public void List_HasScrollButtonsShownOnlyWhenItCanScroll()
    {
        var list = ListOf(RenderSelect());

        var up = list.QuerySelector("[data-slot='select-scroll-up-button']")!;
        var down = list.QuerySelector("[data-slot='select-scroll-down-button']")!;
        Assert.Equal("canScrollUp", up.GetAttribute("x-show"));
        Assert.Equal("canScrollDown", down.GetAttribute("x-show"));
        // Pointer-only, as in Radix: the keyboard scrolls the list by moving the highlight.
        Assert.Equal("true", up.GetAttribute("aria-hidden"));
        Assert.Equal("startScrollDown", down.GetAttribute("x-on:pointerenter"));
        Assert.Contains("sticky", up.ClassList);
        Assert.Contains("bottom-0", down.ClassList);
        Assert.Equal("updateScrollButtons", list.QuerySelector("[data-slot='select-content']")!.GetAttribute("x-on:scroll"));
    }

    [Fact]
    public void Root_IsTheRzSelectStateRoot()
    {
        var cut = RenderSelect("banana");
        var root = cut.Find("[data-slot=select]");
        Assert.Equal("rzSelect", root.GetAttribute("x-data"));
        Assert.Equal("fruit", root.GetAttribute("data-alpine-root"));
        Assert.Equal("banana", root.GetAttribute("data-value"));
        Assert.Equal("fruit-content", root.GetAttribute("data-content-id"));
        Assert.Equal("Choose a fruit", root.GetAttribute("data-placeholder-text"));
    }

    [Fact]
    public void Trigger_IsASelectOnlyComboboxControllingTheList()
    {
        var cut = RenderSelect();
        var trigger = cut.Find("[data-slot=select-trigger]");
        Assert.Equal("BUTTON", trigger.TagName);
        Assert.Equal("button", trigger.GetAttribute("type"));
        Assert.Equal("combobox", trigger.GetAttribute("role"));
        Assert.Equal("listbox", trigger.GetAttribute("aria-haspopup"));
        Assert.Equal("false", trigger.GetAttribute("aria-expanded"));
        Assert.Equal("fruit-content", trigger.GetAttribute("aria-controls"));
        Assert.Equal("fruit-trigger", trigger.Id);
        Assert.Equal("onTriggerKeydown", trigger.GetAttribute("x-on:keydown"));
        Assert.Equal("toggle", trigger.GetAttribute("x-on:click"));
        Assert.Equal("default", trigger.GetAttribute("data-size"));
    }

    [Fact]
    public void List_IsAListboxLabelledByTheTrigger()
    {
        var cut = RenderSelect();
        var content = ListOf(cut).QuerySelector("[data-slot=select-content]")!;
        Assert.Equal("listbox", content.GetAttribute("role"));
        Assert.Equal("fruit-content", content.Id);
        Assert.Equal("fruit-trigger", content.GetAttribute("aria-labelledby"));
        Assert.Equal("keepTriggerFocus", content.GetAttribute("x-on:mousedown"));
    }

    [Fact]
    public void Items_AreOptionsMarkedWithSelectionAndDisabledState()
    {
        var cut = RenderSelect("banana");
        var items = ListOf(cut).QuerySelectorAll("[data-slot=select-item]");
        Assert.All(items, item => Assert.Equal("option", item.GetAttribute("role")));
        Assert.Equal(["false", "true", "false"], items.Select(i => i.GetAttribute("aria-selected")));
        Assert.Equal("true", items[2].GetAttribute("aria-disabled"));
        Assert.True(items[2].HasAttribute("data-disabled"));
        Assert.Null(items[0].GetAttribute("aria-disabled"));
        Assert.Equal("banana", items[1].GetAttribute("data-value"));
        Assert.Equal("true", items[1].QuerySelector("[data-slot=select-item-indicator-icon]")!.GetAttribute("aria-hidden"));
    }

    [Fact]
    public void Group_IsLabelledByItsLabel()
    {
        var cut = RenderSelect();
        var group = ListOf(cut).QuerySelector("[data-slot=select-group]")!;
        var label = ListOf(cut).QuerySelector("[data-slot=select-label]")!;
        Assert.Equal("group", group.GetAttribute("role"));
        Assert.Equal(label.Id, group.GetAttribute("aria-labelledby"));
    }

    [Fact]
    public void Placeholder_ShowsWhileNothingIsSelected()
    {
        var cut = RenderSelect();
        var trigger = cut.Find("[data-slot=select-trigger]");
        Assert.True(trigger.HasAttribute("data-placeholder"));
        Assert.Equal("Choose a fruit", cut.Find("[data-slot=select-value]").TextContent.Trim());
    }

    [Fact]
    public void Name_RendersAHiddenInputCarryingTheValue()
    {
        var cut = RenderSelect("apple");
        var input = cut.Find("input[type=hidden]");
        Assert.Equal("Fruit", input.GetAttribute("name"));
        Assert.Equal("apple", input.GetAttribute("value"));
        Assert.False(input.HasAttribute("disabled"));
        Assert.False(cut.Find("[data-slot=select-trigger]").HasAttribute("data-placeholder"));
    }

    [Fact]
    public void WithoutName_NoHiddenInputIsRendered()
    {
        var cut = RenderSelect(name: null);
        Assert.Empty(cut.FindAll("input"));
    }

    [Fact]
    public void Disabled_DisablesTheTriggerAndTheHiddenInput()
    {
        var cut = RenderSelect(disabled: true);
        Assert.True(cut.Find("[data-slot=select-trigger]").HasAttribute("disabled"));
        Assert.True(cut.Find("input[type=hidden]").HasAttribute("disabled"));
    }

    [Fact]
    public void InvalidAndRequired_AreExposedOnTheTrigger()
    {
        var cut = RenderSelect(invalid: true, required: true);
        var trigger = cut.Find("[data-slot=select-trigger]");
        Assert.Equal("true", trigger.GetAttribute("aria-invalid"));
        Assert.Equal("true", trigger.GetAttribute("aria-required"));
    }

    [Fact]
    public void SelectItem_OutsideASelect_Throws()
    {
        Assert.Throws<InvalidOperationException>(() => Render<SelectItem>(p => p.Add(x => x.Value, "a")));
    }
}
