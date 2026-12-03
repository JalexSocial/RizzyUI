using Bunit;

namespace RizzyUI.Tests.Components.Navigation;

public class RzMenubarTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzMenubarTests(WebAppFixture fixture) : base(fixture) { }

    [Fact]
    public void RzMenubar_RendersRoleSlotAndAlpineHooks()
    {
        var cut = Render<RzMenubar>(p => p.AddChildContent("Menu"));

        var root = cut.Find("[data-slot='menubar']");
        Assert.Equal("menubar", root.GetAttribute("role"));
        Assert.Equal("rzMenubar", root.GetAttribute("x-data"));
        Assert.Equal(cut.Instance.Id, root.GetAttribute("data-alpine-root"));
    }

    [Fact]
    public void RzMenubar_MergesUserClassWithDefaultClasses()
    {
        var cut = Render<RzMenubar>(p => p
            .AddUnmatched("class", "custom-menubar")
            .AddChildContent("Menu"));

        var root = cut.Find("[data-slot='menubar']");
        Assert.Contains("custom-menubar", root.ClassList);
        Assert.Contains("flex", root.ClassList);
    }

    [Fact]
    public void RzMenubarContent_RendersPopupKeyboardMarkup()
    {
        var cut = Render<RzMenubar>(p => p
            .AddChildContent<MenubarMenu>(menu => menu
                .AddChildContent<MenubarTrigger>(t => t.AddChildContent("File"))
                .AddChildContent<MenubarContent>(c => c.AddChildContent("Item"))));

        Assert.Contains("data-slot=\"menubar-content\"", cut.Markup);
        Assert.Contains("role=\"menu\"", cut.Markup);
        Assert.Contains("tabindex=\"-1\"", cut.Markup);
        Assert.Contains("x-on:keydown=\"handleContentKeydown\"", cut.Markup);
    }

    [Fact]
    public void RzMenubarContent_IsTeleportedIntoTheMenubarsPortal_WhichHoldsTheNestedFocusTrap()
    {
        var cut = Render<RzMenubar>(p => p
            .Add(x => x.Id, "my\"bar")
            .AddChildContent<MenubarMenu>(menu => menu
                .AddChildContent<MenubarTrigger>(t => t.AddChildContent("File"))
                .AddChildContent<MenubarContent>(c => c.AddChildContent("Item"))));

        // One element in <body> holds every menu of the menubar, so inside a modal dialog one nested trap
        // covers moving between menus.
        var templates = cut.FindAll("template").Cast<AngleSharp.Html.Dom.IHtmlTemplateElement>().ToList();
        var portal = templates.Where(t => t.GetAttribute("x-teleport") == "body")
            .Select(t => t.Content.QuerySelector("[data-slot='menubar-portal']")).Single(e => e is not null)!;
        Assert.Equal("my\"bar", portal.GetAttribute("data-menubar-portal"));
        Assert.Equal("menuTrapActive", portal.GetAttribute("x-trap.noreturn.noautofocus"));

        var contentTemplate = templates.Single(t => t.Content.QuerySelector("[data-slot='menubar-content']") is not null);
        Assert.Equal("[data-menubar-portal=\"my\\\"bar\"]", contentTemplate.GetAttribute("x-teleport"));
    }
}
