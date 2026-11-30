using Bunit;
using Microsoft.AspNetCore.Components;

namespace RizzyUI.Tests.Components;

/// <summary>
/// CAC-008: a binding a component computes in C# (TabsTrigger's x-bind:aria-selected, built in
/// GetComponentAttributes) must win over a caller's binding of the same attribute in either Alpine
/// spelling (x-bind:attr or :attr), on the component itself and on every AsChild child path (element,
/// markup, component). Before, a caller's ":aria-selected" survived next to the component's
/// "x-bind:aria-selected" and Alpine applied both.
/// </summary>
public class ComputedBindingAliasTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public ComputedBindingAliasTests(WebAppFixture fixture) : base(fixture)
    {
    }

    private IRenderedComponent<RzTabs> Tabs(Action<ComponentParameterCollectionBuilder<TabsTrigger>> trigger) =>
        Render<RzTabs>(p => p
            .Add(x => x.Id, "tabs")
            .AddChildContent<TabsList>(l => l.AddChildContent<TabsTrigger>(t => trigger(t.Add(x => x.Value, "one")))));

    private static void AssertOnlyComponentBinding(AngleSharp.Dom.IElement trigger)
    {
        Assert.Equal("_attrAriaSelected", trigger.GetAttribute("x-bind:aria-selected"));
        Assert.Null(trigger.GetAttribute(":aria-selected"));
    }

    [Theory]
    [InlineData(":aria-selected")]
    [InlineData("x-bind:aria-selected")]
    public void A_caller_binding_of_a_computed_attribute_is_dropped(string spelling)
    {
        var cut = Tabs(t => t.AddUnmatched(spelling, "'true'").AddChildContent("One"));
        AssertOnlyComponentBinding(cut.Find("[role=tab]"));
    }

    [Theory]
    [InlineData(":aria-selected")]
    [InlineData("x-bind:aria-selected")]
    public void An_element_child_binding_of_a_computed_attribute_is_dropped(string spelling)
    {
        RenderFragment child = b =>
        {
            b.OpenElement(0, "button");
            b.AddAttribute(1, spelling, "'true'");
            b.AddContent(2, "One");
            b.CloseElement();
        };
        var cut = Tabs(t => t.Add(x => x.AsChild, true).Add(x => x.ChildContent, child));
        AssertOnlyComponentBinding(cut.Find("[role=tab]"));
    }

    [Theory]
    [InlineData(":aria-selected")]
    [InlineData("x-bind:aria-selected")]
    public void A_markup_child_binding_of_a_computed_attribute_is_dropped(string spelling)
    {
        var cut = Tabs(t => t.Add(x => x.AsChild, true).AddChildContent($"<button {spelling}=\"'true'\">One</button>"));
        AssertOnlyComponentBinding(cut.Find("[role=tab]"));
    }

    [Theory]
    [InlineData(":aria-selected")]
    [InlineData("x-bind:aria-selected")]
    public void A_component_child_binding_of_a_computed_attribute_is_dropped(string spelling)
    {
        var cut = Tabs(t => t.Add(x => x.AsChild, true)
            .AddChildContent<RzButton>(b => b.AddUnmatched(spelling, "'true'").AddChildContent("One")));
        AssertOnlyComponentBinding(cut.Find("[role=tab]"));
    }

    [Fact]
    public void An_unrelated_caller_binding_is_kept()
    {
        var cut = Tabs(t => t.AddUnmatched(":title", "label").AddChildContent("One"));
        Assert.Equal("label", cut.Find("[role=tab]").GetAttribute(":title"));
    }
}
