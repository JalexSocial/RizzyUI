using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Antiforgery;
using Rizzy;
using Rizzy.Htmx;
using RizzyUI.Docs.Components.IntegrationTests;
using RizzyUI.Services.RzToast;

namespace RizzyUI.Docs;

/// <summary>
/// Fragment endpoints for the integration harness (/_tests/harness). Mapped only when
/// <see cref="ConfigurationKey"/> is true; the published docs site never has them.
/// </summary>
public static class IntegrationTestEndpoints
{
    public const string ConfigurationKey = "Docs:EnableTestPages";
    public const string PathPrefix = "/_tests";

    private static int _round;

    public static void Map(WebApplication app)
    {
        var group = app.MapGroup(PathPrefix);

        group.MapGet("/toast-region", (IRizzyService rizzy) =>
            rizzy.PartialView<ToastRegion>(new { Round = Interlocked.Increment(ref _round) }));

        group.MapPost("/toast", (IRzToastService toasts) =>
        {
            toasts.Success("Sent from the server.", "Server toast");
            return Results.Content(string.Empty, "text/html");
        });

        group.MapGet("/overlay-region", (IRizzyService rizzy) =>
            rizzy.PartialView<OverlayRegion>(new { Round = Interlocked.Increment(ref _round) }));

        group.MapGet("/fragment", (IRizzyService rizzy, string? source) =>
            rizzy.PartialView<HarnessFragment>(new { Source = source ?? "unknown" }));

        group.MapGet("/oob", (IRizzyService rizzy) => rizzy.PartialView<OobFragment>());

        // DataTable harness (/_tests/datatable): insert or replace the people table, or remove it.
        group.MapGet("/datatable/people", (IRizzyService rizzy) =>
            rizzy.PartialView<PeopleTable>(new { Round = Interlocked.Increment(ref _round) }));

        group.MapGet("/datatable/empty", () => Results.Content(string.Empty, "text/html"));

        // A row action from a DataTable row template (Summit SF-048).
        group.MapGet("/datatable/row-action", (string? id) =>
            Results.Content(System.Net.WebUtility.HtmlEncode($"opened {id}"), "text/html"));

        // RzCommand remote items (Summit SF-040), filtered by ?q= when the command filters on the server.
        group.MapGet("/command/items", (string? q) => Results.Json(
            new[] { "Alpha", "Bravo", "Charlie", "Delta" }
                .Where(name => string.IsNullOrEmpty(q) || name.Contains(q, StringComparison.OrdinalIgnoreCase))
                .Select(name => new { value = name.ToLowerInvariant(), name })));

        // Composition harness (/_tests/composition), CAC-005: a query containing "slow" answers late, so a
        // test can make an older search finish after a newer one.
        group.MapGet("/composition/command-items", async (string? q) =>
        {
            if (q?.Contains("slow", StringComparison.OrdinalIgnoreCase) == true) await Task.Delay(1500);
            if (q?.Contains("fail", StringComparison.OrdinalIgnoreCase) == true) return Results.StatusCode(500);
            return Results.Json(new[] { new { value = $"result-{q}", name = $"Result for {q}" } });
        });

        // CAC-006: echoes the posted form fields, so a test can check what native submission sends.
        group.MapPost("/composition/echo", async (HttpContext context) =>
        {
            var form = await context.Request.ReadFormAsync();
            return Results.Json(form.ToDictionary(field => field.Key, field => field.Value.ToArray()));
        }).DisableAntiforgery();

        // Code-behind harness (/_tests/codebehind): code-behind components in an htmx swap.
        group.MapGet("/codebehind/fragment", (IRizzyService rizzy) =>
            rizzy.PartialView<CodeBehindFragment>(new { Round = Interlocked.Increment(ref _round) }));

        group.MapPost("/form", async (HttpContext context, IRizzyService rizzy, IAntiforgery antiforgery) =>
        {
            // The form posts Model.Name / Model.Email (EditForm field names). Read them directly and
            // validate the token explicitly (minimal APIs only do it for [FromForm] parameters).
            await antiforgery.ValidateRequestAsync(context);
            var form = await context.Request.ReadFormAsync();
            var model = new HarnessModel { Name = form["Model.Name"], Email = form["Model.Email"] };

            var results = new List<ValidationResult>();
            if (!Validator.TryValidateObject(model, new ValidationContext(model), results, validateAllProperties: true))
            {
                // 422 with the form and its errors; htmx 4 swaps it into the target.
                context.Response.Htmx().ValidationFailed();
                return rizzy.PartialView<HarnessForm>(new { Validate = true });
            }

            return rizzy.PartialView<HarnessForm>(new { Saved = true });
        });
    }
}
