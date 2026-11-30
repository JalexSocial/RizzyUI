using Bunit;

namespace RizzyUI.Tests.Components;

/// <summary>
/// A trigger renders its own &lt;button type="button"&gt;. With AsChild, a button child without a type
/// used to keep the native default (submit), so a popover or dialog trigger inside a form submitted
/// the form instead of opening (found with the nested CalendarProvider fixture, 2026-11-30).
/// </summary>
public class AsChildTriggerTypeTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public AsChildTriggerTypeTests(WebAppFixture fixture) : base(fixture)
    {
    }

    private IRenderedComponent<RzPopover> Popover(Action<ComponentParameterCollectionBuilder<PopoverTrigger>> trigger) =>
        Render<RzPopover>(p => p
            .AddChildContent<PopoverTrigger>(t => trigger(t.Add(x => x.AsChild, true)))
            .AddChildContent<PopoverContent>(c => c.AddChildContent("Content")));

    [Fact]
    public void An_RzButton_child_of_a_trigger_is_type_button()
    {
        var cut = Popover(t => t.AddChildContent<RzButton>(b => b.AddChildContent("Pick a date")));
        Assert.Equal("button", cut.Find("[data-slot=popover-trigger]").GetAttribute("type"));
    }

    [Fact]
    public void A_markup_button_child_of_a_trigger_is_type_button()
    {
        var cut = Popover(t => t.AddChildContent("<button>Pick a date</button>"));
        Assert.Equal("button", cut.Find("[data-slot=popover-trigger]").GetAttribute("type"));
    }

    [Fact]
    public void An_explicit_child_type_wins()
    {
        var cut = Popover(t => t.AddChildContent("<button type=\"submit\">Send</button>"));
        Assert.Equal("submit", cut.Find("[data-slot=popover-trigger]").GetAttribute("type"));
    }

    [Fact]
    public void A_link_child_gets_no_type()
    {
        var cut = Popover(t => t.AddChildContent("<a href=\"#x\">More</a>"));
        Assert.Null(cut.Find("[data-slot=popover-trigger]").GetAttribute("type"));
    }

    [Fact]
    public void A_close_action_keeps_the_native_default_so_it_can_submit_a_form()
    {
        var cut = Render<RzDialog>(p => p
            .AddChildContent<DialogClose>(c => c.Add(x => x.AsChild, true).AddChildContent<RzButton>(b => b.AddChildContent("Save"))));
        Assert.Null(cut.FindAll("button").Single(b => b.TextContent.Contains("Save")).GetAttribute("type"));
    }
}
