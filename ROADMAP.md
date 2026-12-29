# v3 Roadmap

**Status:** in progress, started December 2026. Milestone 1 is under way.

v3 makes the plugin correct first and complete second. It fixes what v2 gets wrong, covers logical CSS that nothing else covers, and moves the project to the tooling, conventions and release pipeline of `stylelint-plugin-defensive-css` v3. This is a smaller project: 3 rules instead of 31, and most of the groundwork can be ported.

- [Where v2 stands](#where-v2-stands)
- [Decisions](#decisions)
- [Milestones](#milestones)
- [Audit findings](#audit-findings)
- [What comes from defensive-css](#what-comes-from-defensive-css)

## Where v2 stands

Version 2.1.1, measured with `npm run baseline`. The full record is in [baselines/2.1.1/summary.md](baselines/2.1.1/summary.md). "Stylelint" is its own `*-layout-mappings` rules in 18.3.0, on the same CSS.

| Measure | 2.1.1 | Stylelint | Goal for 3.0.0 |
| --- | --- | --- | --- |
| Logical features covered, where Chrome, Firefox and Safari all support them | 72 of 114 | 86 of 114 | 114 |
| Every logical feature in the specifications | 74 of 148 | 88 of 148 | Those a browser supports |
| Correctness cases, without the ones about our options | 27 of 43 | 42 of 43 | 43 |
| Correctness cases about our options | 2 of 4 | | 4 |
| Problems that point at the exact text | 0 of 22 | 21 of 21 | All |
| Stylelint releases where the package reports and fixes, of the 10 tested | 5 | | All it claims |
| Tests that check a fix | 0 of 217 | | Every fix |
| Rules with their own doc page | 0 of 3 | | All |
| Time for all rules on the real-world files | 21 ms | 22 ms | No slower than Stylelint |
| Shipped JavaScript | 31.2 KB | | Recorded, not a target |

About 103,000 downloads a week, December 22–28, 2026: 87% on 2.x and 11% on 1.x.

### What this means

**Stylelint has caught up.** Since 17.10 it has a rule for properties, units and keywords, and every feature v2 covers, Stylelint covers too. It also handles 14 that v2 misses: property names in `transition` and `will-change`, and shorthands such as `margin: 1px 2px 3px 4px`. It is right in every correctness case where v2 is.

**Nobody covers the newer features.** 28 features work in all three browsers and are reported by neither: scroll snap, scroll-driven animations, anchor positioning, and container queries. That's where this plugin can lead.

**v2's fixes can break a stylesheet.** `--fix` changes `url(hero-10vw.png)` to `url(hero-10vi.png)`, which breaks the image, and rewrites text in `content`. This is the most serious finding, and it's in the version people use today.

## Decisions

Decided on December 29, 2026:

| Topic | Decision |
| --- | --- |
| Overlap with Stylelint | The plugin covers all of logical CSS, including what Stylelint's own rules cover. People rely on it with those rules available, so it has to be complete on its own. This differs from defensive-css, which never duplicates a built-in. |
| v2 | Frozen at 2.1.1. Every fix ships in v3, including the one for `url()` and `content` (finding 1). |

Still open:

| Question | How to decide |
| --- | --- |
| Are shorthands such as `margin: 1px 2px` reported by default? | With real numbers in Milestone 4. Stylelint reports them, and completeness speaks for it, but it may be a lot of new reports for one upgrade. |

Settled by the audit or by defensive-css:

| Topic | Decision |
| --- | --- |
| Stylelint support | 16.7 and newer, and Node 22.12 or newer. Fixes do nothing before 16.7: tested, 16.6.1 leaves the file as it was and 16.7.0 fixes it. |
| Module format | ESM only. |
| Stylelint first | Severity, messages, `disableFix` and option validation are left to Stylelint. The writing direction comes from its `languageOptions.directionality` setting, added in 17.8, and stays horizontal and left to right without it. |
| Features without browser support | Not reported. A fix to a value no browser reads loses the declaration. v2 does this for `offset-anchor` and `offset-position`. |
| Presets | Only our own rules, never Stylelint's. |
| Breaking changes | Welcome when they make the plugin more correct. Each gets an entry in `migrations/v3.json`. |
| Branching | Work happens on `release/v3.0.0`. `main` stays on v2 until 3.0.0. |
| Shared code | Copied from defensive-css, not moved into a shared package, so either plugin can release on its own. |

## Milestones

In order. Each builds on the one before, except 5 and 6, which can overlap.

### 1. Tooling and CI

**Outcome:** every pull request proves the plugin builds, lints and passes on every supported Stylelint version, and GitHub won't merge one that doesn't.

- [x] Create `release/v3.0.0`, and open its draft pull request to `main`.
- [x] Record the 2.1.1 baseline.
- [ ] Port the ESLint, Prettier, TypeScript and Knip setup, the conventions in `docs/conventions/`, and `AGENTS.md`.
- [ ] Port the pull request checks: lint, format, types, unused code, build, package shape, pull request titles, and a matrix of Stylelint 16.7, 16, 17 and 18. Today only the tests run, so a pull request that breaks the build passes.
- [ ] Harden the workflows: pin every action to a commit, give every job a time limit, cancel outdated runs, and check new dependencies for known vulnerabilities.
- [x] Close the 5 open Dependabot pull requests.
- [ ] Update dependencies.
- [ ] Group future Dependabot updates, include GitHub Actions, and target `release/v3.0.0`. This needs a small pull request to `main`, because GitHub reads `dependabot.yml` from the default branch.
- [ ] Add `SECURITY.md` and `CONTRIBUTING.md`.
- [ ] Apply the [repository settings](#repository-settings).
- [ ] Ship ESM only, with types for every export, `engines`, and `stylelint: ^16.7.0 || ^17.0.0 || ^18.0.0`.

#### Repository settings

Checked on December 29, 2026. No setting has changed yet. "New" marks what defensive-css doesn't have either, and should get too.

**Apply now**

| Setting | Today | Change to |
| --- | --- | --- |
| Branch protection | An older rule on `main` only. Nothing protects `release/**`. | The `Main` ruleset from defensive-css, for `main` and `release/**`: no deletion or force pushes, and changes only by squashed pull request, with a code owner's approval and every thread resolved. Administrators can bypass it, because a sole maintainer can't approve their own pull request. Then delete the older rule. |
| Release tags (new) | Unprotected | A ruleset that stops any tag being moved or deleted. |
| Squash message | Title and commits | Pull request title only, because titles become changelog entries. |
| Dependabot alerts (new) | Off | On |
| Secret push protection (new) | Off. Scanning is on. | On, so a push that contains a token is refused. |
| Private vulnerability reporting (new) | Off | On, with `SECURITY.md` pointing to it. |

**Apply once the ported checks have run**

| Setting | Today | Change to |
| --- | --- | --- |
| Required checks | None | Every pull request check, by the name it ran under. |
| Actions pinned to a commit (new) | Not required | Required, after the workflows on both `main` and `release/v3.0.0` are pinned. |

**Wait for 3.0.0**

| Setting | Why |
| --- | --- |
| Dependabot security updates | They always target `main`, where v2 is frozen. Until then, alerts show what to update on the release branch. |

Already right: Actions get a read-only token and can't approve pull requests, CodeQL runs weekly, merged branches are deleted, and `CODEOWNERS` is in place.

### 2. Release pipeline

**Outcome:** a merge to `release/v3.0.0` stages a release candidate for `next`, and an official release is one button. Nothing goes live without a 2FA approval on npm.

- [ ] Port `release.yaml`, `.release-it.json` and `.github/scripts/`. Only the package name changes.
- [ ] Open a small pull request to `main` with the workflow, because GitHub reads manual workflows from the default branch.
- [ ] **Owner:** follow the [setup steps](#setup-steps-for-the-repository-owner).
- [ ] Publish a first candidate, and rehearse an official release with a dry run.

#### Setup steps for the repository owner

These match how defensive-css is set up today, checked on December 29, 2026.

**Part A: GitHub, before the workflow lands**

1. **Release App.** Reuse the one from defensive-css. In GitHub's **Settings → Developer settings → GitHub Apps**, edit it, open **Install App**, and add this repository to the selected ones. Keep defensive-css selected.
2. **Variable and secret.** In this repository's Actions settings, add the variable `RELEASE_APP_CLIENT_ID`, with the same value as in defensive-css, and the secret `RELEASE_APP_PRIVATE_KEY`, with the whole `.pem` file. If the file is gone, generate another key on the App's page, and keep the old one, which defensive-css uses.
3. **Environment.** In **Settings → Environments**, create `npm`, and limit its deployment branches to `release/*`.
4. **Rulesets.** In **Settings → Rules → Rulesets**, open `Main`, and add the App to the bypass list as **Always**. Without it, the release can't merge into `main`.
5. **Immutable releases.** In **Settings → General → Releases**, turn on release immutability, so a published release and its tag can't change.

**Part B: npm, on the day of the first candidate**

The connection expires if nothing is published within 2 days.

1. In the package's **Settings → Trusted publishing** on npmjs.com, choose **GitHub Actions**, and enter these exactly. npm doesn't check them until it publishes.
   - Organization or user: `yuschick`
   - Repository: `stylelint-plugin-logical-css`
   - Workflow filename: `release.yaml`
   - Environment name: `npm`
   - Leave **Allow `npm publish`** and **Allow `npm dist-tag`** unchecked, so every version needs an approval
2. Merge the pull request that adds the workflow to `release/v3.0.0`, which stages the first candidate.
3. Approve it with 2FA under **Staged Packages**. `next` should then be `3.0.0-rc.<number>`, and `latest` still 2.1.1.
4. In **Actions → Release → Run workflow**, choose `release/v3.0.0`, tick **dry run**, and run it.

**Part C: after both pass**

1. In the package's **Settings → Publishing access**, require 2FA and disallow tokens.
2. Delete the `NPM_TOKEN` and `GH_TOKEN` secrets, and revoke the tokens once nothing else uses them.

### 3. Correct rules

**Outcome:** the three rules pass every correctness case and match Stylelint's rules on every shared one.

- [ ] Port `createRule()`, the value parser on `@csstools/css-tokenizer`, and the test helpers, which check every fix, run it twice and check the range of each problem.
- [ ] Rebuild each rule on them, one pull request per rule. This closes findings 1 to 12.
- [ ] Read the writing direction from `languageOptions.directionality`.
- [ ] Generate the property, keyword and unit tables from one source, instead of the four lists that repeat them today.

### 4. Complete coverage

**Outcome:** every logical feature that works in Chrome, Firefox and Safari is reported and fixed.

- [ ] Property names in `transition`, `transition-property` and `will-change`. v1 checked `transition`, and v2 dropped it.
- [ ] Shorthands with values in a physical order, reported by default or not, once the numbers are in.
- [ ] Scroll snap and scroll-driven animations: `scroll-snap-type: x`, `scroll-timeline-axis`, `scroll(x)` and `view(y)`.
- [ ] Anchor positioning: `position-area`, `position-try-fallbacks`, `position-try-order`, `anchor()` and `anchor-size()`.
- [ ] Container queries, `@container (width > 20rem)`, and units in the conditions of at-rules. Decide whether this is a new rule.
- [ ] Decide what to do with features only some browsers support: `corner-top-left-shape` and scroll-state queries. Off by default is the starting point.
- [ ] Keep a list of proposals to follow, such as `background-position-inline`, `border-top-clip` and `overflow-clip-margin-left`. They are in the coverage cases already, so a later version only needs to update their support.
- [ ] Check each addition against Stylelint's plans, and offer upstream what fits there.

### 5. Documentation and brand

**Outcome:** every rule has a complete page, and every example is proven by a test.

- [ ] Reduce the README from 881 lines to the pitch, install, quickstart, preset and a generated rule table.
- [ ] Give each rule a page beside its source, from the defensive-css template, with its mapping table generated from the rule's data.
- [ ] Write the guides: getting started, writing modes and directionality, using the plugin with Stylelint's own rules, and moving from v1 or v2. The third answers #142.
- [ ] Add the new banner, icon and social previews to `assets/`, in light and dark. The current exports are JPG only, and the icon is a sheet of sizes, so export the icon as SVG and the rest as AVIF and WebP from Figma.
- [ ] Update the package description, keywords and repository details.

### 6. AI agents and migration

**Outcome:** agents write logical CSS from the start, and can move a project to v3.

- [ ] Ship `rules.json` and a skill for writing logical CSS, both generated from the docs.
- [ ] Keep `migrations/v3.json` from the first breaking change on, and generate the migration guide from it.
- [ ] Port the `migrate` command and the migration skill. Cover v1 configs too, because 11% of downloads are still on 1.x.

### 7. Release

- [ ] Use release candidates in real projects, and ask for feedback in #142.
- [ ] Record the 3.0.0 baseline beside 2.1.1, on one machine, for the release notes.
- [ ] Release 3.0.0 after at least 2 weeks of candidates with no breaking issues.
- [ ] Point Dependabot back at `main`, and turn on its security updates.
- [ ] Write a launch post from the comparison.

## Audit findings

Each was reproduced with the published 2.1.1.

### Rules

| # | Finding | Example |
| --- | --- | --- |
| 1 | **Fixes change file names and text.** Units are found by a regular expression over the whole value, including `url()` and strings. | `url(hero-10vw.png)` → `url(hero-10vi.png)` |
| 2 | **Fixes write values that aren't valid.** The rule's own preset ignores `caption-side`, `offset-anchor` and `offset-position` for this reason, but turning on the rule alone doesn't. Reported in #30 and #133. | `caption-side: top` → `block-start` |
| 3 | Prefixed properties are given logical names that don't exist. | `-webkit-border-top-left-radius` → `-webkit-border-start-start-radius` |
| 4 | An uppercase property is reported but never fixed. | `WIDTH: 1px` stays |
| 5 | Uppercase units, and keywords on uppercase properties, are missed. | `10VH`, `FLOAT: left` |
| 6 | Numbers with an exponent, and keywords in a `var()` fallback, are missed. | `1e2vw`, `var(--side, left)` |
| 7 | Margins of a printed page are reported. A page box is physical. | `@page { margin-left: 1cm }` |
| 8 | A Sass nested property is read as a position. Stylelint's rule does this too, so it's worth reporting upstream. | `margin: { left: 1px; }` |
| 9 | Every problem points at the whole declaration, not at the word that is wrong. | `width: 10vw` marks the same text twice |

### Options

| # | Finding | Change |
| --- | --- | --- |
| 10 | `fix: false` is documented and accepted, but does nothing: `--fix` still fixes. | Remove it. Stylelint's `disableFix` already works. |
| 11 | `ignore: "width"` is accepted and then does nothing, and `ignore: ["/^margin-/"]` is rejected. | Follow Stylelint's conventions for both. |
| 12 | `severity` is handled in every rule, though Stylelint applies it. | Remove the handling. |

### Tests

| # | Finding | Change |
| --- | --- | --- |
| 13 | **No test checks a fix.** The test helper only does so with `fix: true` in the test, and no test sets it. Turned on, 7 of the 217 fail. Three have no expected fix, three expect a stray semicolon, and the seventh is finding 4. | Port the defensive-css helper, which always checks. |
| 14 | The cases are built from the same tables the rules use, so a wrong mapping passes. That is how `caption-side: block-start` has a passing test. | Write expected values by hand, or check them against the specifications. |

### Package and repository

| # | Finding | Change |
| --- | --- | --- |
| 15 | The package claims Stylelint 14 and newer. Fixes do nothing before 16.7, and on 14.0.0 the messages are broken too. | Raise the floor to 16.7. |
| 16 | CI runs only the tests, on one Stylelint version. `main` requires no checks, and nothing protects release branches. Dependabot alerts and secret push protection are off. | Milestone 1 |
| 17 | Releases use two long-lived tokens, run no checks, put an input directly into a shell command, and publish to npm before merging to `main`. | Milestone 2 |
| 18 | Every rule's `meta.url` opens the repository, not the rule. | Point each at its page. |
| 19 | Unused code: `csstype`, `logicalAxis`, `logicalInlinePoints` and `logicalValues`. | Remove it, and run Knip in CI. |
| 20 | 31 known vulnerabilities in development dependencies, 5 of them critical. None reach people who install the plugin, which has no dependencies. | Update in Milestone 1. |

## What comes from defensive-css

| Ports with little change | Needs adapting | Not needed |
| --- | --- | --- |
| `release.yaml` and its scripts, pull request checks, ESLint, Prettier, TypeScript and Knip configs, conventions, `createRule()`, `testRule()`, `testStandardOptions()`, the conformance and docs tests, `rules.json`, the baseline scripts | The value parser, the `migrate` command, the skills, the docs template, `AGENTS.md` | The `css-context` and `css-selectors` modules and the nesting tests. These rules read one declaration or condition at a time, so selectors and nesting don't change the result. |

## References

- [CSS Logical Properties and Values](https://drafts.csswg.org/css-logical/)
- [`property-layout-mappings`](https://stylelint.io/user-guide/rules/property-layout-mappings/), [`unit-layout-mappings`](https://stylelint.io/user-guide/rules/unit-layout-mappings/) and [`value-keyword-layout-mappings`](https://stylelint.io/user-guide/rules/value-keyword-layout-mappings/)
- [stylelint-plugin-defensive-css v3 roadmap](https://github.com/yuschick/stylelint-plugin-defensive-css/blob/release/v3.0.0/ROADMAP.md)
