using Bunit;

namespace RizzyUI.Tests.Components.Chat;

public class TraceLineTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public TraceLineTests(WebAppFixture fixture) : base(fixture)
    {
    }

    [Fact]
    public void PendingStep_FadesItsIconAndKeepsItsTextReadable()
    {
        // shadcn fades the whole line (opacity-60), which puts the title below 4.5:1; RizzyUI fades only the icon.
        var cut = Render<TraceLine>(p => p.Add(x => x.Status, TraceStatus.Pending).AddChildContent("Open a pull request"));

        var classes = cut.Find("[data-slot=trace-line]").ClassList;
        Assert.DoesNotContain("data-[status=pending]:opacity-60", classes);
        Assert.Contains("data-[status=pending]:**:data-[slot=trace-icon]:opacity-60", classes);
    }
}
