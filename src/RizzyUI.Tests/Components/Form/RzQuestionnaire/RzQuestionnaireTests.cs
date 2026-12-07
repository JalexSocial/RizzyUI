using Bunit;

namespace RizzyUI.Tests.Components.Form.RzQuestionnaire;

public class RzQuestionnaireTests : BunitAlbaContext, IClassFixture<WebAppFixture>
{
    public RzQuestionnaireTests(WebAppFixture fixture) : base(fixture)
    {
    }

    private IRenderedComponent<global::RizzyUI.RzQuestionnaire> RenderQuestionnaire(string? defaultItem = null, bool invalid = false) =>
        Render<global::RizzyUI.RzQuestionnaire>(p => p
            .Add(x => x.Id, "q")
            .Add(x => x.DefaultItem, defaultItem)
            .Add(x => x.Shortcuts, QuestionnaireShortcuts.Letters)
            .AddChildContent<QuestionnaireProgress>()
            .AddChildContent<QuestionnaireItem>(i => i
                .Add(x => x.Name, "role")
                .Add(x => x.Required, true)
                .Add(x => x.Invalid, invalid)
                .AddChildContent<QuestionnaireTitle>(t => t.AddChildContent("Role?"))
                .AddChildContent<QuestionnaireChoices>(c => c
                    .AddChildContent<QuestionnaireChoice>(o => o.Add(x => x.Value, "dev").AddChildContent("Developer"))
                    .AddChildContent<QuestionnaireChoice>(o => o.Add(x => x.Value, "design").AddChildContent("Designer")))
                .AddChildContent<QuestionnaireError>())
            .AddChildContent<QuestionnaireItem>(i => i
                .Add(x => x.Name, "stack")
                .Add(x => x.Multiple, true)
                .AddChildContent<QuestionnaireChoices>(c => c
                    .AddChildContent<QuestionnaireChoice>(o => o.Add(x => x.Value, "htmx").AddChildContent("htmx"))))
            .AddChildContent<QuestionnaireActions>(a => a
                .AddChildContent<QuestionnairePrevious>()
                .AddChildContent<QuestionnaireSkip>()
                .AddChildContent<QuestionnaireNext>()
                .AddChildContent<QuestionnaireSubmit>()));

    [Fact]
    public void Root_IsANativeFormWithAlpineHooks()
    {
        var cut = RenderQuestionnaire();
        var form = cut.Find("form[data-slot='questionnaire']");
        Assert.NotNull(form.GetAttribute("novalidate"));
        Assert.Equal("rzQuestionnaire", form.GetAttribute("x-data"));
        Assert.Equal("q", form.GetAttribute("data-alpine-root"));
        Assert.Equal("letters", form.GetAttribute("data-shortcuts"));
    }

    [Fact]
    public void Questions_AreFieldsetsWithLegends_AndOnlyTheActiveOneIsShown()
    {
        var cut = RenderQuestionnaire();
        var items = cut.FindAll("fieldset[data-slot='questionnaire-item']");
        Assert.Equal(2, items.Count);
        Assert.NotNull(cut.Find("fieldset[data-name='role'] > legend[data-slot='questionnaire-title']"));
        Assert.Null(items[0].GetAttribute("hidden"));
        Assert.NotNull(items[0].GetAttribute("data-required"));
        Assert.NotNull(items[1].GetAttribute("hidden"));
        Assert.NotNull(items[1].GetAttribute("inert"));
    }

    [Fact]
    public void DefaultItem_OpensOnThatQuestion()
    {
        var cut = RenderQuestionnaire(defaultItem: "stack");
        Assert.NotNull(cut.Find("fieldset[data-name='role']").GetAttribute("hidden"));
        Assert.Null(cut.Find("fieldset[data-name='stack']").GetAttribute("hidden"));
    }

    [Fact]
    public void Choices_AreRealInputsNamedAfterTheQuestion_WithShortcuts()
    {
        var cut = RenderQuestionnaire();
        var radios = cut.FindAll("fieldset[data-name='role'] input[data-questionnaire-answer]");
        Assert.All(radios, r => Assert.Equal("radio", r.GetAttribute("type")));
        Assert.All(radios, r => Assert.Equal("role", r.GetAttribute("name")));
        Assert.Equal("A", radios[0].GetAttribute("aria-keyshortcuts"));
        Assert.Equal("B", radios[1].GetAttribute("aria-keyshortcuts"));
        Assert.Equal("checkbox", cut.Find("fieldset[data-name='stack'] input[data-questionnaire-answer]").GetAttribute("type"));
    }

    [Fact]
    public void ServerInvalid_RendersTheErrorAndInvalidState()
    {
        var cut = RenderQuestionnaire(invalid: true);
        var item = cut.Find("fieldset[data-name='role']");
        Assert.Equal("true", item.GetAttribute("aria-invalid"));
        Assert.NotNull(item.GetAttribute("data-invalid-server"));
        var error = cut.Find("[data-questionnaire-error]");
        Assert.Equal("Choose an answer to continue.", error.TextContent.Trim());
    }

    [Fact]
    public void Progress_IsAProgressbarWithALocalizedFormat()
    {
        var cut = RenderQuestionnaire();
        var progress = cut.Find("[data-slot='questionnaire-progress']");
        Assert.Equal("progressbar", progress.GetAttribute("role"));
        Assert.Equal("polite", progress.GetAttribute("aria-live"));
        Assert.Equal("Question {current} of {total}", progress.GetAttribute("data-format"));
        Assert.False(string.IsNullOrEmpty(progress.GetAttribute("aria-label")));
    }

    [Fact]
    public void Actions_ShowNextOnTheFirstQuestionAndHideTheRest()
    {
        var cut = RenderQuestionnaire();
        Assert.Null(cut.Find("[data-questionnaire-action='next']").GetAttribute("hidden"));
        Assert.NotNull(cut.Find("[data-questionnaire-action='previous']").GetAttribute("hidden"));
        Assert.NotNull(cut.Find("[data-questionnaire-action='skip']").GetAttribute("hidden"));
        var submit = cut.Find("[data-questionnaire-action='submit']");
        Assert.Equal("submit", submit.GetAttribute("type"));
        Assert.NotNull(submit.GetAttribute("hidden"));
    }
}
