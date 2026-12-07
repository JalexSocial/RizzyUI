using Bunit;

namespace RizzyUI.Tests.Components.Form.RzToggleGroup;

public class RzToggleGroupTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzToggleGroupTests(WebAppFixture fixture) : base(fixture)
    {
    }

    [Fact]
    public void SingleGroup_RendersRadioSemanticsAndThePressedStateOnTheServer()
    {
        var cut = Render<global::RizzyUI.RzToggleGroup>(p => p
            .Add(x => x.Id, "align")
            .Add(x => x.DefaultValue, "center")
            .Add(x => x.AriaLabel, "Text alignment")
            .AddChildContent<ToggleGroupItem>(i => i.Add(x => x.Value, "left").AddChildContent("L"))
            .AddChildContent<ToggleGroupItem>(i => i.Add(x => x.Value, "center").AddChildContent("C")));

        var root = cut.Find("[data-slot='toggle-group']");
        Assert.Equal("group", root.GetAttribute("role"));
        Assert.Equal("Text alignment", root.GetAttribute("aria-label"));
        Assert.Equal("rzToggleGroup", root.GetAttribute("x-data"));
        Assert.Equal("align", root.GetAttribute("data-alpine-root"));
        Assert.Equal("single", root.GetAttribute("data-type"));

        var items = cut.FindAll("[data-slot='toggle-group-item']");
        Assert.All(items, item =>
        {
            Assert.Equal("radio", item.GetAttribute("role"));
            Assert.Equal("button", item.GetAttribute("type"));
            Assert.Null(item.GetAttribute("aria-pressed"));
        });
        Assert.Equal("false", items[0].GetAttribute("aria-checked"));
        Assert.Equal("true", items[1].GetAttribute("aria-checked"));
        Assert.Equal("on", items[1].GetAttribute("data-state"));
    }

    [Fact]
    public void MultipleGroup_RendersTogglePressedStateAndHiddenInputsForPressedItems()
    {
        var cut = Render<global::RizzyUI.RzToggleGroup>(p => p
            .Add(x => x.Type, ToggleGroupType.Multiple)
            .Add(x => x.Name, "fmt")
            .Add(x => x.DefaultValues, new[] { "bold" })
            .AddChildContent<ToggleGroupItem>(i => i.Add(x => x.Value, "bold").AddChildContent("B"))
            .AddChildContent<ToggleGroupItem>(i => i.Add(x => x.Value, "italic").Add(x => x.Disabled, true).AddChildContent("I")));

        var items = cut.FindAll("[data-slot='toggle-group-item']");
        Assert.Null(items[0].GetAttribute("role"));
        Assert.Equal("true", items[0].GetAttribute("aria-pressed"));
        Assert.Equal("false", items[1].GetAttribute("aria-pressed"));
        Assert.NotNull(items[1].GetAttribute("disabled"));

        var inputs = cut.FindAll("input[data-toggle-group-input]");
        Assert.Equal(2, inputs.Count);
        Assert.All(inputs, input => Assert.Equal("fmt", input.GetAttribute("name")));
        Assert.Null(inputs[0].GetAttribute("disabled"));
        Assert.NotNull(inputs[1].GetAttribute("disabled"));
    }

    [Fact]
    public void IconOnlyItem_UsesItsAriaLabel()
    {
        var cut = Render<global::RizzyUI.RzToggleGroup>(p => p
            .AddChildContent<ToggleGroupItem>(i => i.Add(x => x.Value, "bold").Add(x => x.AriaLabel, "Toggle bold")));

        Assert.Equal("Toggle bold", cut.Find("[data-slot='toggle-group-item']").GetAttribute("aria-label"));
    }
}
