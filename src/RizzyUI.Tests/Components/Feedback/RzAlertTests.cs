using Blazicons;
using Bunit;

namespace RizzyUI.Tests.Components.Feedback;

public class RzAlertTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzAlertTests(WebAppFixture fixture) : base(fixture)
    {
    }

    [Fact]
    public void DefaultRender_ShowsCorrectStructureWithAlpine()
    {
        // Arrange
        var id = "alert-test";

        // Act
        var cut = Render<RzAlert>(parameters => parameters
            .Add(p => p.Id, id)
            .AddChildContent("Alert Content")
        );

        // Assert
        var root = cut.Find("[data-slot='alert']");
        var alpineDiv = root; // the alert root is the Alpine component
        Assert.NotNull(alpineDiv);
        Assert.Equal("rzAlert", alpineDiv.GetAttribute("x-data"));
        Assert.Equal(id, alpineDiv.GetAttribute("data-alpine-root"));
        Assert.Null(alpineDiv.GetAttribute("x-show"));
        Assert.Equal("open", alpineDiv.GetAttribute("data-state"));
        Assert.Equal("dataState", alpineDiv.GetAttribute("x-bind:data-state"));
        Assert.Equal("dismissed", alpineDiv.GetAttribute("x-bind:hidden"));
        Assert.Contains("Alert Content", alpineDiv.InnerHtml);
    }

    [Fact]
    public void DefaultRender_UsesAssertiveAlertSemantics()
    {
        // Act
        var cut = Render<RzAlert>(parameters => parameters
            .AddChildContent("Urgent alert")
        );

        // Assert
        var root = cut.Find("[data-slot='alert']");
        var liveRegion = root;
        Assert.NotNull(liveRegion);
        Assert.Equal("alert", root.GetAttribute("role"));
        Assert.Equal("assertive", root.GetAttribute("aria-live"));
        Assert.Equal("true", liveRegion.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void StatusMode_UsesPoliteStatusSemantics()
    {
        // Act
        var cut = Render<RzAlert>(parameters => parameters
            .Add(p => p.LiveRegionMode, RzAlertLiveRegionMode.Status)
            .AddChildContent("Saved")
        );

        // Assert
        var root = cut.Find("[data-slot='alert']");
        var liveRegion = root;
        Assert.NotNull(liveRegion);
        Assert.Equal("status", root.GetAttribute("role"));
        Assert.Equal("polite", root.GetAttribute("aria-live"));
        Assert.Equal("true", liveRegion.GetAttribute("aria-atomic"));
    }

    [Theory]
    [InlineData(ThemeVariant.Information, "border-info")]
    [InlineData(ThemeVariant.Destructive, "text-destructive")]
    [InlineData(ThemeVariant.Success, "border-success")]
    public void VariantParameter_AppliesCorrectClasses(ThemeVariant variant, string expectedClass)
    {
        // Act
        var cut = Render<RzAlert>(parameters => parameters
            .Add(p => p.Variant, variant)
        );

        // Assert
        var root = cut.Find("[data-slot='alert']");
        Assert.Contains(expectedClass, root.ClassList);
    }

    [Fact]
    public void Dismissable_RendersAccessibleCloseButton()
    {
        // Act
        var cut = Render<RzAlert>(parameters => parameters
            .Add(p => p.Dismissable, true)
        );

        // Assert
        var button = cut.Find("button[data-slot='alert-close-button']");
        Assert.Equal("button", button.GetAttribute("type"));
        Assert.Equal("dismiss", button.GetAttribute("x-on:click"));
        Assert.Equal("Close alert", button.GetAttribute("aria-label"));
    }

    [Fact]
    public void Dismissable_DoesNotAddFocusStealingAttributes()
    {
        // Act
        var cut = Render<RzAlert>(parameters => parameters
            .Add(p => p.Dismissable, true)
        );

        // Assert
        var root = cut.Find("[data-slot='alert']");
        var alpineDiv = root; // the alert root is the Alpine component
        Assert.NotNull(alpineDiv);
        var button = cut.Find("button[data-slot='alert-close-button']");
        Assert.Null(root.GetAttribute("autofocus"));
        Assert.Null(alpineDiv.GetAttribute("autofocus"));
        Assert.Null(button.GetAttribute("autofocus"));
        Assert.Null(root.GetAttribute("tabindex"));
        Assert.Null(alpineDiv.GetAttribute("tabindex"));
    }

    [Fact]
    public void Icon_IsHiddenFromAssistiveTechnologies()
    {
        // Act
        var cut = Render<RzAlert>(parameters => parameters
            .Add(p => p.Icon, MdiIcon.Home)
        );

        // Assert
        var icon = cut.Find("[data-slot='alert'] > svg");
        Assert.Equal("true", icon.GetAttribute("aria-hidden"));
    }

    [Fact]
    public void PulsingIcon_IsHiddenFromAssistiveTechnologies()
    {
        var cut = Render<RzAlert>(parameters => parameters
            .Add(p => p.Icon, MdiIcon.Home)
            .Add(p => p.Pulse, true)
        );

        var iconContainer = cut.Find("[data-slot='alert-icon-container']");
        Assert.Equal("true", iconContainer.GetAttribute("aria-hidden"));
    }

    [Fact]
    public void Pulse_RendersPulseElement()
    {
        // Act
        var cut = Render<RzAlert>(parameters => parameters
            .Add(p => p.Icon, MdiIcon.Home)
            .Add(p => p.Pulse, true)
        );

        // Assert
        Assert.NotNull(cut.Find("[data-slot='alert-icon-pulse']"));
        // The container spans the alert's two rows; without self-start it stretches to the alert's height and the
        // pulse, which fills it, becomes a tall oval.
        Assert.Contains("self-start", cut.Find("[data-slot='alert-icon-container']").ClassList);
    }

    [Theory]
    [InlineData(ThemeVariant.Information, "info")]
    [InlineData(ThemeVariant.Success, "success")]
    [InlineData(ThemeVariant.Warning, "warning")]
    public void TintedStatusAlerts_UseTheForegroundColorForContent(ThemeVariant variant, string status)
    {
        // Summit SF-065: text-{status}-foreground is for solid fills; on a 10% tint it was near-white on
        // near-white for any content other than AlertTitle and AlertDescription.
        var cut = Render<RzAlert>(p => p.Add(x => x.Variant, variant).AddChildContent("<p>Plain content</p>"));

        var root = cut.Find("[data-slot='alert']");
        Assert.Contains("text-card-foreground", root.ClassList);
        Assert.DoesNotContain($"text-{status}-foreground", root.ClassList);
        Assert.Contains($"bg-{status}/10", root.ClassList);
    }

    [Fact]
    public void AlertAction_RendersInTheAlertAndMakesRoomForItself()
    {
        var cut = Render<RzAlert>(p => p
            .AddChildContent<AlertTitle>(t => t.AddChildContent("Draft saved"))
            .AddChildContent<AlertAction>(a => a.AddChildContent("<button type=\"button\">Undo</button>")));

        var alert = cut.Find("[data-slot='alert']");
        Assert.Contains("has-data-[slot=alert-action]:pr-18", alert.ClassName);
        var action = alert.QuerySelector(":scope > div[data-slot='alert-action']");
        Assert.NotNull(action);
        Assert.Contains("absolute", action!.ClassName);
        Assert.NotNull(action.QuerySelector("button"));
    }

    [Fact]
    public void ApplicationVisibility_XShowAndXTransitionAreAccepted()
    {
        // An application shows a flash alert with its own x-show; the alert's dismissal does not use x-show.
        var cut = Render<RzAlert>(parameters => parameters
            .AddUnmatched("x-show", "visible")
            .AddUnmatched("x-transition", "")
            .AddChildContent("Saved"));

        var root = cut.Find("[data-slot='alert']");
        Assert.Equal("visible", root.GetAttribute("x-show"));
        Assert.True(root.HasAttribute("x-transition"));
        Assert.Equal("rzAlert", root.GetAttribute("x-data"));
    }
}
