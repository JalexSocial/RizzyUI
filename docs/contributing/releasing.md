# Releasing RizzyUI

The `RizzyUI` and `RizzyUI.Templates` NuGet packages and the `@jalexsocial/rizzyui` npm package are
released together with one version number by `.github/workflows/release.yml`, from a `vX.Y.Z` tag. Pull requests and
pushes to `main` never publish (they run `ci.yml`; the documentation site is deployed by `docs.yml`).

RizzyUI's version is independent of Rizzy's. The `RizzyUI` package declares which Rizzy version it
needs.

## RizzyUI.Tasks

`RizzyUI` depends on the `RizzyUI.Tasks` NuGet package (the MSBuild task behind Alpine
code-behind discovery). Its version is set in one place, `RizzyUITasksVersion` in
`src/Directory.Build.props`; `RizzyUI.Tasks.csproj` packs that version and `RizzyUI` and the docs
app reference it.

- Bump `RizzyUITasksVersion` whenever `src/RizzyUI.Tasks` changes. Never change what an already
  published version contains.
- Every release run packs `RizzyUI.Tasks` first, restores with that package as an extra source,
  and pushes it to nuget.org **before** `RizzyUI` only when nuget.org does not have that version.
  An unchanged version is skipped; `RizzyUI` itself is never pushed with `--skip-duplicate`.
- CI and the docs workflow pack it the same way, so a broken Tasks package fails CI and an
  unreleased Tasks version still builds. Locally, after bumping the version:
  ```bash
  bash eng/pack-tasks.sh ./artifacts/nupkgs
  ```
  ```bash
  dotnet restore src/RizzyUI.sln -p:RestoreAdditionalProjectSources="$PWD/artifacts/nupkgs"
  ```

## Checklist

1. **Changelog.** Rename `## [Unreleased]` in `CHANGELOG.md` to `## [X.Y.Z] - YYYY-MM-DD` and add a new
   empty `## [Unreleased]` above it. Every breaking change needs a migration note.
2. **Migration guide.** For a release that changes the Rizzy or htmx major version, check that
   `docs/migration/` covers every breaking change.
3. **Version.** Set `<Version>X.Y.Z</Version>` in `src/RizzyUI/RizzyUI.csproj`. The workflow refuses
   to publish when the tag and the project version differ. (The npm version is set from the tag.)
4. **Client assets.** `packages/rizzyui/dist` and `src/RizzyUI/wwwroot` must match a fresh
   `npm run build`; CI checks this.
5. **Merge** the release PR and wait for CI.
6. **Tag** the merge commit and push the tag, then approve the run in the `release` environment:
   ```bash
   git tag -a vX.Y.Z -m "RizzyUI X.Y.Z" && git push origin vX.Y.Z
   ```
   Versions with a pre-release suffix are published to npm under the `next` dist-tag and marked as
   pre-releases on GitHub.
7. **Check** the GitHub release, `dotnet add package RizzyUI --version X.Y.Z` in a fresh app,
   `npm view @jalexsocial/rizzyui dist-tags`, and the template:
   ```bash
   dotnet new install RizzyUI.Templates::X.Y.Z && dotnet new rizzyui -o TemplateCheck && cd TemplateCheck && dotnet run
   ```
8. **Bump** `<Version>` to the next development version (for example `X.Y.(Z+1)-dev`) so CI builds
   never carry a published version number, and set `PackageValidationBaselineVersion` in
   `src/RizzyUI/RizzyUI.csproj` to the version just released. Suppressions written against the old
   baseline now fail the pack as unnecessary, so regenerate `CompatibilitySuppressions.xml` in the
   same PR (see [api-compatibility.md](api-compatibility.md)).

## Stable release (1.0.0) criteria

1.0.0 is cut only when all of these hold. Record the evidence in the release PR. The current status
is in `docs/audits/2026-11-15-rizzyui-initial-audit/08-roadmap-execution.md` (release readiness).

1. **No open P0 or P1 defects.** Every P0/P1 finding in the audit and every P0/P1 issue on GitHub is
   fixed, or closed with evidence that it does not apply.
2. **Real-component accessibility coverage.** CI's integration suite runs the accessibility specs
   on real components (`src/RizzyUI.Docs/tests/integration/*.a11y*.ts`) under the standard and CSP
   runtimes, `npm run check-accessibility-inventory` passes, and the manual NVDA + Chrome and
   VoiceOver + Safari runs in `docs/accessibility/manual-testing.md` are recorded with no open
   blocking issue.
3. **Public API baseline.** `dotnet pack` package validation and `PublicContractTests` pass against
   the previous release ([api-compatibility.md](api-compatibility.md)).
4. **Two previews without breaking changes.** The last two published previews (or release
   candidates) before 1.0.0 have no entry under "Breaking" in `CHANGELOG.md`, no new
   `CompatibilitySuppressions.xml` entries, and no removed lines in `public-contract.txt`.

Also check before tagging 1.0.0: the `release` environment requires a reviewer; the template test
passes for net10.0 and net11.0; the npm package is published under `latest` (a version without a
pre-release suffix is, automatically) and the README and rizzy.docs no longer tell users to pass
`--prerelease` or `@next`.

## Recovering a partial release

The workflow publishes NuGet first (`RizzyUI.Tasks` when its version is new, then `RizzyUI`, then
`RizzyUI.Templates`), then npm, then the GitHub release. The template pins the npm version, so it
does not work until npm is published.

- **Failed before NuGet:** fix the cause and re-run. Nothing was published.
- **`RizzyUI.Tasks` published, `RizzyUI` failed:** fix the cause and re-run the tag. The run finds
  that Tasks version on nuget.org and skips it.
- **NuGet published, npm or the GitHub release failed:** run the workflow manually from `main` with
  the version and **npm only** ticked:
  ```bash
  gh workflow run release.yml --ref main -f version=X.Y.Z -f npm_only=true
  ```

## One-time setup (maintainers)

These steps need repository and registry owner rights; the workflow does not work until they are
done.

- **`release` environment** (Settings → Environments) with required reviewers, so a pushed tag
  waits for approval.
- **NuGet trusted publishing:** on nuget.org (your profile → **Trusted Publishing**), add a policy
  owned by the account that owns `RizzyUI` and `RizzyUI.Tasks`: repository owner `JalexSocial`,
  repository `RizzyUI`, workflow `release.yml`, environment `release`. A policy applies to every
  package its owner owns; its **scopes** decide whether it may push new versions only or new
  package IDs too. Allow **new packages** with a package glob that matches `RizzyUI.Templates`
  (for example `RizzyUI*`): that package does not exist on nuget.org until its first release, and
  the first push creates it under the `NUGET_USER` account. Add a **variable** `NUGET_USER` (the
  nuget.org profile name, not an email) to the `release` environment. Then delete the old
  `NUGET_API_KEY` secret and revoke that key. A policy for a repository nuget.org has not seen yet
  can start as temporarily active for 7 days and becomes permanent after its first successful
  publish; restart the window from the policy page if it lapses.
- **npm trusted publishing:** on npmjs.com, `@jalexsocial/rizzyui` → Settings → Trusted Publisher →
  GitHub Actions: `JalexSocial` / `RizzyUI` / `release.yml` / `release`. Then delete the old
  `NPM_TOKEN` secret.
- **Pages:** the `github-pages` environment keeps deploying the docs site from `docs.yml`.
