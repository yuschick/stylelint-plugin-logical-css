# Baselines

Measurements of released versions, kept so each release can be compared with the last using real data. They are records, not tests: nothing fails when a number changes. The method comes from `stylelint-plugin-defensive-css`, so the two plugins can be read the same way.

Each version's folder holds a readable `summary.md`, and one JSON file per part with the data behind it:

| Part                 | Measures                                                                                                                       |
| :------------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| `inventory.json`     | Rules, fixable and deprecated rules, presets, and rules with their own doc page                                                |
| `bundle.json`        | Tarball, install footprint, shipped JavaScript, dependencies, module conditions, types, and supported ranges                   |
| `compatibility.json` | Whether the published package reports and fixes on the lowest and latest release of every Stylelint major it claims to support |
| `tests.json`         | The version's own test suite on those same releases, and how much code it covers                                               |
| `coverage.json`      | Every physical feature in the CSS specifications that has a logical equivalent, and whether it is reported and fixed           |
| `correctness.json`   | CSS where a rule can go wrong: false alarms, missed problems, broken fixes, and problems that point at the wrong text          |
| `real-world.json`    | Problems each rule reports on published stylesheets, with every rule turned on                                                 |
| `performance.json`   | Each rule's median time over several runs on the same stylesheets                                                              |

Coverage, correctness, real-world and performance also run Stylelint's own `*-layout-mappings` rules, because a project can choose either.

## Recording a baseline

```bash
# A published version, installed from npm into a temporary folder
npm run baseline -- --version 2.1.1

# This checkout, written to baselines/local/, which is gitignored
npm run baseline

# Only some parts, replacing just their sections of summary.md
npm run baseline -- --version 2.1.1 --only coverage,correctness
```

A full run takes about half a minute. The parts run side by side, except performance, which runs alone so nothing else affects the timings.

## Keeping comparisons fair

- Every version is packed or installed as npm ships it, and linted with the same Stylelint, set in `scripts/baseline/subject.ts`. After changing that version, record the older baselines again.
- After adding or changing a case in `coverage-cases.ts` or `correctness-cases.ts`, or a file in `fixtures/`, record the older baselines again too.
- Timings depend on the machine. Record both versions on one machine, in one session, before comparing them.
- Browser support in the coverage cases is a snapshot from `@mdn/browser-compat-data`. The version is noted in `coverage-cases.ts`.
