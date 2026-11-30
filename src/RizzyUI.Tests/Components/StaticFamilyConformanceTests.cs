using Bunit;
using Microsoft.AspNetCore.Components;

namespace RizzyUI.Tests.Components;

/// <summary>
/// Component architecture conformance (P4c): the SSR contract of the static families that had no direct
/// test. Each renders without error and its root keeps the caller's id, merges the caller's class with
/// its own, passes unmatched attributes through, and carries its data-slot (D-20). Interactive families
/// are covered by their own bUnit, JS and browser suites.
/// </summary>
public class StaticFamilyConformanceTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public StaticFamilyConformanceTests(WebAppFixture fixture) : base(fixture)
    {
    }

    public static TheoryData<Type, string> StaticComponents() => new()
    {
        { typeof(FieldContent), "field-content" },
        { typeof(FieldLegend), "field-legend" },
        { typeof(FieldDescription), "field-description" },
        { typeof(FieldSeparator), "field-separator" },
        { typeof(FieldTitle), "field-label" }, // shadcn/ui parity: FieldTitle uses the field-label slot
        { typeof(InputGroupAddon), "input-group-addon" },
        { typeof(InputGroupButton), "input-group-button" },
        { typeof(InputGroupText), "input-group-text" },
        { typeof(RzInputGroup), "input-group" },
        { typeof(RzParagraph), "paragraph" },
        { typeof(RzSearchButton), "search-button" },
        { typeof(RzBrowser), "browser" },
    };

    [Theory]
    [MemberData(nameof(StaticComponents))]
    public void Root_keeps_caller_id_class_and_attributes(Type component, string slot)
    {
        var cut = Render(builder =>
        {
            builder.OpenComponent(0, component);
            builder.AddAttribute(1, "id", "probe-id");
            builder.AddAttribute(2, "class", "probe-class");
            builder.AddAttribute(3, "data-probe", "yes");
            builder.AddAttribute(4, "ChildContent", (RenderFragment)(b => b.AddContent(0, "Probe")));
            builder.CloseComponent();
        });

        var root = cut.Find("[data-probe]");
        Assert.Equal("yes", root.GetAttribute("data-probe"));
        Assert.Equal("probe-id", root.GetAttribute("id"));
        Assert.Contains("probe-class", root.ClassList);
        Assert.Equal(slot, root.GetAttribute("data-slot"));
    }
}
